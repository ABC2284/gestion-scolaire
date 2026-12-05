from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import creer_token, verifier
from ..database import get_db
from ..models import Utilisateur
from ..schemas import LoginIn, TokenOut

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(Utilisateur).where(Utilisateur.email == data.email))
    if user is None or not verifier(data.password, user.mot_de_passe_hache):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Courriel ou mot de passe incorrect")
    return TokenOut(access_token=creer_token(user.email))
