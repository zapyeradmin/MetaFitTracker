from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
import logging
import os
from .api import foods, meal_plans
from .database import db_manager

# Configurar logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

app = FastAPI(
    title="MetaFit AI API",
    description="API de IA para geração de planos alimentares personalizados",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS para comunicação com frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configurar para produção com domínios específicos
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers
app.include_router(foods.router, prefix="/api", tags=["foods"])
app.include_router(meal_plans.router, prefix="/api", tags=["meal-plans"])

@app.on_event("startup")
async def startup_event():
    """Inicializa banco de dados na inicialização"""
    try:
        await db_manager.init_db()
        food_count = await db_manager.get_food_count()
        logger.info(f"MetaFit AI API iniciada com {food_count} alimentos no banco")
    except Exception as e:
        logger.error(f"Erro na inicialização: {str(e)}")
        raise

@app.on_event("shutdown")
async def shutdown_event():
    """Fecha conexões na finalização"""
    try:
        await db_manager.close()
        logger.info("Conexões fechadas com sucesso")
    except Exception as e:
        logger.error(f"Erro ao fechar conexões: {str(e)}")

@app.get("/")
async def root():
    """Endpoint raiz da API"""
    return {
        "message": "MetaFit AI API - Sistema de planos alimentares inteligentes",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "healthy"
    }

@app.get("/health")
async def health_check():
    """Health check para monitoramento"""
    try:
        # Verificar conexão com banco
        food_count = await db_manager.get_food_count()
        
        return {
            "status": "healthy",
            "service": "metafit-ai",
            "database": "connected",
            "food_count": food_count,
            "timestamp": "2025-01-27"
        }
    except Exception as e:
        logger.error(f"Health check falhou: {str(e)}")
        return {
            "status": "unhealthy",
            "service": "metafit-ai",
            "database": "disconnected",
            "error": str(e)
        }

if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=True if os.getenv("ENV") == "development" else False,
        log_level="info"
    )