import React, { useState, useEffect, useCallback } from "react";
import {
  WHATSAPP_URL,
  WHATSAPP_NUMBER,
  SITE_NAME,
  SITE_DOMAIN,
} from "./constants";
import { fetchTodayResults, fetchMonthlyChart, fetchAnnouncement } from "./api";
import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsAndConditions from "./components/TermsAndConditions";
import Disclaimer from "./components/Disclaimer";
import {
  BlogHomePreview,
  BlogListPage,
  BlogArticlePage,
} from "./components/BlogSection";
import { findBlogByPath } from "./data/blogs";
import { applyPageSEO } from "./utils/seo";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const REFRESH_MS = 15_000;

const resolveRouteState = () => {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (path === "/privacy" || path === "/privacy-policy") return "privacy";
  if (path === "/terms" || path === "/terms-and-conditions" || path === "/terms-conditions") return "terms";
  if (path === "/disclaimer") return "disclaimer";
  if (path === "/blog" || path === "/blogs" || path === "/articles") return "blog";
  const matchedBlog = findBlogByPath(path);
  if (matchedBlog) return matchedBlog.path;

  const hash = window.location.hash.toLowerCase();
  if (hash === "#privacy") return "privacy";
  if (hash === "#terms") return "terms";
  if (hash === "#disclaimer") return "disclaimer";
  if (hash === "#blog") return "blog";
  return "home";
};

export default function App() {
  const [games, setGames] = useState([]);
  const [todayDate, setTodayDate] = useState("");
  const [yesterdayDate, setYDate] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [chartMonth, setChartMonth] = useState(() =>
    String(new Date().getMonth() + 1).padStart(2, "0"),
  );
  const [chartYear, setChartYear] = useState(() =>
    String(new Date().getFullYear()),
  );
  const [chartData, setChartData] = useState(null);
  const [announcement, setAnnouncement] = useState(null);
  const [activePage, setActivePage] = useState(() => resolveRouteState());

  const activeBlogPost = findBlogByPath(activePage);
  const isBlogView = activePage === "blog" || Boolean(activeBlogPost);

  useEffect(() => {
    applyPageSEO({ page: activePage, blogPost: activeBlogPost });
  }, [activePage, activeBlogPost]);

  useEffect(() => {
    const syncRoute = () => {
      setActivePage(resolveRouteState());
    };
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  const navigateTo = (page, e) => {
    if (e && e.preventDefault) e.preventDefault();
    const matchedBlog = findBlogByPath(page);
    if (matchedBlog) {
      setActivePage(matchedBlog.path);
      try {
        window.history.pushState(null, "", matchedBlog.path);
      } catch (err) {}
    } else if (page === "blog" || page === "/blog") {
      setActivePage("blog");
      try {
        window.history.pushState(null, "", "/blog");
      } catch (err) {}
    } else if (page === "home" || page === "/") {
      setActivePage("home");
      try {
        window.history.pushState(null, "", "/");
      } catch (err) {}
    } else if (page === "privacy" || page === "terms" || page === "disclaimer") {
      setActivePage(page);
      try {
        window.history.pushState(null, "", `/${page}`);
      } catch (err) {}
    } else {
      setActivePage("home");
      try {
        window.history.pushState(null, "", "/");
      } catch (err) {}
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loadResults = useCallback(async () => {
    try {
      setSyncing(true);
      const json = await fetchTodayResults();
      const annJson = await fetchAnnouncement();
      if (annJson && annJson.success) setAnnouncement(annJson);
      if (json && json.success && Array.isArray(json.data)) {
        setGames(json.data);
        if (json.today_date) setTodayDate(json.today_date);
        if (json.yesterday_date) setYDate(json.yesterday_date);
      }
    } catch (e) {
      console.warn("[Matka3] API failed:", e.message);
    } finally {
      setTimeout(() => setSyncing(false), 800);
    }
  }, []);

  useEffect(() => {
    loadResults();
    const id = setInterval(loadResults, REFRESH_MS);
    return () => clearInterval(id);
  }, [loadResults]);

  const loadChart = useCallback(async (month, year) => {
    try {
      const json = await fetchMonthlyChart(month, year);
      if (json && json.success && json.rows) {
        const sortedRows = [...json.rows].sort((a, b) => Number(a.day) - Number(b.day));
        setChartData({ ...json, rows: sortedRows });
      }
    } catch (e) {
      console.warn("[Matka3] Chart API failed:", e.message);
    }
  }, []);

  useEffect(() => {
    loadChart(chartMonth, chartYear);
  }, [loadChart, chartMonth, chartYear]);

  const filtered = searchQ
    ? games.filter(
        (g) =>
          g.name.toLowerCase().includes(searchQ.toLowerCase()) ||
          g.code.toLowerCase().includes(searchQ.toLowerCase()),
      )
    : games;

  const topHero = games.find((g) => g.is_highlight && g.is_main) || games[0];

  const goToMonth = (month, year) => {
    setChartMonth(month);
    setChartYear(year);
  };

  const mIdx = parseInt(chartMonth, 10) - 1;
  const prevMIdx = mIdx === 0 ? 11 : mIdx - 1;
  const prevYear = mIdx === 0 ? parseInt(chartYear) - 1 : parseInt(chartYear);
  const nextMIdx = mIdx === 11 ? 0 : mIdx + 1;
  const nextYear = mIdx === 11 ? parseInt(chartYear) + 1 : parseInt(chartYear);
  const todayDay = todayDate ? todayDate.split("-")[2] : "";

  const fmtFullDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const SpinnerIcon = () => (
    <span className="wait-spinner" title="लाइव रिजल्ट का इंतज़ार">
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="9.5" />
        <line className="clock-hand" x1="12" y1="12" x2="12" y2="6.5" />
      </svg>
    </span>
  );

  return (
    <div id="wrapper">
      {/* ── BREAKING RESULT FLASH BAR ── */}
      {!isBlogView && topHero && (
        <div className="lrs">
          <span className="lrs-tag">
            <i className="lrs-dot" />
            अभी आया रिजल्ट
          </span>
          <span className="lrs-game">{topHero.name}</span>
          <span className="lrs-time">({topHero.draw_time})</span>
          <span className="lrs-arrow">&#10148;</span>
          <span className="lrs-num">
            {!topHero.today_number ||
            topHero.today_number === "XX" ||
            topHero.today_number === "--"
              ? "??"
              : topHero.today_number}
          </span>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wa-today"
            style={{ padding: "3px 12px", fontSize: "11px", marginLeft: 8 }}
          >
            💬 WhatsApp
          </a>
        </div>
      )}

      {/* ── HEADER ── */}
      <header className="header-today">
        {activePage === "home" ? (
          <h1
            style={{ cursor: "pointer" }}
            onClick={(e) => navigateTo("home", e)}
          >
            {SITE_NAME}
          </h1>
        ) : (
          <div
            className="site-brand-title"
            style={{ cursor: "pointer" }}
            onClick={(e) => navigateTo("home", e)}
          >
            {SITE_NAME}
          </div>
        )}
        <div className="sub">
          {fmtFullDate(todayDate || new Date())} &bull; {SITE_DOMAIN}
        </div>
        {!isBlogView && (
          <div
            style={{
              marginTop: 10,
              display: "flex",
              gap: "10px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa-today"
            >
              💬 खाईवाल WhatsApp सपोर्ट
            </a>
            <a
              href="https://www.Gabbar247.vip"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa-today"
              style={{ background: "#d8043c", border: "1px solid #ff4c4c" }}
            >
              👤 Login / Register
            </a>
          </div>
        )}

        {/* ── MAIN NAV BAR ── */}
        <nav
          aria-label="Main Navigation"
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "8px",
            marginTop: 14,
          }}
        >
          <a
            href="/"
            className={`today-btn ${activePage === "home" ? "active" : ""}`}
            onClick={(e) => navigateTo("home", e)}
            style={{ textDecoration: "none" }}
          >
            🏠 होम (Home)
          </a>
          <a
            href="/#live-results"
            className="today-btn"
            style={{ textDecoration: "none" }}
            onClick={(e) => {
              e.preventDefault();
              if (activePage !== "home") {
                navigateTo("home", e);
                setTimeout(() => {
                  document.getElementById("live-results")?.scrollIntoView({ behavior: "smooth" });
                }, 120);
              } else {
                window.history.replaceState(null, "", "/#live-results");
                document.getElementById("live-results")?.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            📊 रिजल्ट (Results)
          </a>
          <a
            href="/#monthly-chart"
            className="today-btn"
            style={{ textDecoration: "none" }}
            onClick={(e) => {
              e.preventDefault();
              if (activePage !== "home") {
                navigateTo("home", e);
                setTimeout(() => {
                  document.getElementById("monthly-chart")?.scrollIntoView({ behavior: "smooth" });
                }, 120);
              } else {
                window.history.replaceState(null, "", "/#monthly-chart");
                document.getElementById("monthly-chart")?.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            📅 मासिक चार्ट (Monthly Chart)
          </a>
          <a
            href="/blog"
            className={`today-btn ${isBlogView ? "active" : ""}`}
            onClick={(e) => navigateTo("blog", e)}
            style={{ textDecoration: "none" }}
          >
            📰 Editorial / Blog
          </a>
          <a
            href="/privacy"
            className={`today-btn ${activePage === "privacy" ? "active" : ""}`}
            onClick={(e) => navigateTo("privacy", e)}
            style={{ textDecoration: "none" }}
          >
            🔒 Privacy Policy
          </a>
          <a
            href="/terms"
            className={`today-btn ${activePage === "terms" ? "active" : ""}`}
            onClick={(e) => navigateTo("terms", e)}
            style={{ textDecoration: "none" }}
          >
            📜 Terms &amp; Conditions
          </a>
          <a
            href="/disclaimer"
            className={`today-btn ${activePage === "disclaimer" ? "active" : ""}`}
            onClick={(e) => navigateTo("disclaimer", e)}
            style={{ textDecoration: "none" }}
          >
            ⚠️ Disclaimer
          </a>
        </nav>
      </header>

      {/* ── LIVE ANNOUNCEMENT / ADVERTISEMENT BANNER ── */}
      {!isBlogView && announcement && announcement.active && announcement.text && (() => {
        const cleanNotice = announcement.text.replace(/downlaod/gi, "download");
        const hasUrl = /https?:\/\/[^\s]+/.test(cleanNotice);
        return (
          <div className="adv-banner" role="alert">
            <div className="adv-banner-inner">
              <span className="adv-badge">📢 SPECIAL NOTICE</span>
              {hasUrl ? (
                <span
                  className="adv-text"
                  dangerouslySetInnerHTML={{
                    __html: cleanNotice.replace(
                      /(https?:\/\/[^\s]+)/g,
                      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>',
                    ),
                  }}
                />
              ) : (
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adv-text"
                  style={{ color: "inherit", textDecoration: "underline", fontWeight: 700 }}
                >
                  {cleanNotice} →
                </a>
              )}
            </div>
          </div>
        );
      })()}

      {/* ── CONDITIONAL VIEW: BLOG & LEGAL PAGES ── */}
      {activeBlogPost && (
        <BlogArticlePage post={activeBlogPost} onNavigate={navigateTo} />
      )}
      {activePage === "blog" && <BlogListPage onNavigate={navigateTo} />}
      {activePage === "privacy" && (
        <PrivacyPolicy onBack={() => navigateTo("home")} />
      )}
      {activePage === "terms" && (
        <TermsAndConditions onBack={() => navigateTo("home")} />
      )}
      {activePage === "disclaimer" && (
        <Disclaimer onBack={() => navigateTo("home")} />
      )}

      {/* ── MAIN DASHBOARD (WHEN activePage is home) ── */}
      {activePage === "home" && (
        <div className="wrap">
          {/* ── WHATSAPP BANNER ── */}
        <div className="wa-today-banner">
          <div>
            <div className="wa-today-title">
              👑 सीधा खाईवाल दरबार &bull; FAST SATTA RESULTS
            </div>
            <div className="wa-today-sub">
              सिंगल जोड़ी और हरूफ प्राप्त करने के लिए WhatsApp करें:{" "}
              {WHATSAPP_NUMBER}
            </div>
          </div>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wa-today"
          >
            📲 WhatsApp चैट
          </a>
        </div>

        {/* ── HERO LIVE CARD ── */}
        {topHero && (
          <div className="hero-card-today">
            <span className="hero-chip-today">
              &#9210; सुपरफास्ट लाइव रिजल्ट (LIVE DRAW)
            </span>
            <div style={{ fontSize: "28px", fontWeight: 900, color: "#fff" }}>
              {topHero.name}
            </div>
            <div className="hero-number-today">
              {!topHero.today_number ||
              topHero.today_number === "XX" ||
              topHero.today_number === "--" ? (
                <SpinnerIcon />
              ) : (
                topHero.today_number
              )}
            </div>
            <div style={{ color: "var(--dim)", fontSize: "14px" }}>
              समय: <b style={{ color: "#fff" }}>{topHero.draw_time}</b>{" "}
              &nbsp;|&nbsp; कल का नंबर:{" "}
              <b style={{ color: "var(--gold)" }}>
                {topHero.yesterday_number || "—"}
              </b>
            </div>
          </div>
        )}

        {/* ── SEARCH BAR ── */}
        <div style={{ margin: "20px 0 10px" }}>
          <input
            type="text"
            style={{
              width: "100%",
              padding: "12px 18px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: "12px",
              fontSize: "15px",
              background: "var(--navy-3)",
              color: "#fff",
              outline: "none",
            }}
            placeholder="🔍 गेम सर्च करें (Gali, Desawar, Faridabad, Ghaziabad...)"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
        </div>

        {/* ── RESULTS GRID ── */}
        <h2
          id="live-results"
          style={{
            margin: "28px 0 12px",
            fontSize: "20px",
            fontWeight: 800,
            color: "var(--blue-lt)",
          }}
        >
          ⚡ सभी सट्टा बाज़ार परिणाम (ALL LIVE RESULTS)
        </h2>

        <div className="results-grid-today">
          {filtered.map((g) => {
            const isPending =
              !g.today_number ||
              g.today_number === "XX" ||
              g.today_number === "--";

            return (
              <div key={g.code} className="card-today">
                <div>
                  <div
                    style={{ fontSize: "17px", fontWeight: 800, color: "#fff" }}
                  >
                    {g.name}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "12px",
                      color: "var(--dim)",
                      marginTop: 4,
                    }}
                  >
                    ⏰ {g.draw_time} &nbsp;|&nbsp; कल:{" "}
                    {g.yesterday_number || "—"}
                  </div>
                </div>
                <div
                  className={`card-today-badge ${isPending ? "pending" : ""}`}
                >
                  {isPending ? <SpinnerIcon /> : g.today_number}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── MONTHLY ARCHIVE TABLE ── */}
        <h2
          id="monthly-chart"
          style={{
            margin: "40px 0 12px",
            fontSize: "20px",
            fontWeight: 800,
            color: "var(--blue-lt)",
          }}
        >
          📊 मासिक रिकॉर्ड चार्ट &mdash;{" "}
          {chartData
            ? `${MONTH_NAMES[parseInt(chartData.month, 10) - 1]?.toUpperCase()} ${chartData.year}`
            : "ARCHIVE"}
        </h2>

        <div className="archive-card-today">
          <table className="table-today" aria-label="Monthly Archive Chart">
            <thead>
              <tr>
                <th style={{ width: 60 }}>तारीख</th>
                <th>DESAWAR</th>
                <th>FARIDABAD</th>
                <th>GAZIYABAD</th>
                <th>GALI</th>
              </tr>
            </thead>
            <tbody>
              {chartData?.rows?.map((r) => {
                const isToday = r.day === todayDay;
                const hasNum = (val) => val && val !== "XX" && val !== "--";
                return (
                  <tr key={r.day} className={isToday ? "today-row" : ""}>
                    <td>
                      <b>{r.day}</b>
                    </td>
                    <td className={hasNum(r.DS) ? "has-num" : ""}>
                      {r.DS === "XX" && isToday ? <SpinnerIcon /> : r.DS || "—"}
                    </td>
                    <td className={hasNum(r.FB) ? "has-num" : ""}>
                      {r.FB === "XX" && isToday ? <SpinnerIcon /> : r.FB || "—"}
                    </td>
                    <td className={hasNum(r.GB) ? "has-num" : ""}>
                      {r.GB === "XX" && isToday ? <SpinnerIcon /> : r.GB || "—"}
                    </td>
                    <td className={hasNum(r.GL) ? "has-num" : ""}>
                      {r.GL === "XX" && isToday ? <SpinnerIcon /> : r.GL || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="today-nav-btns">
            <button
              className="today-btn"
              onClick={() =>
                goToMonth(
                  String(prevMIdx + 1).padStart(2, "0"),
                  String(prevYear),
                )
              }
            >
              ← {MONTH_NAMES[prevMIdx]?.substring(0, 3)} {prevYear}
            </button>
            <button
              className="today-btn"
              onClick={() =>
                goToMonth(
                  String(nextMIdx + 1).padStart(2, "0"),
                  String(nextYear),
                )
              }
            >
              {MONTH_NAMES[nextMIdx]?.substring(0, 3)} {nextYear} →
            </button>
            </div>
          </div>

          {/* ── LATEST EDITORIAL / BLOG ARTICLES ── */}
          <BlogHomePreview onNavigate={navigateTo} />

          {/* ── INFORMATIONAL GUIDE & FREQUENTLY ASKED QUESTIONS ── */}
          <section
            id="faq"
            aria-labelledby="today-faq-heading"
            style={{
              marginTop: "36px",
              padding: "24px 20px",
              borderRadius: "16px",
              background: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
          >
            <h2
              id="today-faq-heading"
              style={{
                fontSize: "20px",
                fontWeight: 800,
                color: "var(--blue-lt)",
                margin: "0 0 14px",
              }}
            >
              ❓ Frequently Asked Questions — Satta&apos;s Today &amp; Monthly Record Charts
            </h2>
            <p style={{ fontSize: "14px", lineHeight: 1.7, color: "rgba(255,255,255,0.82)", marginBottom: "18px" }}>
              Matka Satta Today provides chronological daily schedules, monthly record charts for Desawar, Gali, Faridabad, and Ghaziabad, and verified consumer-awareness articles for informational reference.
            </p>
            <div style={{ display: "grid", gap: "12px" }}>
              <article style={{ padding: "14px 16px", borderRadius: "12px", background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#fff", margin: "0 0 6px" }}>
                  How are the monthly record charts organized on Matka Satta Today?
                </h3>
                <p style={{ fontSize: "13.5px", lineHeight: 1.65, color: "rgba(255,255,255,0.78)", margin: 0 }}>
                  Every monthly chart is sorted in chronological order from day 01 to the end of the selected month. Use the previous/next month buttons or dropdown selectors to view historical logs from 2022 through 2026.
                </p>
              </article>
              <article style={{ padding: "14px 16px", borderRadius: "12px", background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#fff", margin: "0 0 6px" }}>
                  How often do live daily schedules refresh?
                </h3>
                <p style={{ fontSize: "13.5px", lineHeight: 1.65, color: "rgba(255,255,255,0.78)", margin: 0 }}>
                  The live dashboard automatically checks for fresh entries every 15 seconds and highlights today&apos;s row inside the monthly table for quick comparison.
                </p>
              </article>
              <article style={{ padding: "14px 16px", borderRadius: "12px", background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#fff", margin: "0 0 6px" }}>
                  Does Matka Satta Today operate wagering or offer predictions?
                </h3>
                <p style={{ fontSize: "13.5px", lineHeight: 1.65, color: "rgba(255,255,255,0.78)", margin: 0 }}>
                  No. All schedules, historical charts, and editorial blog reports are strictly for informational and public-awareness reference for visitors aged 18 and above.
                </p>
              </article>
            </div>
          </section>
        </div>
      )}

      {/* ── FOOTER (DISPLAYED ON ALL PAGES) ── */}
      <div className="wrap">
        <footer className="footer-today">
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "12px",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <a
              href="/blog"
              onClick={(e) => navigateTo("blog", e)}
              style={{
                color: isBlogView ? "var(--gold)" : "var(--blue-lt)",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "underline",
              }}
            >
              Editorial / Blog
            </a>
            <span style={{ color: "rgba(255,255,255,0.3)" }}>•</span>
            <a
              href="/privacy"
              onClick={(e) => navigateTo("privacy", e)}
              style={{
                color: activePage === "privacy" ? "var(--gold)" : "var(--blue-lt)",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "underline",
              }}
            >
              Privacy Policy
            </a>
            <span style={{ color: "rgba(255,255,255,0.3)" }}>•</span>
            <a
              href="/terms"
              onClick={(e) => navigateTo("terms", e)}
              style={{
                color: activePage === "terms" ? "var(--gold)" : "var(--blue-lt)",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "underline",
              }}
            >
              Terms &amp; Conditions
            </a>
            <span style={{ color: "rgba(255,255,255,0.3)" }}>•</span>
            <a
              href="/disclaimer"
              onClick={(e) => navigateTo("disclaimer", e)}
              style={{
                color: activePage === "disclaimer" ? "var(--gold)" : "var(--blue-lt)",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "underline",
              }}
            >
              Disclaimer
            </a>
            <span style={{ color: "rgba(255,255,255,0.3)" }}>•</span>
            <a
              href="/sitemap.xml"
              style={{
                color: "var(--blue-lt)",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "underline",
              }}
            >
              Sitemap
            </a>
          </div>

          <p style={{ color: "var(--dim)", marginBottom: 12 }}>
            {SITE_NAME} &bull; {SITE_DOMAIN} &bull; ALL RIGHTS RESERVED 2026
          </p>
          {!isBlogView && (
            <div style={{ marginBottom: 16 }}>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa-today"
              >
                💬 24x7 WhatsApp हेल्पलाइन: {WHATSAPP_NUMBER}
              </a>
            </div>
          )}
          <div>
            <select
              value={chartMonth}
              onChange={(e) => setChartMonth(e.target.value)}
              aria-label="Select month"
            >
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={String(i + 1).padStart(2, "0")}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={chartYear}
              onChange={(e) => setChartYear(e.target.value)}
              aria-label="Select year"
            >
              {[2026, 2025, 2024, 2023, 2022].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </footer>
      </div>

      {/* FLOATING WHATSAPP BUTTON */}
      {!isBlogView && (
        <div className="floating-wa">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="today-fab-wa"
          >
            💬 WhatsApp
          </a>
        </div>
      )}

      {/* FAB */}
      {!isBlogView && (
        <div className="floating-bar">
          <button className="today-fab" onClick={() => window.location.reload()}>
            ⚡ रिफ्रेश
          </button>
        </div>
      )}
    </div>
  );
}
