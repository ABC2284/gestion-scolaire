"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Alert, PageTitle } from "@/components/ui";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/stats").then(setStats).catch((e) => setErreur(e.message));
  }, []);

  const cartes = [
    { cle: "eleves", label: "Élèves", href: "/eleves" },
    { cle: "classes", label: "Classes", href: "/classes" },
    { cle: "matieres", label: "Matières", href: "/matieres" },
  ];

  return (
    <>
      <PageTitle>Tableau de bord</PageTitle>
      <Alert>{erreur}</Alert>
      <div className="grid gap-4 sm:grid-cols-3">
        {cartes.map((c) => (
          <Link key={c.cle} href={c.href} className="card block hover:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700">
            <p className="text-sm font-medium text-slate-700">{c.label}</p>
            <p className="mt-2 text-4xl font-bold text-blue-900">{stats ? stats[c.cle] : "..."}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
