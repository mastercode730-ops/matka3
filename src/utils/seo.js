// src/utils/seo.js

const DEFAULT_SEO = {
  title: "Satta's Today — Live Results & Monthly Record Chart 2026",
  description:
    "Check Satta's Today live updates, Gali, Desawar, Faridabad, and Ghaziabad schedules, sorted monthly record charts, FAQs, and editorial guides on Matka Today.",
  canonical: "https://matkasatta.today/",
  ogType: "website",
  ogImage: "https://matkasatta.today/favicon.svg",
  twitterCard: "summary",
  keywords: "",
};

const BASE_URL = "https://matkasatta.today";
const SITE_PUBLISHER = "Matka Satta Today";

function setMeta(attr, key, value) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!value) {
    if (el && key === "keywords") el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function setCanonical(href) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function setArticleSchema(post) {
  const id = "blog-article-ldjson";
  let script = document.getElementById(id);
  if (!post) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = id;
    document.head.appendChild(script);
  }
  const canonicalUrl = `${BASE_URL}${post.path}`;
  const imageUrl = `${BASE_URL}${post.image}`;
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seoTitle,
    description: post.metaDescription,
    image: [imageUrl],
    datePublished: post.publishedDateISO,
    dateModified: post.updatedDateISO,
    author: {
      "@type": "Organization",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_PUBLISHER,
      url: `${BASE_URL}/`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    keywords: [post.primaryKeyword, ...post.supportingKeywords].join(", "),
  });
}

export function applyPageSEO({ page, blogPost }) {
  if (typeof document === "undefined") return;

  if (blogPost) {
    const canonicalUrl = `${BASE_URL}${blogPost.path}`;
    const imageUrl = `${BASE_URL}${blogPost.image}`;
    const keywords = [
      blogPost.primaryKeyword,
      ...blogPost.supportingKeywords,
    ].join(", ");

    document.title = blogPost.seoTitle;
    setMeta("name", "description", blogPost.metaDescription);
    setMeta("name", "keywords", keywords);
    setCanonical(canonicalUrl);
    setMeta("property", "og:type", "article");
    setMeta("property", "og:title", blogPost.seoTitle);
    setMeta("property", "og:description", blogPost.metaDescription);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", imageUrl);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", blogPost.seoTitle);
    setMeta("name", "twitter:description", blogPost.metaDescription);
    setMeta("name", "twitter:image", imageUrl);
    setArticleSchema(blogPost);
    return;
  }

  setArticleSchema(null);

  if (page === "blog") {
    const title = "Editorial & Regulatory News Articles — Matka Satta Today";
    const description =
      "Independent informational articles, regulatory updates and consumer awareness reports published by Matka Satta Today.";
    const canonicalUrl = `${BASE_URL}/blog`;
    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "keywords", "");
    setCanonical(canonicalUrl);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", DEFAULT_SEO.ogImage);
    setMeta("name", "twitter:card", "summary");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", DEFAULT_SEO.ogImage);
    return;
  }

  const pageMeta = {
    privacy: {
      title: "Privacy Policy — Matka Satta Today",
      canonical: `${BASE_URL}/privacy`,
    },
    terms: {
      title: "Terms & Conditions — Matka Satta Today",
      canonical: `${BASE_URL}/terms`,
    },
    disclaimer: {
      title: "Disclaimer — Matka Satta Today",
      canonical: `${BASE_URL}/disclaimer`,
    },
  }[page];

  document.title = pageMeta ? pageMeta.title : DEFAULT_SEO.title;
  setMeta("name", "description", DEFAULT_SEO.description);
  setMeta("name", "keywords", DEFAULT_SEO.keywords);
  setCanonical(pageMeta ? pageMeta.canonical : DEFAULT_SEO.canonical);
  setMeta("property", "og:type", DEFAULT_SEO.ogType);
  setMeta("property", "og:title", pageMeta ? pageMeta.title : DEFAULT_SEO.title);
  setMeta("property", "og:description", DEFAULT_SEO.description);
  setMeta(
    "property",
    "og:url",
    pageMeta ? pageMeta.canonical : DEFAULT_SEO.canonical,
  );
  setMeta("property", "og:image", DEFAULT_SEO.ogImage);
  setMeta("name", "twitter:card", DEFAULT_SEO.twitterCard);
  setMeta(
    "name",
    "twitter:title",
    pageMeta ? pageMeta.title : DEFAULT_SEO.title,
  );
  setMeta("name", "twitter:description", DEFAULT_SEO.description);
  setMeta("name", "twitter:image", DEFAULT_SEO.ogImage);
}
