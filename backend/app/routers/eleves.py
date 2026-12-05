from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..auth import utilisateur_courant
from ..database import get_db
from ..models import Classe, Eleve, Matiere, Note
from ..schemas import (
    EleveIn, EleveOut, ElevePage, LigneReleve, NoteOut, Releve,
)

router = APIRouter(prefix="/eleves", tags=["Élèves"], dependencies=[Depends(utilisateur_courant)])


def _out(e: Eleve) -> EleveOut:
    o = EleveOut.model_validate(e)
    o.classe_nom = e.classe.nom if e.classe else None
    return o


def _get(db: Session, id: int) -> Eleve:
    e = db.get(Eleve, id)
    if e is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Élève introuvable")
    return e


def _verifier_classe(db: Session, classe_id: int):
    if db.get(Classe, classe_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "La classe indiquée n'existe pas")


def _sauver(db: Session):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Ce matricule existe déjà")


@router.get("", response_model=ElevePage)
def lister(
    classe_id: Optional[int] = None,
    q: Optional[str] = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    stmt = select(Eleve)
    if classe_id is not None:
        stmt = stmt.where(Eleve.classe_id == classe_id)
    if q:
        motif = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(Eleve.nom.ilike(motif), Eleve.prenom.ilike(motif), Eleve.matricule.ilike(motif))
        )
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    rows = db.scalars(
        stmt.order_by(Eleve.nom, Eleve.prenom).offset((page - 1) * size).limit(size)
    ).all()
    return ElevePage(items=[_out(e) for e in rows], total=total, page=page, size=size)


@router.post("", response_model=EleveOut, status_code=status.HTTP_201_CREATED)
def creer(data: EleveIn, db: Session = Depends(get_db)):
    _verifier_classe(db, data.classe_id)
    e = Eleve(**data.model_dump())
    db.add(e)
    _sauver(db)
    db.refresh(e)
    return _out(e)


@router.get("/{id}", response_model=EleveOut)
def lire(id: int, db: Session = Depends(get_db)):
    return _out(_get(db, id))


@router.put("/{id}", response_model=EleveOut)
def modifier(id: int, data: EleveIn, db: Session = Depends(get_db)):
    e = _get(db, id)
    _verifier_classe(db, data.classe_id)
    for k, v in data.model_dump().items():
        setattr(e, k, v)
    _sauver(db)
    db.refresh(e)
    return _out(e)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer(id: int, db: Session = Depends(get_db)):
    e = _get(db, id)
    db.delete(e)
    db.commit()


@router.get("/{id}/releve", response_model=Releve)
def releve(id: int, db: Session = Depends(get_db)):
    e = _get(db, id)
    notes = db.scalars(
        select(Note).where(Note.eleve_id == id).order_by(Note.date, Note.id)
    ).all()
    par_matiere: dict[int, list[Note]] = {}
    for n in notes:
        par_matiere.setdefault(n.matiere_id, []).append(n)

    lignes: list[LigneReleve] = []
    somme, coefs = 0.0, 0.0
    for mid, liste in par_matiere.items():
        m: Matiere = db.get(Matiere, mid)
        moy = sum(n.valeur for n in liste) / len(liste)
        somme += moy * m.coefficient
        coefs += m.coefficient
        lignes.append(
            LigneReleve(
                matiere_id=m.id,
                matiere=m.nom,
                coefficient=m.coefficient,
                notes=[NoteOut.model_validate(n) for n in liste],
                moyenne_matiere=round(moy, 2),
            )
        )
    lignes.sort(key=lambda l: l.matiere)
    moyenne = round(somme / coefs, 2) if coefs else None
    return Releve(eleve=_out(e), lignes=lignes, moyenne_generale=moyenne)
