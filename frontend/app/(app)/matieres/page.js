"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Alert, Field, PageTitle } from "@/components/ui";

const VIDE = { nom: "", coefficient: "1" };

export default function Matieres() {
  const [liste, setListe] = useState([]);
  const [form, setForm] = useState(VIDE);
  const [editId, setEditId] = useState(null);
  const [errs, setErrs] = useState({});
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const charger = useCallback(
    () => api("/matieres").then(setListe).catch((e) => setErreur(e.message)),
    []
  );
  useEffect(() => { charger(); }, [charger]);

  async function submit(e) {
    e.preventDefault();
    const v = {};
    const coef = parseFloat(form.coefficient);
    if (!form.nom.trim()) v.nom = "Le nom est obligatoire.";
    if (isNaN(coef) || coef <= 0 || coef > 20) v.coefficient = "Le coefficient doit être un nombre entre 0 et 20.";
    setErrs(v); setErreur(""); setSucces("");
    if (Object.keys(v).length) return;
    try {
      await api(editId ? `/matieres/${editId}` : "/matieres", { method: editId ? "PUT" : "POST", body: { nom: form.nom, coefficient: coef } });
      setSucces(editId ? "Matière modifiée." : "Matière ajoutée.");
      setForm(VIDE); setEditId(null); charger();
    } catch (err) { setErreur(err.message); }
  }

  async function supprimer(m) {
    if (!window.confirm(`Supprimer la matière « ${m.nom} » ?`)) return;
    setErreur(""); setSucces("");
    try { await api(`/matieres/${m.id}`, { method: "DELETE" }); setSucces("Matière supprimée."); charger(); }
    catch (err) { setErreur(err.message); }
  }

  return (
    <>
      <PageTitle>Matières</PageTitle>
      <Alert>{erreur}</Alert>
      <Alert type="success">{succes}</Alert>
      <form onSubmit={submit} noValidate className="card mb-6 grid gap-4 sm:grid-cols-3 sm:items-start">
        <Field id="nom" label="Nom de la matière" error={errs.nom}>
          <input id="nom" className="input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Mathématiques" aria-describedby={errs.nom ? "nom-err" : undefined} />
        </Field>
        <Field id="coef" label="Coefficient" error={errs.coefficient}>
          <input id="coef" type="number" step="0.5" min="0" className="input" value={form.coefficient} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} aria-describedby={errs.coefficient ? "coef-err" : undefined} />
        </Field>
        <div className="flex gap-2 sm:mt-6">
          <button className="btn-primary">{editId ? "Enregistrer" : "Ajouter"}</button>
          {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(VIDE); }}>Annuler</button>}
        </div>
      </form>
      <div className="card overflow-x-auto p-0 sm:p-0">
        <table className="w-full">
          <caption className="sr-only">Liste des matières</caption>
          <thead className="bg-slate-100"><tr><th scope="col" className="th">Matière</th><th scope="col" className="th">Coefficient</th><th scope="col" className="th">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-200">
            {liste.map((m) => (
              <tr key={m.id}>
                <td className="td">{m.nom}</td>
                <td className="td">{m.coefficient}</td>
                <td className="td space-x-2">
                  <button className="btn-secondary" onClick={() => { setEditId(m.id); setForm({ nom: m.nom, coefficient: String(m.coefficient) }); window.scrollTo(0, 0); }}>Modifier</button>
                  <button className="btn-danger" onClick={() => supprimer(m)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {!liste.length && <tr><td className="td" colSpan={3}>Aucune matière pour le moment.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
