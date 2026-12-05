from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..auth import utilisateur_courant
from ..database import get_db
from ..models import Classe, Eleve, Matiere
from ..schemas import Stats

router = APIRouter(tags=["Tableau de bord"], dependencies=[Depends(utilisateur_courant)])


@router.get("/stats", response_model=Stats)
def stats(db: Session = Depends(get_db)):
    def total(model):
        return db.scalar(select(func.count()).select_from(model)) or 0

    return Stats(eleves=total(Eleve), classes=total(Classe), matieres=total(Matiere))
