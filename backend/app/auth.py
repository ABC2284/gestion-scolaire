import os
from datetime import datetime, timedelta, timezone

import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import get_db
from .models import Utilisateur

SECRET_KEY = os.getenv("SECRET_KEY", "cle-de-developpement-a-remplacer")
ALGORITHM = "HS256"
EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "120"))

bearer = HTTPBearer(auto_error=False)


def hasher(mot_de_passe: str) -> str:
    return bcrypt.hashpw(mot_de_passe.encode(), bcrypt.gensalt()).decode()


def verifier(mot_de_passe: str, hache: str) -> bool:
    try:
        return bcrypt.checkpw(mot_de_passe.encode(), hache.encode())
    except ValueError:
        return False


def creer_token(email: str) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=EXPIRE_MINUTES)
    return jwt.encode({"sub": email, "exp": exp}, SECRET_KEY, algorithm=ALGORITHM)


def utilisateur_courant(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> Utilisateur:
    erreur = HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Authentification requise ou jeton invalide",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if creds is None:
        raise erreur
    try:
        email = jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM]).get("sub")
    except JWTError:
        raise erreur
    user = db.scalar(select(Utilisateur).where(Utilisateur.email == email))
    if user is None:
        raise erreur
    return user
