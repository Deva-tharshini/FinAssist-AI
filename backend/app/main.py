
from fastapi import FastAPI

from backend.app.database import engine, Base
from backend.app.models.client import Client
from backend.app.routes.clients import router as clients_router
from backend.app.routes.evidence import router as evidence_router

app = FastAPI(
    title="FinAssist AI",
    description="Multilingual Financial Assistant API",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(clients_router)
app.include_router(evidence_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to FinAssist AI",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
