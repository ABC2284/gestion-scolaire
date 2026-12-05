from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..auth import utilisateur_courant
from ..database import get_db
from ..models import Classe, Eleve
from ..schemas import ClasseIn, ClasseOut

router = APIRouter(prefix="/classes", tags=["Classes"], dependencies=[Depends(utilisateur_courant)])


def _get(db: Session, id: int) -> Classe:
    c = db.get(Classe, id)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Classe introuvable")
    return c


def _sauver(db: Session):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Une classe avec ce nom existe déjà")


@router.get("", response_model=list[ClasseOut])
def lister(db: Session = Depends(get_db)):
    return db.scalars(select(Classe).order_by(Classe.nom)).all()


@router.post("", response_model=ClasseOut, status_code=status.HTTP_201_CREATED)
def creer(data: ClasseIn, db: Session = Depends(get_db)):
    c = Classe(**data.model_dump())
    db.add(c)
    _sauver(db)
    db.refresh(c)
    return c


@router.get("/{id}", response_model=ClasseOut)
def lire(id: int, db: Session = Depends(get_db)):
    return _get(db, id)


@router.put("/{id}", response_model=ClasseOut)
def modifier(id: int, data: ClasseIn, db: Session = Depends(get_db)):
    c = _get(db, id)
    for k, v in data.model_dump().items():
        setattr(c, k, v)
    _sauver(db)
    db.refresh(c)
    return c


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer(id: int, db: Session = Depends(get_db)):
    c = _get(db, id)
    nb = db.scalar(select(func.count()).select_from(Eleve).where(Eleve.classe_id == id))
    if nb:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Impossible de supprimer une classe qui contient des élèves",
        )
    db.delete(c)
    db.commit()
