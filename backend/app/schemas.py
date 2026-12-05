from datetime import date as Date
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ClasseIn(BaseModel):
    nom: str = Field(min_length=1, max_length=100)
    annee_scolaire: str = Field(min_length=4, max_length=20, examples=["2026-2027"])


class ClasseOut(ClasseIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class MatiereIn(BaseModel):
    nom: str = Field(min_length=1, max_length=100)
    coefficient: float = Field(gt=0, le=20)


class MatiereOut(MatiereIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class EleveIn(BaseModel):
    matricule: str = Field(min_length=1, max_length=50)
    nom: str = Field(min_length=1, max_length=100)
    prenom: str = Field(min_length=1, max_length=100)
    date_naissance: Date
    sexe: Literal["M", "F"]
    classe_id: int


class EleveOut(EleveIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    classe_nom: Optional[str] = None


class ElevePage(BaseModel):
    items: list[EleveOut]
    total: int
    page: int
    size: int


class NoteIn(BaseModel):
    eleve_id: int
    matiere_id: int
    valeur: float = Field(ge=0, le=100)
    date: Optional[Date] = None


class NoteUpdate(BaseModel):
    valeur: float = Field(ge=0, le=100)
    date: Optional[Date] = None


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    eleve_id: int
    matiere_id: int
    valeur: float
    date: Date
    matiere_nom: Optional[str] = None
    eleve_nom: Optional[str] = None


class LigneReleve(BaseModel):
    matiere_id: int
    matiere: str
    coefficient: float
    notes: list[NoteOut]
    moyenne_matiere: float


class Releve(BaseModel):
    eleve: EleveOut
    lignes: list[LigneReleve]
    moyenne_generale: Optional[float]


class Stats(BaseModel):
    eleves: int
    classes: int
    matieres: int
