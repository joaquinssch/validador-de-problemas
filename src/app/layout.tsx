import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Validador de Problemas",
  description:
    "Convierte hipótesis de problemas en evidencia real con un flujo de validación estilo The Mom Test.",
};

// Aplica el tema guardado antes de pintar para evitar flash.
const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('vp-theme');
    if (t === 'light') document.documentElement.classList.add('light');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
