import type { GetStaticProps, GetStaticPaths } from "next";
import Head from "next/head";
import { langs, path, site, type Lang, type Item } from "../model";
import { pages, routes, url, type Page } from "../routes";
import { items, profile, posts, years } from "../data";
import Portfolio from "../components/Portfolio";
export type Props = {
  l: Lang;
  page: Page;
  id: string;
  years: number | null;
  items: Item[];
  profile: typeof profile;
  post: string;
};
export const getStaticPaths: GetStaticPaths = () => ({
  paths: langs.flatMap((l) =>
    routes(items).map(({ page, id }) => ({
      params: { route: url(l, page, id).split("/").filter(Boolean) },
    })),
  ),
  fallback: false,
});
export const getStaticProps: GetStaticProps<Props> = ({ params }) => {
  const route = params!.route as string[],
    l = route[0] as Lang;
  const match = routes(items).find(
    (r) => url(l, r.page, r.id) === "/" + route.join("/") + "/",
  );
  if (!match) return { notFound: true };
  return {
    props: {
      l,
      ...match,
      items,
      profile,
      years,
      post: posts[match.id]?.[l] || "",
    },
  };
};
export default function View(props: Props) {
  const { l, page, id, items, profile } = props;
  const item = items.find((i) => i.id === id);
  const title =
    (item?.title[l] || pages[page][l === "es" ? 0 : 1]) +
    " · " +
    profile.short +
    (page === "home" ? " | " + profile.role[l] : "");
  const description =
    item?.body[l] ||
    (page === "home" ? profile.name : pages[page][l === "es" ? 0 : 1]) +
      " · " +
      profile.location +
      ". " +
      (items.find((i) => i.section === page)?.body[l] || profile.intro[l]);
  const canonical = site + url(l, page, id);
  const person = {
    "@type": "Person",
    name: profile.name,
    alternateName: profile.short,
    url: site + url(l, "home"),
    sameAs: Object.values(profile.social).filter((x) => x.startsWith("https:")),
  };
  const schema = {
    "@context": "https://schema.org",
    ...(item
      ? {
          "@type": page === "blog" ? "BlogPosting" : "CreativeWork",
          name: item.title[l],
          author: person,
          url: canonical,
          description,
        }
      : person),
  };
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="icon" href={path("/branding/favicon.svg")} />
        <link rel="canonical" href={canonical} />
        {langs.map((lang) => (
          <link
            key={lang}
            rel="alternate"
            hrefLang={lang}
            href={site + url(lang, page, id)}
          />
        ))}
        <link
          rel="alternate"
          type="application/rss+xml"
          href={path("/" + l + "/feed.xml")}
        />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={site + "/branding/og.png"} />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      <Portfolio key={canonical} {...props} />
    </>
  );
}
