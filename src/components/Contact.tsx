import { useState } from "react";
import { ArrowUpRight, Download, Share2, Copy } from "lucide-react";
import type { Props } from "../pages/[...route]";
import { path } from "../shared";
export default function Contact({ l, profile: p }: Props) {
  const t = (a: string, b: string) => (l === "es" ? a : b);
  const [message, set] = useState("");
  const url = "https://jjtviracocha.github.io/PortafolioJJTiconaViracocha/";
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s);
      set(t("Copiado", "Copied"));
    } catch {
      set(s);
    }
  }
  const group = (title: string, keys: string[]) =>
    keys.some((k) => p.social[k]) && (
      <section>
        <h2>{title}</h2>
        {keys
          .filter((k) => p.social[k])
          .map((k) => (
            <div key={k} className="channel">
              <a href={p.social[k]}>
                {k === "Email" || k === "Tel" ? p.social[k].split(":")[1] : k}
                <ArrowUpRight size={19} />
              </a>
              {k === "Email" && (
                <button
                  aria-label={t("Copiar correo", "Copy email")}
                  onClick={() => copy(p.social[k].slice(7))}
                >
                  <Copy size={20} />
                </button>
              )}
            </div>
          ))}
      </section>
    );
  return (
    <div className="contactGrid">
      <div>
        {group(t("Profesional", "Professional"), [
          "Email",
          "LinkedIn",
          "GitHub",
        ])}
        {group(t("Contacto directo", "Direct contact"), ["WhatsApp", "Tel"])}
        {group(
          t("Redes personales", "Personal channels"),
          Object.keys(p.social).filter(
            (k) =>
              !["Email", "LinkedIn", "GitHub", "WhatsApp", "Tel"].includes(k),
          ),
        )}
      </div>
      <aside>
        <small>JJTV / LA PAZ</small>
        <img
          width="214"
          height="214"
          src={path("/branding/profile-qr.png")}
          alt={t("QR del portafolio", "Portfolio QR code")}
        />
        <h2>{p.short}</h2>
        <div className="actions">
          <a className="btn red" download href={path("/documents/julian.vcf")}>
            <Download />
            vCard
          </a>
          <button
            className="btn"
            onClick={async () => {
              if (navigator.share)
                try {
                  await navigator.share({ title: p.short, url });
                  return;
                } catch {
                  return;
                }
              await copy(url);
            }}
          >
            <Share2 />
            {t("Compartir", "Share")}
          </button>
        </div>
        <output aria-live="polite">{message}</output>
      </aside>
    </div>
  );
}
