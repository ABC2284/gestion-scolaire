import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from . import models
from .auth import hasher
from .database import Base, SessionLocal, engine
from .routers import auth, classes, eleves, matieres, notes, stats


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    email = os.getenv("ADMIN_EMAIL", "admin@horizon.ht")
    mdp = os.getenv("ADMIN_PASSWORD", "Admin123!")
    with SessionLocal() as db:
        if db.scalar(select(models.Utilisateur).where(models.Utilisateur.email == email)) is None:
            db.add(models.Utilisateur(email=email, mot_de_passe_hache=hasher(mdp)))
            db.commit()
    yield


app = FastAPI(
    title="API Gestion scolaire - Collège Horizon",
    description="Projet final LOG3550 - ISTEAH",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("FRONTEND_URL", "http://localhost:3000").split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (auth, stats, classes, eleves, matieres, notes):
    app.include_router(r.router)


@app.get("/", tags=["Santé"])
def racine():
    return {"message": "API Gestion scolaire en ligne", "docs": "/docs"}
