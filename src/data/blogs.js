// src/data/blogs.js
// Editorial articles for matkasatta.today (Matka Satta Today)

export const BLOG_POSTS = [
  {
    slug: "india-online-gaming-law-201-complaints-meity-september-2026",
    path: "/india-online-gaming-law-201-complaints-meity-september-2026/",
    title:
      "India's Online Gaming Law: 201 Complaints Were Reported by September, Says MeitY Reply",
    seoTitle:
      "India's Online Gaming Law: 201 Complaints Were Reported by September, Says MeitY Reply",
    metaDescription:
      "A September report said MeitY informed the CIC that 201 online-gaming complaints had been received by 1 September 2026. Here's the context.",
    primaryKeyword: "online gaming complaints India 2026",
    supportingKeywords: [
      "MeitY online gaming complaints",
      "Online Gaming Authority India",
      "gaming law 2026",
      "September 2026",
    ],
    searchIntent: "Informational / consumer awareness",
    category: "Editorial Article",
    author: "Matka Satta Today Editorial Desk",
    publishedDate: "26 November 2026",
    publishedDateISO: "2026-11-26",
    updatedDate: "26 November 2026",
    updatedDateISO: "2026-11-26",
    readTime: "Quick read",
    image: "/images/matkasatta-today-26-nov-2026.webp",
    imageAlt: "Journalist reading a current-affairs report at a newsroom desk",
    imageCaption:
      "A reported government response puts online gaming complaints in focus.",
    excerpt:
      "A September report said MeitY informed the CIC that 201 online-gaming complaints had been received by 1 September 2026. Here's the context.",
    sections: [
      {
        heading: "What the September report said",
        paragraphs: [
          "A report published by The New Indian Express on 18 September 2026 said MeitY informed the Central Information Commission that 201 complaints related to online gaming had been received as of 1 September.",
          "The report said the information was provided in response to an RTI application seeking details about permitted online games, complaints and action against fake online games.",
        ],
      },
      {
        heading: "Why the figure needs context",
        paragraphs: [
          "The figure is a reported complaint count, not a finding that every complaint was proven or that every named service had violated the law. Complaints, investigations and final regulatory decisions are different stages.",
          "The report said no online game had been granted registration under the new framework at the time of the ministry's response. That statement describes the position reported in September, not necessarily the position today.",
        ],
      },
      {
        heading: "The wider legal framework",
        paragraphs: [
          "The Promotion and Regulation of Online Gaming Act, 2025 and the 2026 Rules came into force on 1 May 2026. They establish a framework for classifying online games, regulating permitted categories and prohibiting online money games and their promotion.",
          "The Online Gaming Authority of India is part of the new regulatory structure. Further official notices and determinations should be checked before making claims about an individual service.",
        ],
      },
      {
        heading: "The takeaway",
        paragraphs: [
          "Numbers from government responses are useful, but they must be reported with their date and context. A complaint is not the same as a final finding, and a September update should not be described as a live November total.",
        ],
      },
    ],
    sources: [
      {
        label: "The New Indian Express – 18 September 2026",
        url: "https://www.newindianexpress.com/india/2026/Sep/18/new-gaming-law-no-game-registered-yet-201-complaints-received-meity-tells-cic",
      },
      {
        label: "MeitY / PIB – Online Gaming Rules, 2026",
        url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2254606&lang=1&reg=3",
      },
    ],
    editorialNote:
      "Prepared from the cited sources available on 26 November 2026. This article is independent informational journalism and a general legal summary, not legal advice.",
  },
];

export function findBlogByPath(pathname) {
  const clean = (pathname || "").toLowerCase().replace(/^\/+|\/+$/g, "");
  const normalized = clean.startsWith("blog/") ? clean.slice(5) : clean;
  return BLOG_POSTS.find((post) => post.slug.toLowerCase() === normalized) || null;
}
