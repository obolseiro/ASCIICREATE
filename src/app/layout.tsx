import "@fontsource-variable/geist/index.css";
import "./globals.css";
export const metadata = {
  title: "ASCII Create — Estúdio ASCII",
  description: "Transforme textos, emojis e imagens em arte ASCII.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body>{children}</body>
    </html>
  );
}
