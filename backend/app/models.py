from datetime import date as Date_
from sqlalchemy import String, Integer, Float, Date, ForeignKey, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


class Utilisateur(Base):
    __tablename__ = "utilisateurs"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    mot_de_passe_hache: Mapped[str] = mapped_column(String(255))


class Classe(Base):
    __tablename__ = "classes"
    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(100), unique=True)
    annee_scolaire: Mapped[str] = mapped_column(String(20))
    eleves: Mapped[list["Eleve"]] = relationship(back_populates="classe")


class Eleve(Base):
    __tablename__ = "eleves"
    id: Mapped[int] = mapped_column(primary_key=True)
    matricule: Mapped[str] = mapped_column(String(50), unique=True)
    nom: Mapped[str] = mapped_column(String(100))
    prenom: Mapped[str] = mapped_column(String(100))
    date_naissance: Mapped[Date_] = mapped_column(Date)
    sexe: Mapped[str] = mapped_column(String(1))
    classe_id: Mapped[int] = mapped_column(ForeignKey("classes.id"))
    classe: Mapped[Classe] = relationship(back_populates="eleves")
    notes: Mapped[list["Note"]] = relationship(
        back_populates="eleve", cascade="all, delete-orphan"
    )
    __table_args__ = (CheckConstraint("sexe IN ('M','F')", name="ck_sexe"),)


class Matiere(Base):
    __tablename__ = "matieres"
    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(100), unique=True)
    coefficient: Mapped[float] = mapped_column(Float)
    notes: Mapped[list["Note"]] = relationship(back_populates="matiere")
    __table_args__ = (CheckConstraint("coefficient > 0", name="ck_coef_positif"),)


class Note(Base):
    __tablename__ = "notes"
    id: Mapped[int] = mapped_column(primary_key=True)
    eleve_id: Mapped[int] = mapped_column(ForeignKey("eleves.id"))
    matiere_id: Mapped[int] = mapped_column(ForeignKey("matieres.id"))
    valeur: Mapped[float] = mapped_column(Float)
    date: Mapped[Date_] = mapped_column(Date, default=Date_.today)
    eleve: Mapped[Eleve] = relationship(back_populates="notes")
    matiere: Mapped[Matiere] = relationship(back_populates="notes")
    __table_args__ = (
        CheckConstraint("valeur >= 0 AND valeur <= 100", name="ck_note_0_100"),
    )
