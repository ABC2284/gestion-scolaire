"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Alert, Field, PageTitle } from "@/components/ui";

const VIDE = { nom: "", annee_scolaire: "2026-2027" };

export default function Classes() {
  const [liste, setListe] = useState([]);
  const [form, setForm] = useState(VIDE);
  const [editId, setEditId] = useState(null);
  const [errs, setErrs] = useState({});
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const charger = useCallback(
    () => api("/classes").then(setListe).catch((e) => setErreur(e.message)),
    []
  );
  useEffect(() => { charger(); }, [charger]);

  async function submit(e) {
    e.preventDefault();
    const v = {};
    if (!form.nom.trim()) v.nom = "Le nom est obligatoire.";
    if (form.annee_scolaire.trim().length < 4) v.annee_scolaire = "L'année scolaire est obligatoire (ex. 2026-2027).";
    setErrs(v); setErreur(""); setSucces("");
    if (Object.keys(v).length) return;
    try {
      await api(editId ? `/classes/${editId}` : "/classes", { method: editId ? "PUT" : "POST", body: form });
      setSucces(editId ? "Classe modifiée." : "Classe ajoutée.");
      setForm(VIDE); setEditId(null); charger();
    } catch (err) { setErreur(err.message); }
  }

  async function supprimer(c) {
    if (!window.confirm(`Supprimer la classe « ${c.nom} » ?`)) return;
    setErreur(""); setSucces("");
    try { await api(`/classes/${c.id}`, { method: "DELETE" }); setSucces("Classe supprimée."); charger(); }
    catch (err) { setErreur(err.message); }
  }

  return (
    <>
      <PageTitle>Classes</PageTitle>
      <Alert>{erreur}</Alert>
      <Alert type="success">{succes}</Alert>
      <form onSubmit={submit} noValidate className="card mb-6 grid gap-4 sm:grid-cols-3 sm:items-start">
        <Field id="nom" label="Nom de la classe" error={errs.nom}>
          <input id="nom" className="input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="7e année A" aria-describedby={errs.nom ? "nom-err" : undefined} />
        </Field>
        <Field id="annee" label="Année scolaire" error={errs.annee_scolaire}>
          <input id="annee" className="input" value={form.annee_scolaire} onChange={(e) => setForm({ ...form, annee_scolaire: e.target.value })} aria-describedby={errs.annee_scolaire ? "annee-err" : undefined} />
        </Field>
        <div className="flex gap-2 sm:mt-6">
          <button className="btn-primary">{editId ? "Enregistrer" : "Ajouter"}</button>
          {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(VIDE); }}>Annuler</button>}
        </div>
      </form>
      <div className="card overflow-x-auto p-0 sm:p-0">
        <table className="w-full">
          <caption className="sr-only">Liste des classes</caption>
          <thead className="bg-slate-100"><tr><th scope="col" className="th">Nom</th><th scope="col" className="th">Année scolaire</th><th scope="col" className="th">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-200">
            {liste.map((c) => (
              <tr key={c.id}>
                <td className="td">{c.nom}</td>
                <td className="td">{c.annee_scolaire}</td>
                <td className="td space-x-2">
                  <button className="btn-secondary" onClick={() => { setEditId(c.id); setForm({ nom: c.nom, annee_scolaire: c.annee_scolaire }); window.scrollTo(0, 0); }}>Modifier</button>
                  <button className="btn-danger" onClick={() => supprimer(c)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {!liste.length && <tr><td className="td" colSpan={3}>Aucune classe pour le moment.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
