from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
import uvicorn
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="SizeVault AI Service",
    description="AI-powered gift recommendations based on size data and preferences",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Trusted host middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "*.sizevault.com"]
)

@app.get("/")
async def root():
    return {
        "message": "SizeVault AI Service API",
        "version": "1.0.0",
        "endpoints": ["/health", "/recommendations", "/insights"]
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "ai-service",
        "timestamp": "2025-09-19T00:00:00Z"
    }

@app.get("/recommendations")
async def get_recommendations():
    # Placeholder for AI recommendations
    return {
        "message": "AI recommendations endpoint - implementation coming soon",
        "features": ["gift_recommendations", "size_matching", "style_analysis"]
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("ENVIRONMENT") == "development"
    )