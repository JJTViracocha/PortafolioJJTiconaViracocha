import { path } from "../shared";
export default function Missing() {
  return (
    <main className="wrap section">
      <h1>
        404<span>.</span>
      </h1>
      <p>Página no encontrada / Page not found</p>
      <a className="btn" href={path("/es/")}>
        Inicio
      </a>{" "}
      <a className="btn" href={path("/en/")}>
        Home
      </a>
    </main>
  );
}
