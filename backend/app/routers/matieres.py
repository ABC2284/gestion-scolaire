from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..auth import utilisateur_courant
from ..database import get_db
from ..models import Matiere, Note
from ..schemas import MatiereIn, MatiereOut

router = APIRouter(prefix="/matieres", tags=["Matières"], dependencies=[Depends(utilisateur_courant)])


def _get(db: Session, id: int) -> Matiere:
    m = db.get(Matiere, id)
    if m is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Matière introuvable")
    return m


def _sauver(db: Session):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Une matière avec ce nom existe déjà")


@router.get("", response_model=list[MatiereOut])
def lister(db: Session = Depends(get_db)):
    return db.scalars(select(Matiere).order_by(Matiere.nom)).all()


@router.post("", response_model=MatiereOut, status_code=status.HTTP_201_CREATED)
def creer(data: MatiereIn, db: Session = Depends(get_db)):
    m = Matiere(**data.model_dump())
    db.add(m)
    _sauver(db)
    db.refresh(m)
    return m


@router.get("/{id}", response_model=MatiereOut)
def lire(id: int, db: Session = Depends(get_db)):
    return _get(db, id)


@router.put("/{id}", response_model=MatiereOut)
def modifier(id: int, data: MatiereIn, db: Session = Depends(get_db)):
    m = _get(db, id)
    for k, v in data.model_dump().items():
        setattr(m, k, v)
    _sauver(db)
    db.refresh(m)
    return m


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer(id: int, db: Session = Depends(get_db)):
    m = _get(db, id)
    nb = db.scalar(select(func.count()).select_from(Note).where(Note.matiere_id == id))
    if nb:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Impossible de supprimer une matière qui a des notes",
        )
    db.delete(m)
    db.commit()
