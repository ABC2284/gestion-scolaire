"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Alert, Field, PageTitle } from "@/components/ui";

const VIDE = { eleve_id: "", matiere_id: "", valeur: "", date: "" };

export default function Notes() {
  const [eleves, setEleves] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [notes, setNotes] = useState([]);
  const [filtre, setFiltre] = useState("");
  const [form, setForm] = useState(VIDE);
  const [editId, setEditId] = useState(null);
  const [errs, setErrs] = useState({});
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  useEffect(() => {
    api("/eleves?size=100").then((d) => setEleves(d.items)).catch((e) => setErreur(e.message));
    api("/matieres").then(setMatieres).catch((e) => setErreur(e.message));
  }, []);

  const charger = useCallback(
    () => api(`/notes${filtre ? `?eleve_id=${filtre}` : ""}`).then(setNotes).catch((e) => setErreur(e.message)),
    [filtre]
  );
  useEffect(() => { charger(); }, [charger]);

  const maj = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = {};
    const val = parseFloat(form.valeur);
    if (!editId && !form.eleve_id) v.eleve_id = "Choisissez un élève.";
    if (!editId && !form.matiere_id) v.matiere_id = "Choisissez une matière.";
    if (isNaN(val) || val < 0 || val > 100) v.valeur = "La note doit être un nombre entre 0 et 100.";
    setErrs(v); setErreur(""); setSucces("");
    if (Object.keys(v).length) return;
    try {
      if (editId) {
        await api(`/notes/${editId}`, { method: "PUT", body: { valeur: val, date: form.date || null } });
        setSucces("Note modifiée.");
      } else {
        await api("/notes", { method: "POST", body: { eleve_id: Number(form.eleve_id), matiere_id: Number(form.matiere_id), valeur: val, date: form.date || null } });
        setSucces("Note enregistrée.");
      }
      setForm({ ...VIDE, eleve_id: editId ? "" : form.eleve_id }); setEditId(null); charger();
    } catch (err) { setErreur(err.message); }
  }

  async function supprimer(n) {
    if (!window.confirm("Supprimer cette note ?")) return;
    setErreur(""); setSucces("");
    try { await api(`/notes/${n.id}`, { method: "DELETE" }); setSucces("Note supprimée."); charger(); }
    catch (err) { setErreur(err.message); }
  }

  return (
    <>
      <PageTitle>Saisie des notes</PageTitle>
      <Alert>{erreur}</Alert>
      <Alert type="success">{succes}</Alert>

      <form onSubmit={submit} noValidate className="card mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field id="eleve" label="Élève" error={errs.eleve_id}>
          <select id="eleve" className="input" value={form.eleve_id} onChange={maj("eleve_id")} disabled={!!editId} aria-describedby={errs.eleve_id ? "eleve-err" : undefined}>
            <option value="">-- Choisir --</option>
            {eleves.map((e) => <option key={e.id} value={e.id}>{e.nom} {e.prenom} ({e.matricule})</option>)}
          </select>
        </Field>
        <Field id="matiere" label="Matière" error={errs.matiere_id}>
          <select id="matiere" className="input" value={form.matiere_id} onChange={maj("matiere_id")} disabled={!!editId} aria-describedby={errs.matiere_id ? "matiere-err" : undefined}>
            <option value="">-- Choisir --</option>
            {matieres.map((m) => <option key={m.id} value={m.id}>{m.nom} (coef. {m.coefficient})</option>)}
          </select>
        </Field>
        <Field id="valeur" label="Note (sur 100)" error={errs.valeur}>
          <input id="valeur" type="number" min="0" max="100" step="0.5" className="input" value={form.valeur} onChange={maj("valeur")} aria-describedby={errs.valeur ? "valeur-err" : undefined} />
        </Field>
        <Field id="date" label="Date (facultatif)">
          <input id="date" type="date" className="input" value={form.date} onChange={maj("date")} />
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button className="btn-primary">{editId ? "Enregistrer la modification" : "Enregistrer la note"}</button>
          {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(VIDE); }}>Annuler</button>}
        </div>
      </form>

      <div className="card mb-4 sm:max-w-md">
        <Field id="filtre" label="Afficher les notes de l'élève">
          <select id="filtre" className="input" value={filtre} onChange={(e) => setFiltre(e.target.value)}>
            <option value="">Tous les élèves</option>
            {eleves.map((e) => <option key={e.id} value={e.id}>{e.nom} {e.prenom}</option>)}
          </select>
        </Field>
      </div>

      <div className="card overflow-x-auto p-0 sm:p-0">
        <table className="w-full">
          <caption className="sr-only">Liste des notes</caption>
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="th">Élève</th><th scope="col" className="th">Matière</th>
              <th scope="col" className="th">Note</th><th scope="col" className="th">Date</th>
              <th scope="col" className="th">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {notes.map((n) => (
              <tr key={n.id}>
                <td className="td">{n.eleve_nom}</td>
                <td className="td">{n.matiere_nom}</td>
                <td className="td font-semibold">{n.valeur}</td>
                <td className="td">{n.date}</td>
                <td className="td space-x-2 whitespace-nowrap">
                  <button className="btn-secondary" onClick={() => { setEditId(n.id); setForm({ eleve_id: String(n.eleve_id), matiere_id: String(n.matiere_id), valeur: String(n.valeur), date: n.date }); window.scrollTo(0, 0); }}>Modifier</button>
                  <button className="btn-danger" onClick={() => supprimer(n)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {!notes.length && <tr><td className="td" colSpan={5}>Aucune note enregistrée.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
