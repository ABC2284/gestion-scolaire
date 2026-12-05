"use client";

export function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="error-text">{error}</p>}
    </div>
  );
}

export function Alert({ type = "error", children }) {
  if (!children) return null;
  const style =
    type === "error"
      ? "border-red-700 bg-red-50 text-red-900"
      : "border-green-700 bg-green-50 text-green-900";
  return (
    <div role={type === "error" ? "alert" : "status"} className={`mb-4 rounded-md border px-4 py-3 text-sm ${style}`}>
      {children}
    </div>
  );
}

export function PageTitle({ children }) {
  return <h1 className="mb-6 text-2xl font-bold text-slate-900">{children}</h1>;
}
