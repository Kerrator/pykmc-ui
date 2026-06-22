"""pyKMC Web UI Backend — FastAPI application."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes.config import router as config_router
from backend.routes.files import router as files_router
from backend.routes.simulate import router as simulate_router

app = FastAPI(title="pyKMC API", version="0.1.0")

# Comma-separated list of allowed front-end origins. Override with
# PYKMC_UI_ORIGINS when the UI is served from somewhere other than the default
# Next.js dev server.
_origins = os.environ.get("PYKMC_UI_ORIGINS", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _origins.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(config_router, prefix="/api/config", tags=["config"])
app.include_router(files_router, prefix="/api/files", tags=["files"])
app.include_router(simulate_router, prefix="/api/simulate", tags=["simulate"])


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
