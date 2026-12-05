"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, getToken, setToken } from "@/lib/api";
import { Alert, Field } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errs, setErrs] = useState({});
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) router.replace("/");
  }, [router]);

  async function submit(e) {
    e.preventDefault();
    const v = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) v.email = "Entrez un courriel valide.";
    if (!password) v.password = "Le mot de passe est obligatoire.";
    setErrs(v);
    setErreur("");
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const data = await api("/auth/login", { method: "POST", body: { email, password } });
      setToken(data.access_token);
      router.replace("/");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="card w-full">
        <h1 className="mb-1 text-2xl font-bold">Collège Horizon</h1>
        <p className="mb-6 text-sm text-slate-700">Connexion de l&apos;administrateur</p>
        <Alert>{erreur}</Alert>
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field id="email" label="Courriel" error={errs.email}>
            <input id="email" type="email" autoComplete="username" className="input" value={email}
              onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errs.email} aria-describedby={errs.email ? "email-err" : undefined} />
          </Field>
          <Field id="password" label="Mot de passe" error={errs.password}>
            <input id="password" type="password" autoComplete="current-password" className="input" value={password}
              onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errs.password} aria-describedby={errs.password ? "password-err" : undefined} />
          </Field>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
}
