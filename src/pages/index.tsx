import Head from "next/head";
import { path } from "../shared";
import { profile } from "../data";
export function getStaticProps() {
  return { props: { google: profile.google || "" } };
}
export default function Root({ google }: { google: string }) {
  return (
    <>
      <Head>
        {google && <meta name="google-site-verification" content={google} />}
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
