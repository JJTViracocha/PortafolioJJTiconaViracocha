import { useState } from "react";
import { Download, Printer, Copy as Icon } from "lucide-react";
import { convert, path } from "../shared";
import { focuses, resume, type Focus } from "../cv";
import type { Props } from "../pages/[...route]";
export function Copy({ es, text }: { es: boolean; text?: string }) {
  const [done, set] = useState("");
  return (
    <button
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text || location.href);
          set(es ? "Copiado" : "Copied");
        } catch {
          set(es ? "Copia manualmente" : "Copy manually");
        }
      }}
    >
      <Icon />
      {done ||
        (text ? (es ? "Copiar" : "Copy") : es ? "Copiar enlace" : "Copy link")}
    </button>
  );
}
export function Converter({ es }: { es: boolean }) {
  const [value, set] = useState("42"),
    [base, choose] = useState(10);
  const names = [es ? "Binario" : "Binary", "Decimal", "Hexadecimal"],
    result = convert(value, base);
  return (
    <section className="blockSection">
      <small>
        {es
          ? "Herramienta educativa · Cálculo local"
          : "Educational tool · Local calculation"}
      </small>
      <h2>{es ? "Conversor de bases" : "Number base converter"}</h2>
      <div className="filters">
        <select
          aria-label={es ? "Base de entrada" : "Input base"}
          value={base}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {names.map((n, i) => (
            <option key={n} value={[2, 10, 16][i]}>
              {n}
            </option>
          ))}
        </select>
        <input
          aria-label={es ? "Número" : "Number"}
          value={value}
          maxLength={64}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <output>
        {result
          ? result.map((v, i) => (
              <p key={i}>
                {names[i]} · <code>{v}</code>
              </p>
            ))
          : es
            ? "Revisa los dígitos de la base elegida."
            : "Check the digits for the selected base."}
      </output>
    </section>
  );
}
export function Cv({ l, profile, items }: Props) {
  const [f, set] = useState<Focus>("general");
  const [preview, show] = useState(false);
  const file = path("/documents/cv/" + f + "-" + l + ".pdf");
  return (
    <>
      <div className="actions">
        <select
          aria-label="CV"
          value={f}
          onChange={(e) => set(e.target.value as Focus)}
        >
          {(Object.keys(focuses) as Focus[]).map((k) => (
            <option key={k} value={k}>
              {focuses[k][l]}
            </option>
          ))}
        </select>
        <a className="btn red" href={file} download>
          <Download />
          PDF
        </a>
        <a className="btn" download href={file.replace(".pdf", ".docx")}>
          DOCX
        </a>
        <button className="btn" onClick={() => show(!preview)}>
          {preview ? "Web" : "PDF"}
        </button>
        <button className="btn" onClick={() => window.print()}>
          <Printer />
          {l === "es" ? "Imprimir" : "Print"}
        </button>
      </div>
      <details className="compare">
        <summary>
          {l === "es"
            ? "Comparar los tres perfiles"
            : "Compare all three profiles"}
        </summary>
        {(Object.keys(focuses) as Focus[]).map((k) => (
          <button key={k} aria-pressed={k === f} onClick={() => set(k)}>
            <b>{focuses[k][l]}</b>
            <span>
              {
                resume(l, k, items, profile).find((r) => r.kind === "text")
                  ?.text
              }
            </span>
          </button>
        ))}
      </details>
      {preview && <iframe src={file} title="CV" />}
      <article className={"paper " + (preview ? "hide" : "")}>
        {resume(l, f, items, profile).map(({ kind, text }, n) => (
          <div key={n} className={kind}>
            {text}
          </div>
        ))}
      </article>
    </>
  );
}
export function Article({ text, es }: { text: string; es: boolean }) {
  const [reading, toggle] = useState(false);
  const blocks = text.split(/`{3}/);
  const titles = blocks.flatMap((b, i) =>
    i % 2 ? [] : b.split("\n").filter((s) => s.startsWith("## ")),
  );
  let index = 0;
  return (
    <article className={reading ? "reading" : ""}>
      <div className="actions">
        <button
          className="btn"
          aria-pressed={reading}
          onClick={() => toggle(!reading)}
        >
          {es ? "Modo lectura" : "Reading mode"}
        </button>
        {Math.ceil(text.split(/\s+/).length / 220)} min
      </div>
      {titles.map((s, i) => (
        <a key={i} className="block" href={"#part" + i}>
          {s.slice(3)}
        </a>
      ))}
      {blocks.map((block, i) =>
        i % 2 ? (
          <div key={i}>
            <pre>
              <code>
                {block
                  .slice(block.indexOf("\n") + 1)
                  .split(
                    /(\b(?:const|let|function|return|import|if|for|class|def|SELECT|FROM|WHERE)\b)/g,
                  )
                  .map((s, j) => (j % 2 ? <b key={j}>{s}</b> : s))}
              </code>
            </pre>
            <Copy es={es} text={block.slice(block.indexOf("\n") + 1)} />
          </div>
        ) : (
          <div key={i}>
            {block.split("\n").map((s, j) =>
              s.startsWith("## ") ? (
                <h2 key={j} id={"part" + index++}>
                  {s.slice(3)}
                </h2>
              ) : s.startsWith("<Note>") ? (
                <aside key={j}>{s.slice(6).replace("</Note>", "")}</aside>
              ) : (
                <p key={j}>{s}</p>
              ),
            )}
          </div>
        ),
      )}
    </article>
  );
}
