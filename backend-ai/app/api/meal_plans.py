from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from typing import List, Optional
import logging
from datetime import datetime
from ..database import db_manager
from ..models.meal_plan import (
    MealPlanRequest, MealPlanResponse, MealPlanAdjustments,
    DailyPlan, NutritionalSummary
)
from ..services.meal_optimizer import MealPlanOptimizer

logger = logging.getLogger(__name__)
router = APIRouter()

async def get_optimizer() -> MealPlanOptimizer:
    """Dependency para obter otimizador com base de dados de alimentos"""
    try:
        foods = await db_manager.get_foods(limit=1000)  # Buscar todos os alimentos
        if not foods:
            raise HTTPException(status_code=503, detail="Base de dados de alimentos vazia")
        return MealPlanOptimizer(foods)
    except Exception as e:
        logger.error(f"Erro ao inicializar otimizador: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro ao inicializar sistema de otimização")

@router.post("/generate-daily", response_model=MealPlanResponse)
async def generate_daily_meal_plan(
    request: MealPlanRequest,
    background_tasks: BackgroundTasks,
    optimizer: MealPlanOptimizer = Depends(get_optimizer)
):
    """
    Gera plano alimentar diário otimizado
    """
    try:
        logger.info(f"Gerando plano diário para usuário {request.user_id}")
        
        # Validar distribuição de macros
        total_macros = sum(request.macro_distribution.values())
        if abs(total_macros - 100) > 1:  # Tolerância de 1%
            raise HTTPException(
                status_code=400, 
                detail="Distribuição de macronutrientes deve somar 100%"
            )
        
        # Gerar plano otimizado
        daily_plan = optimizer.generate_daily_plan(request)
        
        # Calcular resumo nutricional
        nutritional_summary = calculate_nutritional_summary(daily_plan, request)
        
        # Preparar dados para salvar
        plan_data = {
            "daily_plans": [daily_plan.dict()],
            "request_parameters": request.dict()
        }
        
        # Salvar plano no banco de dados (background task)
        background_tasks.add_task(
            save_plan_to_db,
            request.user_id,
            plan_data,
            "daily",
            request.target_calories,
            request.macro_distribution,
            request.dietary_restrictions
        )
        
        return MealPlanResponse(
            success=True,
            plan_type="daily",
            daily_plans=[daily_plan],
            nutritional_summary=nutritional_summary
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erro ao gerar plano diário: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.post("/generate-monthly", response_model=MealPlanResponse)
async def generate_monthly_meal_plan(
    request: MealPlanRequest,
    background_tasks: BackgroundTasks,
    optimizer: MealPlanOptimizer = Depends(get_optimizer)
):
    """
    Gera plano alimentar mensal com variações
    """
    try:
        logger.info(f"Gerando plano mensal para usuário {request.user_id}")
        
        # Validar duração
        if request.duration_days > 30:
            raise HTTPException(status_code=400, detail="Duração máxima é 30 dias")
        
        # Gerar planos diários
        daily_plans = optimizer.generate_monthly_plan(request)
        
        # Calcular resumo nutricional médio
        avg_nutritional_summary = calculate_average_nutritional_summary(daily_plans, request)
        
        # Preparar dados para salvar
        plan_data = {
            "daily_plans": [plan.dict() for plan in daily_plans],
            "request_parameters": request.dict()
        }
        
        # Salvar plano no banco de dados (background task)
        background_tasks.add_task(
            save_plan_to_db,
            request.user_id,
            plan_data,
            "monthly",
            request.target_calories,
            request.macro_distribution,
            request.dietary_restrictions
        )
        
        return MealPlanResponse(
            success=True,
            plan_type="monthly",
            daily_plans=daily_plans,
            nutritional_summary=avg_nutritional_summary
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erro ao gerar plano mensal: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.get("/user/{user_id}/current")
async def get_current_meal_plan(user_id: str, plan_type: Optional[str] = None):
    """
    Retorna plano alimentar atual do usuário
    """
    try:
        plan = await db_manager.get_user_meal_plan(user_id, plan_type)
        
        if not plan:
            raise HTTPException(status_code=404, detail="Nenhum plano ativo encontrado")
        
        return {
            "plan_id": plan['id'],
            "plan_type": plan['plan_type'],
            "plan_data": plan['plan_data'],
            "target_calories": plan['target_calories'],
            "macro_distribution": plan['macro_distribution'],
            "dietary_restrictions": plan['dietary_restrictions'],
            "created_at": plan['created_at']
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erro ao buscar plano do usuário {user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.put("/plan/{plan_id}/adjust")
async def adjust_meal_plan(
    plan_id: str,
    adjustments: MealPlanAdjustments,
    optimizer: MealPlanOptimizer = Depends(get_optimizer)
):
    """
    Ajusta plano existente baseado em feedback do usuário
    """
    try:
        # Buscar plano existente
        async with db_manager.pool.acquire() as conn:
            plan = await conn.fetchrow(
                "SELECT * FROM meal_plans WHERE id = $1",
                int(plan_id)
            )
            
        if not plan:
            raise HTTPException(status_code=404, detail="Plano não encontrado")
        
        # Aplicar ajustes ao plano existente
        updated_plan_data = apply_adjustments(plan['plan_data'], adjustments.adjustments)
        
        # Atualizar no banco de dados
        async with db_manager.pool.acquire() as conn:
            await conn.execute(
                "UPDATE meal_plans SET plan_data = $1 WHERE id = $2",
                updated_plan_data,
                int(plan_id)
            )
        
        return {
            "success": True,
            "message": "Plano ajustado com sucesso",
            "plan_id": plan_id,
            "updated_plan": updated_plan_data
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erro ao ajustar plano {plan_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.delete("/user/{user_id}/plans")
async def deactivate_user_plans(user_id: str, plan_type: Optional[str] = None):
    """
    Desativa todos os planos do usuário ou de um tipo específico
    """
    try:
        await db_manager.deactivate_user_plans(user_id, plan_type)
        
        return {
            "success": True,
            "message": f"Planos desativados para usuário {user_id}"
        }
        
    except Exception as e:
        logger.error(f"Erro ao desativar planos do usuário {user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.get("/user/{user_id}/history")
async def get_user_plan_history(
    user_id: str,
    limit: int = 10,
    offset: int = 0
):
    """
    Retorna histórico de planos do usuário
    """
    try:
        async with db_manager.pool.acquire() as conn:
            query = """
            SELECT id, plan_type, target_calories, macro_distribution, 
                   dietary_restrictions, created_at, is_active
            FROM meal_plans 
            WHERE user_id = $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
            """
            plans = await conn.fetch(query, user_id, limit, offset)
            
        return {
            "plans": [dict(plan) for plan in plans],
            "total_count": len(plans)
        }
        
    except Exception as e:
        logger.error(f"Erro ao buscar histórico do usuário {user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

# Funções auxiliares

async def save_plan_to_db(user_id: str, plan_data: dict, plan_type: str,
                         target_calories: int, macro_distribution: dict,
                         dietary_restrictions: List[str]):
    """Background task para salvar plano no banco"""
    try:
        await db_manager.save_meal_plan(
            user_id=user_id,
            plan_data=plan_data,
            plan_type=plan_type,
            target_calories=target_calories,
            macro_distribution=macro_distribution,
            dietary_restrictions=dietary_restrictions
        )
        logger.info(f"Plano {plan_type} salvo para usuário {user_id}")
    except Exception as e:
        logger.error(f"Erro ao salvar plano: {str(e)}")

def calculate_nutritional_summary(daily_plan: DailyPlan, request: MealPlanRequest) -> dict:
    """Calcula resumo nutricional e score de precisão"""
    totals = daily_plan.daily_totals
    
    # Calcular percentuais de macros
    total_calories = totals.get('total_calories', 0)
    if total_calories > 0:
        protein_percent = (totals.get('total_protein', 0) * 4 / total_calories) * 100
        carbs_percent = (totals.get('total_carbs', 0) * 4 / total_calories) * 100
        fats_percent = (totals.get('total_fats', 0) * 9 / total_calories) * 100
    else:
        protein_percent = carbs_percent = fats_percent = 0
    
    # Calcular score de precisão
    calorie_accuracy = 100 - abs(total_calories - request.target_calories) / request.target_calories * 100
    protein_accuracy = 100 - abs(protein_percent - request.macro_distribution.get('protein', 30)) / 30 * 100
    carbs_accuracy = 100 - abs(carbs_percent - request.macro_distribution.get('carbs', 40)) / 40 * 100
    fats_accuracy = 100 - abs(fats_percent - request.macro_distribution.get('fats', 30)) / 30 * 100
    
    accuracy_score = (calorie_accuracy + protein_accuracy + carbs_accuracy + fats_accuracy) / 4
    
    return {
        "total_calories": total_calories,
        "total_protein": totals.get('total_protein', 0),
        "total_carbs": totals.get('total_carbs', 0),
        "total_fats": totals.get('total_fats', 0),
        "macro_percentages": {
            "protein": round(protein_percent, 1),
            "carbs": round(carbs_percent, 1),
            "fats": round(fats_percent, 1)
        },
        "accuracy_score": max(0, min(100, round(accuracy_score, 1)))
    }

def calculate_average_nutritional_summary(daily_plans: List[DailyPlan], request: MealPlanRequest) -> dict:
    """Calcula resumo nutricional médio para planos mensais"""
    if not daily_plans:
        return {}
    
    # Calcular médias
    avg_calories = sum(plan.daily_totals.get('total_calories', 0) for plan in daily_plans) / len(daily_plans)
    avg_protein = sum(plan.daily_totals.get('total_protein', 0) for plan in daily_plans) / len(daily_plans)
    avg_carbs = sum(plan.daily_totals.get('total_carbs', 0) for plan in daily_plans) / len(daily_plans)
    avg_fats = sum(plan.daily_totals.get('total_fats', 0) for plan in daily_plans) / len(daily_plans)
    
    # Criar plano fictício para usar a função de cálculo
    avg_plan = DailyPlan(
        day=1,
        meals=[],
        daily_totals={
            'total_calories': avg_calories,
            'total_protein': avg_protein,
            'total_carbs': avg_carbs,
            'total_fats': avg_fats
        }
    )
    
    return calculate_nutritional_summary(avg_plan, request)

def apply_adjustments(plan_data: dict, adjustments: dict) -> dict:
    """Aplica ajustes solicitados pelo usuário ao plano"""
    # Implementar lógica de ajustes baseada no tipo de modificação solicitada
    # Por exemplo: substituir alimentos, ajustar quantidades, etc.
    
    updated_plan = plan_data.copy()
    
    # Exemplos de ajustes possíveis:
    if 'replace_food' in adjustments:
        # Lógica para substituir alimento
        pass
    
    if 'adjust_portion' in adjustments:
        # Lógica para ajustar porção
        pass
    
    if 'exclude_meal' in adjustments:
        # Lógica para excluir refeição
        pass
    
    return updated_plan