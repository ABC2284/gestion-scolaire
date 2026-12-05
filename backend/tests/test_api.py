import os

os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["SECRET_KEY"] = "test-secret"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app


@pytest.fixture(scope="module")
def client():
    Base.metadata.drop_all(bind=engine)
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="module")
def headers(client):
    r = client.post("/auth/login", json={"email": "admin@horizon.ht", "password": "Admin123!"})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_routes_protegees(client):
    assert client.get("/stats").status_code == 401
    assert client.get("/eleves").status_code == 401


def test_login_invalide(client):
    r = client.post("/auth/login", json={"email": "admin@horizon.ht", "password": "faux"})
    assert r.status_code == 401


def test_flux_complet_et_moyenne(client, headers):
    c = client.post("/classes", json={"nom": "7e A", "annee_scolaire": "2026-2027"}, headers=headers)
    assert c.status_code == 201
    cid = c.json()["id"]
    assert client.post("/classes", json={"nom": "7e A", "annee_scolaire": "2026-2027"}, headers=headers).status_code == 400

    e = client.post("/eleves", json={
        "matricule": "E001", "nom": "Joseph", "prenom": "Marie",
        "date_naissance": "2012-05-10", "sexe": "F", "classe_id": cid}, headers=headers)
    assert e.status_code == 201
    eid = e.json()["id"]

    m1 = client.post("/matieres", json={"nom": "Maths", "coefficient": 3}, headers=headers).json()["id"]
    m2 = client.post("/matieres", json={"nom": "Français", "coefficient": 2}, headers=headers).json()["id"]

    assert client.post("/notes", json={"eleve_id": eid, "matiere_id": m1, "valeur": 101}, headers=headers).status_code == 422
    assert client.post("/notes", json={"eleve_id": eid, "matiere_id": m1, "valeur": 80}, headers=headers).status_code == 201
    assert client.post("/notes", json={"eleve_id": eid, "matiere_id": m2, "valeur": 60}, headers=headers).status_code == 201

    rel = client.get(f"/eleves/{eid}/releve", headers=headers).json()
    # (80*3 + 60*2) / 5 = 72
    assert rel["moyenne_generale"] == 72.0

    assert client.get("/stats", headers=headers).json() == {"eleves": 1, "classes": 1, "matieres": 2}
    assert client.delete(f"/classes/{cid}", headers=headers).status_code == 400
    assert client.get("/eleves/999", headers=headers).status_code == 404


def test_recherche_et_pagination(client, headers):
    r = client.get("/eleves?q=jos&page=1&size=5", headers=headers).json()
    assert r["total"] == 1 and r["size"] == 5
