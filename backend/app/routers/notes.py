from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import utilisateur_courant
from ..database import get_db
from ..models import Eleve, Matiere, Note
from ..schemas import NoteIn, NoteOut, NoteUpdate

router = APIRouter(prefix="/notes", tags=["Notes"], dependencies=[Depends(utilisateur_courant)])


def _out(n: Note) -> NoteOut:
    o = NoteOut.model_validate(n)
    o.matiere_nom = n.matiere.nom
    o.eleve_nom = f"{n.eleve.prenom} {n.eleve.nom}"
    return o


def _get(db: Session, id: int) -> Note:
    n = db.get(Note, id)
    if n is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Note introuvable")
    return n


@router.get("", response_model=list[NoteOut])
def lister(eleve_id: Optional[int] = None, db: Session = Depends(get_db)):
    stmt = select(Note).order_by(Note.date.desc(), Note.id.desc())
    if eleve_id is not None:
        stmt = stmt.where(Note.eleve_id == eleve_id)
    return [_out(n) for n in db.scalars(stmt).all()]


@router.post("", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def creer(data: NoteIn, db: Session = Depends(get_db)):
    if db.get(Eleve, data.eleve_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "L'élève indiqué n'existe pas")
    if db.get(Matiere, data.matiere_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "La matière indiquée n'existe pas")
    n = Note(
        eleve_id=data.eleve_id,
        matiere_id=data.matiere_id,
        valeur=data.valeur,
        date=data.date or date.today(),
    )
    db.add(n)
    db.commit()
    db.refresh(n)
    return _out(n)


@router.put("/{id}", response_model=NoteOut)
def modifier(id: int, data: NoteUpdate, db: Session = Depends(get_db)):
    n = _get(db, id)
    n.valeur = data.valeur
    if data.date:
        n.date = data.date
    db.commit()
    db.refresh(n)
    return _out(n)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer(id: int, db: Session = Depends(get_db)):
    db.delete(_get(db, id))
    db.commit()
