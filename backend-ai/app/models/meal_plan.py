from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from datetime import datetime

class MealPlanRequest(BaseModel):
    user_id: str = Field(..., description="ID do usuário")
    target_calories: int = Field(..., gt=0, description="Meta de calorias diárias")
    macro_distribution: Dict[str, float] = Field(..., description="Distribuição de macros em % (protein, carbs, fats)")
    meals_per_day: int = Field(default=6, gt=0, le=8, description="Número de refeições por dia")
    duration_days: int = Field(default=1, gt=0, le=30, description="Duração do plano em dias")
    dietary_restrictions: List[str] = Field(default=[], description="Restrições alimentares")
    food_preferences: List[str] = Field(default=[], description="Preferências alimentares")
    budget_level: str = Field(default="medio", description="Nível de orçamento: baixo, medio, alto")
    excluded_foods: List[str] = Field(default=[], description="Alimentos a evitar")

class FoodItem(BaseModel):
    food_id: int
    food_name: str
    quantity_grams: float = Field(..., gt=0)
    calories: float
    protein: float
    carbohydrates: float
    fats: float

class Meal(BaseModel):
    meal_name: str = Field(..., description="Nome da refeição (ex: Café da Manhã)")
    meal_time: str = Field(..., description="Horário sugerido (ex: 08:00)")
    foods: List[FoodItem]
    total_calories: float
    total_protein: float
    total_carbs: float
    total_fats: float
    preparation_tip: Optional[str] = Field(None, description="Dica de preparo")
    alternative_suggestion: Optional[str] = Field(None, description="Sugestão de alternativa")

class DailyPlan(BaseModel):
    day: int = Field(..., ge=1, le=30)
    date: Optional[str] = None
    meals: List[Meal]
    daily_totals: Dict[str, float] = Field(..., description="Totais diários de nutrientes")
    water_intake_ml: int = Field(default=2000, description="Ingestão de água recomendada em ml")

class MealPlanResponse(BaseModel):
    success: bool
    plan_id: Optional[str] = None
    plan_type: str = Field(..., description="Tipo do plano: daily ou monthly")
    daily_plans: List[DailyPlan] = Field(default=[], description="Lista de planos diários")
    nutritional_summary: Dict[str, float] = Field(default={}, description="Resumo nutricional")
    generated_at: datetime = Field(default_factory=datetime.now)
    ai_enhancement: Optional[str] = Field(None, description="Texto enriquecido pela IA")

class MealPlanAdjustments(BaseModel):
    plan_id: str
    adjustments: Dict[str, Any] = Field(..., description="Ajustes solicitados pelo usuário")
    reason: Optional[str] = Field(None, description="Motivo dos ajustes")

class NutritionalSummary(BaseModel):
    total_calories: float
    total_protein: float
    total_carbs: float
    total_fats: float
    macro_percentages: Dict[str, float]
    accuracy_score: float = Field(..., description="Score de precisão em relação às metas")