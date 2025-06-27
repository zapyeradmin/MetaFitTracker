from pydantic import BaseModel, Field
from typing import Optional, List

class NutritionalInfo(BaseModel):
    calories: float = Field(..., ge=0, description="Calorias por 100g")
    protein: float = Field(..., ge=0, description="Proteínas em gramas por 100g")
    carbohydrates: float = Field(..., ge=0, description="Carboidratos em gramas por 100g")
    fats: float = Field(..., ge=0, description="Gorduras em gramas por 100g")
    fiber: Optional[float] = Field(None, ge=0, description="Fibras em gramas por 100g")
    sodium: Optional[float] = Field(None, ge=0, description="Sódio em mg por 100g")

class Food(BaseModel):
    id: int
    name: str
    category: str  # proteinas, carboidratos, verduras, frutas, etc
    nutritional_per_100g: NutritionalInfo
    density_score: float = Field(default=1.0, ge=0, le=5, description="Score de densidade nutricional")
    cost_relative: str = Field(default="medio", description="Custo relativo: baixo, medio, alto")
    allergens: List[str] = Field(default=[], description="Lista de alérgenos")
    is_vegan: bool = Field(default=False)
    is_vegetarian: bool = Field(default=False)
    is_gluten_free: bool = Field(default=False)

class FoodSearch(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    is_vegan: Optional[bool] = None
    is_vegetarian: Optional[bool] = None
    is_gluten_free: Optional[bool] = None
    cost_relative: Optional[str] = None
    limit: int = Field(default=50, le=100)
    offset: int = Field(default=0, ge=0)

class BulkFoodImport(BaseModel):
    foods: List[dict] = Field(..., description="Lista de alimentos para importação em massa")