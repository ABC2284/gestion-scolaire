"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Alert, PageTitle } from "@/components/ui";

export default function FicheEleve() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api(`/eleves/${id}/releve`).then(setR).catch((e) => setErreur(e.message));
  }, [id]);

  return (
    <>
      <p className="mb-4"><Link href="/eleves" className="text-sm font-medium text-blue-800 underline">&larr; Retour aux élèves</Link></p>
      <PageTitle>Relevé de notes</PageTitle>
      <Alert>{erreur}</Alert>
      {r && (
        <>
          <section className="card mb-6" aria-label="Informations de l'élève">
            <h2 className="text-xl font-semibold">{r.eleve.prenom} {r.eleve.nom}</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-4">
              <div><dt className="font-medium text-slate-700">Matricule</dt><dd>{r.eleve.matricule}</dd></div>
              <div><dt className="font-medium text-slate-700">Classe</dt><dd>{r.eleve.classe_nom}</dd></div>
              <div><dt className="font-medium text-slate-700">Date de naissance</dt><dd>{r.eleve.date_naissance}</dd></div>
              <div><dt className="font-medium text-slate-700">Sexe</dt><dd>{r.eleve.sexe === "M" ? "Masculin" : "Féminin"}</dd></div>
            </dl>
          </section>

          <div className="card overflow-x-auto p-0 sm:p-0">
            <table className="w-full">
              <caption className="sr-only">Notes par matière</caption>
              <thead className="bg-slate-100">
                <tr>
                  <th scope="col" className="th">Matière</th><th scope="col" className="th">Coef.</th>
                  <th scope="col" className="th">Notes (/100)</th><th scope="col" className="th">Moyenne</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {r.lignes.map((l) => (
                  <tr key={l.matiere_id}>
                    <td className="td">{l.matiere}</td>
                    <td className="td">{l.coefficient}</td>
                    <td className="td">{l.notes.map((n) => n.valeur).join(" ; ")}</td>
                    <td className="td font-semibold">{l.moyenne_matiere}</td>
                  </tr>
                ))}
                {!r.lignes.length && <tr><td className="td" colSpan={4}>Aucune note enregistrée pour cet élève.</td></tr>}
              </tbody>
              <tfoot>
                <tr className="bg-blue-50">
                  <th scope="row" colSpan={3} className="th">Moyenne générale pondérée</th>
                  <td className="td text-lg font-bold text-blue-900">
                    {r.moyenne_generale === null ? "-" : `${r.moyenne_generale} / 100`}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </>
  );
}
