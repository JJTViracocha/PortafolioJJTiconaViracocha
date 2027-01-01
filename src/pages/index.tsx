import Head from "next/head";
import { path } from "../shared";
export default function Root() {
  return (
    <>
      <Head>
        <title>Julian Viracocha</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="wrap section">
        <h1>
          Julian Viracocha<span>.</span>
        </h1>
        <a href={path("/es/")}>Español</a> · <a href={path("/en/")}>English</a>
      </main>
      <script
        dangerouslySetInnerHTML={{
          __html: `let l='es';try{if(localStorage.lang==='en')l='en'}catch{}location.replace('${path("/")}' +l+'/')`,
        }}
      />
    </>
  );
}
