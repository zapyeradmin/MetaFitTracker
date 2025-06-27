import numpy as np
from scipy.optimize import minimize, linprog
from typing import List, Dict, Optional, Tuple
import logging
from ..models.food import Food
from ..models.meal_plan import MealPlanRequest, DailyPlan, Meal, FoodItem

logger = logging.getLogger(__name__)

class MealPlanOptimizer:
    def __init__(self, foods_database: List[Food]):
        self.foods = foods_database
        self.nutrition_matrix = self._build_nutrition_matrix()
        
    def generate_daily_plan(self, request: MealPlanRequest) -> DailyPlan:
        """
        Gera plano alimentar diário otimizado usando programação linear
        """
        try:
            # Filtrar alimentos baseado nas restrições
            filtered_foods = self._filter_foods_by_restrictions(request)
            
            if len(filtered_foods) < 10:
                raise ValueError("Poucos alimentos disponíveis após aplicar restrições")
            
            # Otimizar distribuição de alimentos
            food_quantities = self._optimize_food_distribution(filtered_foods, request)
            
            # Distribuir alimentos entre refeições
            meals = self._distribute_foods_into_meals(filtered_foods, food_quantities, request)
            
            # Calcular totais diários
            daily_totals = self._calculate_daily_totals(meals)
            
            return DailyPlan(
                day=1,
                meals=meals,
                daily_totals=daily_totals,
                water_intake_ml=self._calculate_water_intake(request.target_calories)
            )
            
        except Exception as e:
            logger.error(f"Erro ao gerar plano diário: {str(e)}")
            raise

    def generate_monthly_plan(self, request: MealPlanRequest) -> List[DailyPlan]:
        """
        Gera plano mensal com variações semanais
        """
        monthly_plans = []
        
        for day in range(request.duration_days):
            # Criar variação para evitar monotonia
            varied_request = self._create_daily_variation(request, day)
            
            daily_plan = self.generate_daily_plan(varied_request)
            daily_plan.day = day + 1
            
            monthly_plans.append(daily_plan)
            
        return monthly_plans

    def _filter_foods_by_restrictions(self, request: MealPlanRequest) -> List[Food]:
        """Filtra alimentos baseado nas restrições do usuário"""
        filtered_foods = []
        
        for food in self.foods:
            # Verificar restrições alimentares
            if "vegano" in request.dietary_restrictions and not food.is_vegan:
                continue
            if "vegetariano" in request.dietary_restrictions and not food.is_vegetarian:
                continue
            if "sem-gluten" in request.dietary_restrictions and not food.is_gluten_free:
                continue
                
            # Verificar nível de orçamento
            if request.budget_level == "baixo" and food.cost_relative == "alto":
                continue
            if request.budget_level == "alto" and food.cost_relative == "baixo":
                continue
                
            # Verificar alimentos excluídos
            if food.name.lower() in [exc.lower() for exc in request.excluded_foods]:
                continue
                
            filtered_foods.append(food)
            
        return filtered_foods

    def _optimize_food_distribution(self, foods: List[Food], request: MealPlanRequest) -> List[float]:
        """
        Usa programação linear para otimizar a distribuição de alimentos
        """
        n_foods = len(foods)
        
        # Matriz de coeficientes nutricionais (calorias, proteína, carbs, gorduras)
        A_eq = np.zeros((4, n_foods))
        
        for i, food in enumerate(foods):
            A_eq[0, i] = food.nutritional_per_100g.calories / 100  # calorias por grama
            A_eq[1, i] = food.nutritional_per_100g.protein / 100   # proteína por grama
            A_eq[2, i] = food.nutritional_per_100g.carbohydrates / 100  # carbs por grama
            A_eq[3, i] = food.nutritional_per_100g.fats / 100     # gorduras por grama
        
        # Metas nutricionais
        protein_target = request.target_calories * request.macro_distribution.get('protein', 30) / 100 / 4
        carbs_target = request.target_calories * request.macro_distribution.get('carbs', 40) / 100 / 4
        fats_target = request.target_calories * request.macro_distribution.get('fats', 30) / 100 / 9
        
        b_eq = np.array([
            request.target_calories,
            protein_target,
            carbs_target,
            fats_target
        ])
        
        # Função objetivo: maximizar variedade (minimizar concentração)
        c = -np.array([food.density_score for food in foods])  # Maximizar densidade nutricional
        
        # Limites: mínimo 0g, máximo 500g por alimento
        bounds = [(0, 500) for _ in range(n_foods)]
        
        # Resolver programação linear
        result = linprog(c, A_eq=A_eq, b_eq=b_eq, bounds=bounds, method='highs')
        
        if not result.success:
            # Fallback: distribuição simples baseada em proporções
            logger.warning("Otimização linear falhou, usando distribuição simples")
            return self._simple_distribution_fallback(foods, request)
        
        return result.x.tolist()

    def _simple_distribution_fallback(self, foods: List[Food], request: MealPlanRequest) -> List[float]:
        """Distribuição simples quando a otimização falha"""
        quantities = [0.0] * len(foods)
        
        # Selecionar alimentos principais por categoria
        protein_foods = [f for f in foods if 'proteina' in f.category.lower()]
        carb_foods = [f for f in foods if 'carboidrato' in f.category.lower()]
        fat_foods = [f for f in foods if 'gordura' in f.category.lower()]
        
        # Distribuição básica
        if protein_foods:
            idx = foods.index(protein_foods[0])
            quantities[idx] = 200  # 200g de proteína principal
            
        if carb_foods:
            idx = foods.index(carb_foods[0])
            quantities[idx] = 150  # 150g de carboidrato principal
            
        if fat_foods:
            idx = foods.index(fat_foods[0])
            quantities[idx] = 30   # 30g de gordura principal
            
        return quantities

    def _distribute_foods_into_meals(self, foods: List[Food], quantities: List[float], request: MealPlanRequest) -> List[Meal]:
        """Distribui alimentos otimizados entre as refeições do dia"""
        meals = []
        
        # Definir horários padrão das refeições
        meal_times = self._get_meal_times(request.meals_per_day)
        
        # Calcular total de calorias para distribuição proporcional
        total_calories = sum(
            (quantities[i] * foods[i].nutritional_per_100g.calories / 100)
            for i in range(len(foods)) if quantities[i] > 0
        )
        
        # Proporções calóricas por refeição (baseado em melhores práticas nutricionais)
        meal_proportions = self._get_meal_proportions(request.meals_per_day)
        
        for meal_idx, (meal_name, meal_time) in enumerate(meal_times.items()):
            meal_target_calories = total_calories * meal_proportions[meal_idx]
            meal_foods = []
            
            # Selecionar alimentos para esta refeição
            remaining_calories = meal_target_calories
            
            for i, food in enumerate(foods):
                if quantities[i] <= 0:
                    continue
                    
                # Calcular quantidade proporcional para esta refeição
                food_calories_per_gram = food.nutritional_per_100g.calories / 100
                max_quantity_for_meal = min(quantities[i], remaining_calories / food_calories_per_gram)
                
                if max_quantity_for_meal >= 10:  # Mínimo 10g por alimento
                    quantity_for_meal = max_quantity_for_meal * meal_proportions[meal_idx]
                    
                    if quantity_for_meal >= 5:  # Mínimo 5g final
                        meal_foods.append(FoodItem(
                            food_id=food.id,
                            food_name=food.name,
                            quantity_grams=round(quantity_for_meal, 1),
                            calories=round(quantity_for_meal * food_calories_per_gram, 1),
                            protein=round(quantity_for_meal * food.nutritional_per_100g.protein / 100, 1),
                            carbohydrates=round(quantity_for_meal * food.nutritional_per_100g.carbohydrates / 100, 1),
                            fats=round(quantity_for_meal * food.nutritional_per_100g.fats / 100, 1)
                        ))
                        
                        remaining_calories -= quantity_for_meal * food_calories_per_gram
            
            if meal_foods:  # Só adicionar refeição se tiver alimentos
                meal_totals = self._calculate_meal_totals(meal_foods)
                
                meals.append(Meal(
                    meal_name=meal_name,
                    meal_time=meal_time,
                    foods=meal_foods,
                    **meal_totals
                ))
        
        return meals

    def _get_meal_times(self, meals_per_day: int) -> Dict[str, str]:
        """Define horários das refeições baseado no número de refeições"""
        meal_schedules = {
            3: {
                "Café da Manhã": "08:00",
                "Almoço": "12:00", 
                "Jantar": "19:00"
            },
            4: {
                "Café da Manhã": "08:00",
                "Almoço": "12:00",
                "Lanche da Tarde": "15:30",
                "Jantar": "19:00"
            },
            5: {
                "Café da Manhã": "08:00",
                "Lanche da Manhã": "10:30",
                "Almoço": "12:30",
                "Lanche da Tarde": "15:30",
                "Jantar": "19:00"
            },
            6: {
                "Café da Manhã": "07:30",
                "Lanche da Manhã": "10:00",
                "Almoço": "12:30",
                "Lanche da Tarde": "15:30",
                "Jantar": "18:30",
                "Ceia": "21:00"
            }
        }
        
        return meal_schedules.get(meals_per_day, meal_schedules[6])

    def _get_meal_proportions(self, meals_per_day: int) -> List[float]:
        """Define proporções calóricas por refeição"""
        proportions = {
            3: [0.30, 0.40, 0.30],  # café, almoço, jantar
            4: [0.25, 0.35, 0.15, 0.25],  # café, almoço, lanche, jantar
            5: [0.20, 0.15, 0.30, 0.15, 0.20],  # café, lanche manhã, almoço, lanche tarde, jantar
            6: [0.20, 0.10, 0.25, 0.15, 0.20, 0.10]  # café, lanche manhã, almoço, lanche tarde, jantar, ceia
        }
        
        return proportions.get(meals_per_day, proportions[6])

    def _calculate_meal_totals(self, meal_foods: List[FoodItem]) -> Dict[str, float]:
        """Calcula totais nutricionais de uma refeição"""
        return {
            "total_calories": round(sum(food.calories for food in meal_foods), 1),
            "total_protein": round(sum(food.protein for food in meal_foods), 1),
            "total_carbs": round(sum(food.carbohydrates for food in meal_foods), 1),
            "total_fats": round(sum(food.fats for food in meal_foods), 1)
        }

    def _calculate_daily_totals(self, meals: List[Meal]) -> Dict[str, float]:
        """Calcula totais nutricionais diários"""
        return {
            "total_calories": round(sum(meal.total_calories for meal in meals), 1),
            "total_protein": round(sum(meal.total_protein for meal in meals), 1),
            "total_carbs": round(sum(meal.total_carbs for meal in meals), 1),
            "total_fats": round(sum(meal.total_fats for meal in meals), 1)
        }

    def _calculate_water_intake(self, target_calories: int) -> int:
        """Calcula ingestão de água recomendada baseada nas calorias"""
        # Fórmula: 35ml por kg de peso corporal (estimado a partir das calorias)
        estimated_weight = target_calories / 30  # Estimativa grosseira
        return int(estimated_weight * 35)

    def _create_daily_variation(self, base_request: MealPlanRequest, day: int) -> MealPlanRequest:
        """Cria variações diárias para evitar monotonia"""
        varied_request = base_request.copy()
        
        # Variar ligeiramente as proporções de macros (±2%)
        variation = 0.02 * (day % 7 - 3)  # Variação de -6% a +6%
        
        macros = varied_request.macro_distribution.copy()
        macros['protein'] = max(20, min(40, macros.get('protein', 30) + variation * 10))
        macros['carbs'] = max(30, min(60, macros.get('carbs', 40) + variation * 10))
        macros['fats'] = 100 - macros['protein'] - macros['carbs']
        
        varied_request.macro_distribution = macros
        
        return varied_request

    def _build_nutrition_matrix(self) -> np.ndarray:
        """Constrói matriz nutricional dos alimentos"""
        if not self.foods:
            return np.array([])
            
        matrix = []
        for food in self.foods:
            matrix.append([
                food.nutritional_per_100g.calories,
                food.nutritional_per_100g.protein,
                food.nutritional_per_100g.carbohydrates,
                food.nutritional_per_100g.fats
            ])
        return np.array(matrix)