import "./globals.css";

export const metadata = {
  title: "Gestion scolaire - Collège Horizon",
  description: "Application de gestion scolaire (LOG3550, ISTEAH)",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
