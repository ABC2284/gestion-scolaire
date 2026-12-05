"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/api";

const LINKS = [
  { href: "/", label: "Tableau de bord" },
  { href: "/classes", label: "Classes" },
  { href: "/eleves", label: "Élèves" },
  { href: "/matieres", label: "Matières" },
  { href: "/notes", label: "Notes" },
];

export default function Shell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ok, setOk] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace("/login");
    else setOk(true);
  }, [router]);

  useEffect(() => setOpen(false), [pathname]);

  if (!ok) return null;

  const actif = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  function deconnexion() {
    clearToken();
    router.replace("/login");
  }

  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">
        Aller au contenu
      </a>
      <header className="bg-blue-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="text-lg font-bold">Collège Horizon</span>
          <button
            className="rounded border border-white px-3 py-1 text-sm md:hidden focus:outline-none focus:ring-2 focus:ring-white"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
          >
            Menu
          </button>
          <nav id="menu" aria-label="Navigation principale" className={`${open ? "block" : "hidden"} absolute left-0 right-0 top-12 z-40 bg-blue-900 px-4 pb-3 md:static md:flex md:items-center md:gap-1 md:bg-transparent md:p-0`}>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={actif(l.href) ? "page" : undefined}
                className={`block rounded px-3 py-2 text-sm font-medium hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-white ${actif(l.href) ? "bg-blue-700" : ""}`}
              >
                {l.label}
              </Link>
            ))}
            <button onClick={deconnexion} className="mt-2 block w-full rounded border border-white px-3 py-2 text-left text-sm font-medium hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-white md:ml-3 md:mt-0 md:w-auto">
              Se déconnecter
            </button>
          </nav>
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
