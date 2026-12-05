import React from "react";
import { BLOG_POSTS } from "../data/blogs";
import { SITE_DOMAIN } from "../constants";

function handleLinkClick(e, target, onNavigate) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  if (onNavigate) onNavigate(target, e);
}

export function BlogHomePreview({ onNavigate }) {
  if (!BLOG_POSTS.length) return null;

  return (
    <section className="blog-home-section" aria-labelledby="editorial-heading">
      <div className="blog-section-head">
        <div>
          <span className="blog-kicker">EDITORIAL &amp; CONSUMER AWARENESS</span>
          <h2 id="editorial-heading" className="blog-section-title">
            Latest Editorial Articles
          </h2>
        </div>
        <a
          href="/blog"
          onClick={(e) => handleLinkClick(e, "blog", onNavigate)}
          className="today-btn blog-view-all"
        >
          View All Articles →
        </a>
      </div>

      <div className="blog-cards-grid">
        {BLOG_POSTS.map((post) => (
          <article key={post.slug} className="blog-preview-card">
            <a
              href={post.path}
              onClick={(e) => handleLinkClick(e, post.path, onNavigate)}
              className="blog-card-thumb-link"
            >
              <img
                src={post.image}
                alt={post.imageAlt}
                width={post.imageWidth || 510}
                height={post.imageHeight || 510}
                className="blog-card-thumb"
                loading="lazy"
                decoding="async"
              />
            </a>
            <div className="blog-card-body">
              <div className="blog-card-meta">
                <span className="blog-pill">{post.category}</span>
                <time dateTime={post.publishedDateISO}>
                  {post.publishedDate}
                </time>
                <span>&bull;</span>
                <span>{post.readTime}</span>
              </div>
              <h3 className="blog-card-title">
                <a
                  href={post.path}
                  onClick={(e) => handleLinkClick(e, post.path, onNavigate)}
                >
                  {post.title}
                </a>
              </h3>
              <p className="blog-card-excerpt">{post.excerpt}</p>
              <a
                href={post.path}
                onClick={(e) => handleLinkClick(e, post.path, onNavigate)}
                className="blog-read-more"
              >
                Read Full Article →
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BlogListPage({ onNavigate }) {
  return (
    <main className="wrap blog-page-wrap">
      <div className="blog-top-bar">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, "home", onNavigate)}
          className="legal-back-btn"
        >
          ← Back to Home
        </a>
      </div>

      <div className="blog-list-header">
        <span className="blog-kicker">
          {SITE_DOMAIN.toUpperCase()} &bull; EDITORIAL DESK
        </span>
        <h1 className="blog-page-h1">Editorial &amp; Awareness Articles</h1>
        <p className="blog-page-lead">
          Independent informational articles and consumer-awareness reports
          prepared from cited public sources.
        </p>
      </div>

      <div className="blog-cards-grid">
        {BLOG_POSTS.map((post) => (
          <article key={post.slug} className="blog-preview-card">
            <a
              href={post.path}
              onClick={(e) => handleLinkClick(e, post.path, onNavigate)}
              className="blog-card-thumb-link"
            >
              <img
                src={post.image}
                alt={post.imageAlt}
                width={post.imageWidth || 510}
                height={post.imageHeight || 510}
                className="blog-card-thumb"
                loading="lazy"
                decoding="async"
              />
            </a>
            <div className="blog-card-body">
              <div className="blog-card-meta">
                <span className="blog-pill">{post.category}</span>
                <time dateTime={post.publishedDateISO}>
                  {post.publishedDate}
                </time>
                <span>&bull;</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="blog-card-title">
                <a
                  href={post.path}
                  onClick={(e) => handleLinkClick(e, post.path, onNavigate)}
                >
                  {post.title}
                </a>
              </h2>
              <p className="blog-card-excerpt">{post.excerpt}</p>
              <a
                href={post.path}
                onClick={(e) => handleLinkClick(e, post.path, onNavigate)}
                className="blog-read-more"
              >
                Read Full Article →
              </a>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function BlogArticlePage({ post, onNavigate }) {
  if (!post) return null;

  return (
    <main className="wrap blog-page-wrap">
      <nav className="blog-top-bar" aria-label="Breadcrumb">
        <a
          href="/blog"
          onClick={(e) => handleLinkClick(e, "blog", onNavigate)}
          className="legal-back-btn"
        >
          ← All Articles
        </a>
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, "home", onNavigate)}
          className="blog-home-link"
        >
          Home
        </a>
      </nav>

      <article className="blog-article-card">
        <header className="blog-article-header">
          <div className="blog-article-kicker">
            {SITE_DOMAIN.toUpperCase()} | {post.category.toUpperCase()}
          </div>
          <h1 className="blog-article-h1">{post.title}</h1>
          <div className="blog-byline-row">
            <span>
              By <strong>{post.author}</strong>
            </span>
            <span className="blog-meta-sep">&bull;</span>
            <span>
              Published:{" "}
              <time dateTime={post.publishedDateISO}>{post.publishedDate}</time>
            </span>
            <span className="blog-meta-sep">&bull;</span>
            <span>
              Updated:{" "}
              <time dateTime={post.updatedDateISO}>{post.updatedDate}</time>
            </span>
            <span className="blog-meta-sep">&bull;</span>
            <span>{post.readTime}</span>
          </div>
        </header>

        <figure className="blog-figure">
          <img
            src={post.image}
            alt={post.imageAlt}
            width={post.imageWidth || 510}
            height={post.imageHeight || 510}
            className="blog-featured-img"
            loading="eager"
            decoding="async"
          />
          <figcaption className="blog-figcaption">
            {post.imageCaption}
          </figcaption>
        </figure>

        <div className="blog-article-body">
          {post.sections.map((section) => (
            <section key={section.heading} className="blog-section-block">
              <h2>{section.heading}</h2>
              {section.paragraphs &&
                section.paragraphs.map((text, idx) => <p key={idx}>{text}</p>)}
              {section.orderedList && (
                <ol className="blog-ordered-list">
                  {section.orderedList.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              )}
              {section.unorderedList && (
                <ul className="blog-ordered-list">
                  {section.unorderedList.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {post.sources && post.sources.length > 0 && (
            <section className="blog-sources-box" aria-labelledby="sources-h2">
              <h2 id="sources-h2">Sources</h2>
              <ul className="blog-sources-list">
                {post.sources.map((src) => (
                  <li key={src.url}>
                    <strong>{src.label}:</strong>{" "}
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {src.url}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {post.editorialNote && (
            <aside className="blog-editorial-note">
              <strong>Editorial Note:</strong> {post.editorialNote}
            </aside>
          )}
        </div>

        <footer className="blog-article-footer">
          <a
            href="/blog"
            onClick={(e) => handleLinkClick(e, "blog", onNavigate)}
            className="today-btn"
          >
            ← Back to Editorial Articles
          </a>
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, "home", onNavigate)}
            className="blog-home-link"
          >
            Return to Home
          </a>
        </footer>
      </article>
    </main>
  );
}
