import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import integral, derivative, applications, partial as partial_router

app = FastAPI(
    title="Cálculo 2 API",
    description="Plataforma de resolução passo a passo de problemas de Cálculo 2",
    version="0.1.0",
)

_extra_origin = os.getenv("FRONTEND_URL", "")
_origins = list(filter(None, [
    "http://localhost:5173",
    "http://localhost:3000",
    _extra_origin,
]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(integral.router)
app.include_router(derivative.router)
app.include_router(applications.router)
app.include_router(partial_router.router, prefix='/api/v1/partial', tags=['partial'])


@app.get("/health", tags=["infra"])
async def health():
    return {"status": "ok", "version": "0.1.0"}
