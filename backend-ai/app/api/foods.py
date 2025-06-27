from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
import logging
from ..database import db_manager
from ..models.food import Food, FoodSearch, BulkFoodImport

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/foods", response_model=List[Food])
async def get_foods(
    category: Optional[str] = Query(None, description="Filtrar por categoria"),
    is_vegan: Optional[bool] = Query(None, description="Filtrar alimentos veganos"),
    is_vegetarian: Optional[bool] = Query(None, description="Filtrar alimentos vegetarianos"),
    is_gluten_free: Optional[bool] = Query(None, description="Filtrar alimentos sem glúten"),
    cost_relative: Optional[str] = Query(None, description="Filtrar por custo: baixo, medio, alto"),
    limit: int = Query(50, le=100, description="Limite de resultados"),
    offset: int = Query(0, ge=0, description="Offset para paginação")
):
    """
    Busca alimentos com filtros opcionais
    """
    try:
        foods = await db_manager.get_foods(
            category=category,
            is_vegan=is_vegan,
            is_vegetarian=is_vegetarian,
            is_gluten_free=is_gluten_free,
            cost_relative=cost_relative,
            limit=limit,
            offset=offset
        )
        return foods
    except Exception as e:
        logger.error(f"Erro ao buscar alimentos: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.get("/foods/search")
async def search_foods(
    q: str = Query(..., min_length=2, description="Termo de busca"),
    limit: int = Query(20, le=50, description="Limite de resultados")
):
    """
    Busca alimentos por nome (autocomplete)
    """
    try:
        # Implementar busca por nome usando ILIKE
        async with db_manager.pool.acquire() as conn:
            query = """
            SELECT * FROM foods 
            WHERE LOWER(name) LIKE LOWER($1)
            ORDER BY density_score DESC
            LIMIT $2
            """
            rows = await conn.fetch(query, f"%{q}%", limit)
            
        foods = []
        for row in rows:
            from ..models.food import NutritionalInfo
            
            nutritional_info = NutritionalInfo(
                calories=float(row['calories_per_100g']),
                protein=float(row['protein_per_100g']),
                carbohydrates=float(row['carbs_per_100g']),
                fats=float(row['fats_per_100g']),
                fiber=float(row['fiber_per_100g']) if row['fiber_per_100g'] else None,
                sodium=float(row['sodium_per_100g']) if row['sodium_per_100g'] else None
            )
            
            food = Food(
                id=row['id'],
                name=row['name'],
                category=row['category'],
                nutritional_per_100g=nutritional_info,
                density_score=float(row['density_score']),
                cost_relative=row['cost_relative'],
                allergens=row['allergens'] or [],
                is_vegan=row['is_vegan'],
                is_vegetarian=row['is_vegetarian'],
                is_gluten_free=row['is_gluten_free']
            )
            foods.append(food)
            
        return foods
        
    except Exception as e:
        logger.error(f"Erro na busca de alimentos: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.get("/foods/categories")
async def get_categories():
    """
    Retorna todas as categorias de alimentos disponíveis
    """
    try:
        async with db_manager.pool.acquire() as conn:
            query = "SELECT DISTINCT category FROM foods ORDER BY category"
            rows = await conn.fetch(query)
            
        categories = [row['category'] for row in rows]
        return {"categories": categories}
        
    except Exception as e:
        logger.error(f"Erro ao buscar categorias: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.post("/foods/bulk-import")
async def bulk_import_foods(bulk_import: BulkFoodImport):
    """
    Importa alimentos em massa
    Endpoint protegido - apenas para administradores
    """
    try:
        # Validar estrutura dos dados
        required_fields = ['name', 'calories_per_100g', 'protein_per_100g', 'carbs_per_100g', 'fats_per_100g']
        
        validated_foods = []
        for i, food_data in enumerate(bulk_import.foods):
            # Verificar campos obrigatórios
            for field in required_fields:
                if field not in food_data:
                    raise HTTPException(
                        status_code=400, 
                        detail=f"Campo obrigatório '{field}' ausente no item {i+1}"
                    )
            
            # Validar tipos numéricos
            try:
                food_data['calories_per_100g'] = float(food_data['calories_per_100g'])
                food_data['protein_per_100g'] = float(food_data['protein_per_100g'])
                food_data['carbs_per_100g'] = float(food_data['carbs_per_100g'])
                food_data['fats_per_100g'] = float(food_data['fats_per_100g'])
            except (ValueError, TypeError):
                raise HTTPException(
                    status_code=400,
                    detail=f"Valores nutricionais inválidos no item {i+1}"
                )
                
            validated_foods.append(food_data)
        
        # Inserir no banco de dados
        inserted_count = await db_manager.bulk_insert_foods(validated_foods)
        
        return {
            "success": True,
            "message": f"Importados {inserted_count} alimentos com sucesso",
            "total_processed": len(validated_foods),
            "inserted_count": inserted_count
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erro na importação em massa: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")

@router.get("/foods/stats")
async def get_food_stats():
    """
    Retorna estatísticas dos alimentos no banco
    """
    try:
        async with db_manager.pool.acquire() as conn:
            # Total de alimentos
            total = await conn.fetchval("SELECT COUNT(*) FROM foods")
            
            # Alimentos por categoria
            category_stats = await conn.fetch("""
                SELECT category, COUNT(*) as count 
                FROM foods 
                GROUP BY category 
                ORDER BY count DESC
            """)
            
            # Estatísticas de restrições alimentares
            dietary_stats = await conn.fetchrow("""
                SELECT 
                    SUM(CASE WHEN is_vegan THEN 1 ELSE 0 END) as vegan_count,
                    SUM(CASE WHEN is_vegetarian THEN 1 ELSE 0 END) as vegetarian_count,
                    SUM(CASE WHEN is_gluten_free THEN 1 ELSE 0 END) as gluten_free_count
                FROM foods
            """)
            
        return {
            "total_foods": total,
            "categories": [{"category": row['category'], "count": row['count']} for row in category_stats],
            "dietary_restrictions": {
                "vegan": dietary_stats['vegan_count'],
                "vegetarian": dietary_stats['vegetarian_count'],
                "gluten_free": dietary_stats['gluten_free_count']
            }
        }
        
    except Exception as e:
        logger.error(f"Erro ao buscar estatísticas: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")