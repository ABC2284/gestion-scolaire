"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Alert, Field, PageTitle } from "@/components/ui";

const VIDE = { matricule: "", nom: "", prenom: "", date_naissance: "", sexe: "M", classe_id: "" };
const TAILLE = 10;

export default function Eleves() {
  const [classes, setClasses] = useState([]);
  const [data, setData] = useState({ items: [], total: 0 });
  const [filtreClasse, setFiltreClasse] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(VIDE);
  const [editId, setEditId] = useState(null);
  const [errs, setErrs] = useState({});
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const charger = useCallback(() => {
    const p = new URLSearchParams({ page, size: TAILLE });
    if (filtreClasse) p.set("classe_id", filtreClasse);
    if (q.trim()) p.set("q", q.trim());
    return api(`/eleves?${p}`).then(setData).catch((e) => setErreur(e.message));
  }, [page, filtreClasse, q]);

  useEffect(() => { api("/classes").then(setClasses).catch((e) => setErreur(e.message)); }, []);
  useEffect(() => { const t = setTimeout(charger, 250); return () => clearTimeout(t); }, [charger]);

  const maj = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = {};
    if (!form.matricule.trim()) v.matricule = "Le matricule est obligatoire.";
    if (!form.nom.trim()) v.nom = "Le nom est obligatoire.";
    if (!form.prenom.trim()) v.prenom = "Le prénom est obligatoire.";
    if (!form.date_naissance) v.date_naissance = "La date de naissance est obligatoire.";
    if (!form.classe_id) v.classe_id = "Choisissez une classe.";
    setErrs(v); setErreur(""); setSucces("");
    if (Object.keys(v).length) return;
    try {
      await api(editId ? `/eleves/${editId}` : "/eleves", {
        method: editId ? "PUT" : "POST",
        body: { ...form, classe_id: Number(form.classe_id) },
      });
      setSucces(editId ? "Élève modifié." : "Élève ajouté.");
      setForm(VIDE); setEditId(null); charger();
    } catch (err) { setErreur(err.message); }
  }

  async function supprimer(el) {
    if (!window.confirm(`Supprimer ${el.prenom} ${el.nom} et toutes ses notes ?`)) return;
    setErreur(""); setSucces("");
    try { await api(`/eleves/${el.id}`, { method: "DELETE" }); setSucces("Élève supprimé."); charger(); }
    catch (err) { setErreur(err.message); }
  }

  const pages = Math.max(1, Math.ceil(data.total / TAILLE));

  return (
    <>
      <PageTitle>Élèves</PageTitle>
      <Alert>{erreur}</Alert>
      <Alert type="success">{succes}</Alert>

      <form onSubmit={submit} noValidate className="card mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field id="matricule" label="Matricule" error={errs.matricule}>
          <input id="matricule" className="input" value={form.matricule} onChange={maj("matricule")} aria-describedby={errs.matricule ? "matricule-err" : undefined} />
        </Field>
        <Field id="nom" label="Nom" error={errs.nom}>
          <input id="nom" className="input" value={form.nom} onChange={maj("nom")} aria-describedby={errs.nom ? "nom-err" : undefined} />
        </Field>
        <Field id="prenom" label="Prénom" error={errs.prenom}>
          <input id="prenom" className="input" value={form.prenom} onChange={maj("prenom")} aria-describedby={errs.prenom ? "prenom-err" : undefined} />
        </Field>
        <Field id="dn" label="Date de naissance" error={errs.date_naissance}>
          <input id="dn" type="date" className="input" value={form.date_naissance} onChange={maj("date_naissance")} aria-describedby={errs.date_naissance ? "dn-err" : undefined} />
        </Field>
        <Field id="sexe" label="Sexe">
          <select id="sexe" className="input" value={form.sexe} onChange={maj("sexe")}>
            <option value="M">Masculin</option>
            <option value="F">Féminin</option>
          </select>
        </Field>
        <Field id="classe" label="Classe" error={errs.classe_id}>
          <select id="classe" className="input" value={form.classe_id} onChange={maj("classe_id")} aria-describedby={errs.classe_id ? "classe-err" : undefined}>
            <option value="">-- Choisir --</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button className="btn-primary">{editId ? "Enregistrer" : "Ajouter l'élève"}</button>
          {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(VIDE); }}>Annuler</button>}
        </div>
      </form>

      <div className="card mb-4 grid gap-4 sm:grid-cols-2">
        <Field id="recherche" label="Rechercher par nom, prénom ou matricule">
          <input id="recherche" type="search" className="input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </Field>
        <Field id="filtre" label="Filtrer par classe">
          <select id="filtre" className="input" value={filtreClasse} onChange={(e) => { setFiltreClasse(e.target.value); setPage(1); }}>
            <option value="">Toutes les classes</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </Field>
      </div>

      <div className="card overflow-x-auto p-0 sm:p-0">
        <table className="w-full">
          <caption className="sr-only">Liste des élèves</caption>
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="th">Matricule</th><th scope="col" className="th">Nom</th>
              <th scope="col" className="th">Prénom</th><th scope="col" className="th">Classe</th>
              <th scope="col" className="th">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.items.map((el) => (
              <tr key={el.id}>
                <td className="td">{el.matricule}</td>
                <td className="td">{el.nom}</td>
                <td className="td">{el.prenom}</td>
                <td className="td">{el.classe_nom}</td>
                <td className="td space-x-2 whitespace-nowrap">
                  <Link href={`/eleves/${el.id}`} className="btn-primary">Relevé</Link>
                  <button className="btn-secondary" onClick={() => { setEditId(el.id); setForm({ matricule: el.matricule, nom: el.nom, prenom: el.prenom, date_naissance: el.date_naissance, sexe: el.sexe, classe_id: String(el.classe_id) }); window.scrollTo(0, 0); }}>Modifier</button>
                  <button className="btn-danger" onClick={() => supprimer(el)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {!data.items.length && <tr><td className="td" colSpan={5}>Aucun élève trouvé.</td></tr>}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="mt-4 flex items-center justify-between">
        <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
        <span className="text-sm">Page {page} sur {pages} ({data.total} élève{data.total > 1 ? "s" : ""})</span>
        <button className="btn-secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant</button>
      </nav>
    </>
  );
}
