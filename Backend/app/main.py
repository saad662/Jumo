from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import dashboard, groups, health, predict, schema
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="JUMO Laser Trimming API",
    description="Predict resistance drift and recommend NC settings per sensor group.",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")
api_router.include_router(health.router, tags=["health"])
api_router.include_router(groups.router, tags=["groups"])
api_router.include_router(schema.router, tags=["schema"])
api_router.include_router(predict.router, tags=["predict"])
api_router.include_router(dashboard.router, tags=["dashboard"])
app.include_router(api_router)


@app.get("/")
async def root():
    return {"message": "JUMO Laser Trimming API", "docs": "/docs", "api": "/api/health"}
