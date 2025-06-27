import asyncpg
import os
from typing import List, Optional
import logging
from .models.food import Food, NutritionalInfo

logger = logging.getLogger(__name__)

class DatabaseManager:
    def __init__(self):
        self.pool = None
        self.database_url = os.getenv("DATABASE_URL")
        
    async def init_db(self):
        """Inicializa conexão com banco de dados"""
        try:
            self.pool = await asyncpg.create_pool(
                self.database_url,
                min_size=1,
                max_size=10,
                command_timeout=60
            )
            await self.create_tables()
            logger.info("Conexão com banco de dados inicializada")
        except Exception as e:
            logger.error(f"Erro ao conectar com banco: {str(e)}")
            raise

    async def create_tables(self):
        """Cria tabelas necessárias se não existirem"""
        create_foods_table = """
        CREATE TABLE IF NOT EXISTS foods (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            category VARCHAR(100) NOT NULL,
            calories_per_100g DECIMAL(8,2) NOT NULL,
            protein_per_100g DECIMAL(8,2) NOT NULL,
            carbs_per_100g DECIMAL(8,2) NOT NULL,
            fats_per_100g DECIMAL(8,2) NOT NULL,
            fiber_per_100g DECIMAL(8,2) DEFAULT 0,
            sodium_per_100g DECIMAL(8,2) DEFAULT 0,
            density_score DECIMAL(3,2) DEFAULT 1.0,
            cost_relative VARCHAR(20) DEFAULT 'medio',
            allergens TEXT[] DEFAULT '{}',
            is_vegan BOOLEAN DEFAULT false,
            is_vegetarian BOOLEAN DEFAULT false,
            is_gluten_free BOOLEAN DEFAULT false,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
        
        create_meal_plans_table = """
        CREATE TABLE IF NOT EXISTS meal_plans (
            id SERIAL PRIMARY KEY,
            user_id VARCHAR(255) NOT NULL,
            plan_type VARCHAR(20) NOT NULL, -- 'daily' ou 'monthly'
            plan_data JSONB NOT NULL,
            target_calories INTEGER NOT NULL,
            macro_distribution JSONB NOT NULL,
            dietary_restrictions TEXT[] DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            is_active BOOLEAN DEFAULT false
        );
        """
        
        create_indexes = """
        CREATE INDEX IF NOT EXISTS idx_foods_category ON foods(category);
        CREATE INDEX IF NOT EXISTS idx_foods_tags ON foods USING GIN(allergens);
        CREATE INDEX IF NOT EXISTS idx_foods_dietary ON foods(is_vegan, is_vegetarian, is_gluten_free);
        CREATE INDEX IF NOT EXISTS idx_meal_plans_user ON meal_plans(user_id);
        CREATE INDEX IF NOT EXISTS idx_meal_plans_active ON meal_plans(user_id, is_active);
        """
        
        async with self.pool.acquire() as conn:
            await conn.execute(create_foods_table)
            await conn.execute(create_meal_plans_table)
            await conn.execute(create_indexes)
            
        logger.info("Tabelas criadas/verificadas com sucesso")

    async def get_foods(self, category: Optional[str] = None, 
                       is_vegan: Optional[bool] = None,
                       is_vegetarian: Optional[bool] = None,
                       is_gluten_free: Optional[bool] = None,
                       cost_relative: Optional[str] = None,
                       limit: int = 100,
                       offset: int = 0) -> List[Food]:
        """Busca alimentos com filtros"""
        
        query = "SELECT * FROM foods WHERE 1=1"
        params = []
        param_count = 0
        
        if category:
            param_count += 1
            query += f" AND category = ${param_count}"
            params.append(category)
            
        if is_vegan is not None:
            param_count += 1
            query += f" AND is_vegan = ${param_count}"
            params.append(is_vegan)
            
        if is_vegetarian is not None:
            param_count += 1
            query += f" AND is_vegetarian = ${param_count}"
            params.append(is_vegetarian)
            
        if is_gluten_free is not None:
            param_count += 1
            query += f" AND is_gluten_free = ${param_count}"
            params.append(is_gluten_free)
            
        if cost_relative:
            param_count += 1
            query += f" AND cost_relative = ${param_count}"
            params.append(cost_relative)
        
        param_count += 1
        query += f" ORDER BY density_score DESC LIMIT ${param_count}"
        params.append(limit)
        
        param_count += 1
        query += f" OFFSET ${param_count}"
        params.append(offset)
        
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query, *params)
            
        foods = []
        for row in rows:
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

    async def bulk_insert_foods(self, foods_data: List[dict]) -> int:
        """Insere alimentos em massa"""
        insert_query = """
        INSERT INTO foods (
            name, category, calories_per_100g, protein_per_100g, 
            carbs_per_100g, fats_per_100g, fiber_per_100g, 
            sodium_per_100g, density_score, cost_relative,
            allergens, is_vegan, is_vegetarian, is_gluten_free
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        ON CONFLICT DO NOTHING
        """
        
        inserted_count = 0
        
        async with self.pool.acquire() as conn:
            async with conn.transaction():
                for food_data in foods_data:
                    try:
                        await conn.execute(
                            insert_query,
                            food_data.get('name'),
                            food_data.get('category', 'outros'),
                            food_data.get('calories_per_100g'),
                            food_data.get('protein_per_100g'),
                            food_data.get('carbs_per_100g'),
                            food_data.get('fats_per_100g'),
                            food_data.get('fiber_per_100g', 0),
                            food_data.get('sodium_per_100g', 0),
                            food_data.get('density_score', 1.0),
                            food_data.get('cost_relative', 'medio'),
                            food_data.get('allergens', []),
                            food_data.get('is_vegan', False),
                            food_data.get('is_vegetarian', False),
                            food_data.get('is_gluten_free', False)
                        )
                        inserted_count += 1
                    except Exception as e:
                        logger.warning(f"Erro ao inserir alimento {food_data.get('name')}: {str(e)}")
                        continue
        
        logger.info(f"Inseridos {inserted_count} alimentos no banco de dados")
        return inserted_count

    async def save_meal_plan(self, user_id: str, plan_data: dict, plan_type: str,
                           target_calories: int, macro_distribution: dict,
                           dietary_restrictions: List[str] = None) -> int:
        """Salva plano alimentar no banco"""
        
        # Desativar planos anteriores do mesmo tipo
        await self.deactivate_user_plans(user_id, plan_type)
        
        insert_query = """
        INSERT INTO meal_plans (
            user_id, plan_type, plan_data, target_calories, 
            macro_distribution, dietary_restrictions, is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
        """
        
        async with self.pool.acquire() as conn:
            plan_id = await conn.fetchval(
                insert_query,
                user_id,
                plan_type,
                plan_data,
                target_calories,
                macro_distribution,
                dietary_restrictions or [],
                True
            )
            
        return plan_id

    async def get_user_meal_plan(self, user_id: str, plan_type: str = None) -> Optional[dict]:
        """Busca plano alimentar ativo do usuário"""
        
        query = """
        SELECT * FROM meal_plans 
        WHERE user_id = $1 AND is_active = true
        """
        params = [user_id]
        
        if plan_type:
            query += " AND plan_type = $2"
            params.append(plan_type)
            
        query += " ORDER BY created_at DESC LIMIT 1"
        
        async with self.pool.acquire() as conn:
            row = await conn.fetchrow(query, *params)
            
        if row:
            return {
                'id': row['id'],
                'user_id': row['user_id'],
                'plan_type': row['plan_type'],
                'plan_data': row['plan_data'],
                'target_calories': row['target_calories'],
                'macro_distribution': row['macro_distribution'],
                'dietary_restrictions': row['dietary_restrictions'],
                'created_at': row['created_at']
            }
            
        return None

    async def deactivate_user_plans(self, user_id: str, plan_type: str = None):
        """Desativa planos do usuário"""
        
        query = "UPDATE meal_plans SET is_active = false WHERE user_id = $1"
        params = [user_id]
        
        if plan_type:
            query += " AND plan_type = $2"
            params.append(plan_type)
            
        async with self.pool.acquire() as conn:
            await conn.execute(query, *params)

    async def get_food_count(self) -> int:
        """Retorna total de alimentos no banco"""
        async with self.pool.acquire() as conn:
            count = await conn.fetchval("SELECT COUNT(*) FROM foods")
        return count

    async def close(self):
        """Fecha conexões do pool"""
        if self.pool:
            await self.pool.close()

# Instância global
db_manager = DatabaseManager()