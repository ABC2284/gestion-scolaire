# Gestion scolaire - Collège Horizon

Projet final LOG3550 (Conception et programmation de sites Web II), ISTEAH, session Automne 2026.
Professeur : Samuel Jonathan Joseph.

## Membre de l'équipe

| Nom | Matricule |
|-----|-----------|
| JULMICE CARL VERLET | julc01010500 |

## Description

Application web de gestion scolaire pour le Collège Horizon (école fictive). L'administrateur se connecte,
puis gère les classes, les élèves, les matières et les notes, et consulte le relevé de notes d'un élève avec
sa moyenne générale pondérée par les coefficients.

- **Backend** : FastAPI, Pydantic v2, SQLAlchemy 2.0, PostgreSQL, JWT, bcrypt
- **Frontend** : Next.js 14 (App Router), Tailwind CSS

## Identifiants de l'administrateur de test

- Courriel : `admin@horizon.ht`
- Mot de passe : `Admin123!`

Ce compte est créé automatiquement au premier démarrage de l'API (valeurs lues dans `ADMIN_EMAIL` et `ADMIN_PASSWORD`).

## Lancer en local (sans Docker)

Prérequis : Python 3.11+, Node.js 18+, PostgreSQL.

### 1. Base de données

```bash
createdb gestion_scolaire     # ou via pgAdmin
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # Windows : copy .env.example .env
# modifier DATABASE_URL (utilisateur/mot de passe PostgreSQL) et SECRET_KEY dans .env
uvicorn app.main:app --reload --port 8000
```

Les tables et le compte administrateur sont créés au démarrage.
API : http://localhost:8000 - Swagger : http://localhost:8000/docs

> L'API charge automatiquement `backend/.env`. Sans `DATABASE_URL`, elle utilise un fichier SQLite local `dev.db`
> (pratique pour un test rapide sans PostgreSQL).

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

Application : http://localhost:3000

## Lancer avec Docker Compose (bonus)

```bash
docker compose up --build
```

Frontend : http://localhost:3000 - API : http://localhost:8000/docs

## Tests (bonus)

```bash
cd backend
python -m pytest -q
```

Une action GitHub (`.github/workflows/ci.yml`) exécute ces tests à chaque push.

## Calcul de la moyenne

Pour chaque matière, on calcule la moyenne de ses notes, puis la moyenne générale pondérée :

```
Moyenne = somme(moyenne_matiere x coefficient) / somme(coefficients)
```

Si l'élève a une seule note par matière, c'est exactement la formule `somme(note x coefficient) / somme(coefficients)`.

## Routes de l'API

| Méthode | Route | Rôle |
|---------|-------|------|
| POST | /auth/login | Connexion, renvoie un jeton JWT |
| GET | /stats | Totaux du tableau de bord |
| GET, POST | /classes | Lister, créer |
| GET, PUT, DELETE | /classes/{id} | Lire, modifier, supprimer |
| GET, POST | /eleves | Lister (filtres `classe_id`, `q`, pagination `page`, `size`), créer |
| GET, PUT, DELETE | /eleves/{id} | Lire, modifier, supprimer |
| GET | /eleves/{id}/releve | Notes et moyenne pondérée |
| GET, POST | /matieres | Lister, créer |
| GET, PUT, DELETE | /matieres/{id} | Lire, modifier, supprimer |
| GET, POST | /notes | Lister (filtre `eleve_id`), créer |
| PUT, DELETE | /notes/{id} | Modifier, supprimer |

## Sécurité

- Mots de passe hachés avec bcrypt (jamais en clair)
- Jeton JWT (HS256) dans l'en-tête `Authorization: Bearer ...`; toutes les routes sauf `/auth/login` sont protégées
- Aucun secret dans le dépôt : `.env` est dans `.gitignore`, seuls les `.env.example` sont versionnés
