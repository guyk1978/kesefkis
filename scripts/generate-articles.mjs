import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { articles } from "./articles-data.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const site = "https://kesefkis.co.il";
const outDir = path.join(dist, "מאמרים");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function layout({ title, description, canonical, content, image }) {
  const imageUrl = image ? `${site}${image}` : "";
  return `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:locale" content="he_IL">
<meta property="og:type" content="${image ? "article" : "website"}">
<meta property="og:site_name" content="כסף כיס">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${escapeHtml(canonical)}">
${imageUrl ? `<meta property="og:image" content="${escapeHtml(imageUrl)}">\n<meta property="og:image:width" content="1536">\n<meta property="og:image:height" content="864">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="${escapeHtml(imageUrl)}">` : `<meta name="twitter:card" content="summary">`}
<meta name="theme-color" content="#f6f8fb">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/articles.css">
</head>
<body>
<header class="site-header">
  <a class="brand" href="/" aria-label="כסף כיס - לעמוד הבית">כסף כיס</a>
  <nav aria-label="ניווט">
    <a href="/">לוח המודעות</a>
    <a href="/מאמרים/">מאמרים ומדריכים</a>
  </nav>
</header>
${content}
<footer class="site-footer">
  <a href="/">כסף כיס</a>
  <span>לוח מודעות מקומי למוצרים, שירותים ובקשות</span>
  <a href="/מאמרים/">כל המאמרים</a>
</footer>
</body>
</html>`;
}

fs.mkdirSync(outDir, { recursive: true });

const cards = [...articles].reverse().map((article) => `
<a class="article-card" href="/מאמרים/${encodeURIComponent(article.slug)}/">
  <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt)}" loading="lazy" width="1536" height="864">
  <div class="article-card-body">
    <span class="eyebrow">${escapeHtml(article.category)} · ${escapeHtml(article.readTime)}</span>
    <h2>${escapeHtml(article.title)}</h2>
    <p>${escapeHtml(article.description)}</p>
    <span class="read-more">לקריאת המדריך ←</span>
  </div>
</a>`).join("\n");

const indexContent = `
<main class="articles-main">
  <div class="page-heading">
    <span class="eyebrow">כסף כיס · ידע שימושי</span>
    <h1>מאמרים ומדריכים</h1>
    <p>מדריכים מעשיים לקנייה, מכירה, שירותים ועסקאות מקומיות חכמות יותר.</p>
  </div>
  <section class="article-grid" aria-label="רשימת מאמרים">
    ${cards}
  </section>
  <div class="back-home"><a class="primary-link" href="/">מעבר ללוח המודעות</a></div>
</main>`;

const indexCanonical = `${site}/מאמרים/`;
const indexHtml = layout({
  title: "מאמרים ומדריכים | כסף כיס",
  description: "מדריכים מעשיים לקנייה ומכירה של מוצרים יד שנייה, פרסום מודעות ועסקאות בטוחות בישראל.",
  canonical: indexCanonical,
  content: indexContent
});

fs.writeFileSync(path.join(outDir, "index.html"), indexHtml, "utf8");

for (const article of articles) {
  const canonical = `${site}/מאמרים/${encodeURIComponent(article.slug)}/`;
  const pageDir = path.join(outDir, article.slug);
  fs.mkdirSync(pageDir, { recursive: true });

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": article.title,
    "description": article.description,
    "image": [`${site}${article.image}`],
    "datePublished": article.published,
    "dateModified": article.published,
    "inLanguage": "he-IL",
    "mainEntityOfPage": canonical,
    "author": { "@type": "Organization", "name": "כסף כיס" },
    "publisher": { "@type": "Organization", "name": "כסף כיס", "url": `${site}/` }
  };

  const content = `
<main class="article-main">
  <nav class="breadcrumbs" aria-label="פירורי לחם">
    <a href="/">ראשי</a><span aria-hidden="true">›</span>
    <a href="/מאמרים/">מאמרים</a><span aria-hidden="true">›</span>
    <span>${escapeHtml(article.category)}</span>
  </nav>
  <article>
    <header class="article-heading">
      <span class="eyebrow">${escapeHtml(article.category)} · ${escapeHtml(article.readTime)}</span>
      <h1>${escapeHtml(article.title)}</h1>
      <p class="article-lead">${escapeHtml(article.description)}</p>
      <div class="article-meta">פורסם: ${new Date(`${article.published}T12:00:00`).toLocaleDateString("he-IL")}</div>
    </header>
    <figure class="hero-image">
      <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt)}" width="1536" height="864" fetchpriority="high">
    </figure>
    <div class="article-body">${article.body}</div>
    <section class="article-share" aria-label="שיתוף המאמר">
      <h2>שתפו את המאמר</h2>
      <p>המאמר יכול לעזור גם לאחרים? שתפו אותו בקלות.</p>
      <div class="article-share-actions">
        <a class="share-button share-whatsapp"
           href="https://wa.me/?text=${encodeURIComponent(`${article.title} ${canonical}`)}"
           target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">◉</span>
          WhatsApp
        </a>
        <a class="share-button share-facebook"
           href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}"
           target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">f</span>
          Facebook
        </a>
        <button class="share-button share-copy" type="button"
                onclick="(async()=>{const b=this;try{await navigator.clipboard.writeText(window.location.href);b.textContent='הקישור הועתק ✓';}catch(e){const t=document.createElement('textarea');t.value=window.location.href;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');b.textContent='הקישור הועתק ✓';}catch(_){b.textContent='לא ניתן להעתיק';}t.remove();}setTimeout(()=>{b.textContent='העתקת קישור';},2500);})()">
          <span aria-hidden="true">↗</span>
          העתקת קישור
        </button>
        <button class="share-button share-native" type="button"
                hidden
                onclick="navigator.share({title:document.title,url:window.location.href}).catch(()=>{})">
          <span aria-hidden="true">⇧</span>
          שיתוף נוסף
        </button>
      </div>
    </section>
    <script>
      (() => {
        const button = document.querySelector(".share-native");
        if (button && typeof navigator.share === "function") {
          button.hidden = false;
        }
      })();
    </script>
    <aside class="article-cta">
      <h2>יש לכם מוצר שכבר לא בשימוש?</h2>
      <p>פרסמו מודעה בכסף כיס ותנו לקונים באזור למצוא את מה שהם מחפשים.</p>
      <a class="primary-link" href="/">מעבר לכסף כיס</a>
    </aside>
  </article>
  <div class="back-home"><a href="/מאמרים/">← חזרה לכל המאמרים</a></div>
</main>
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`;

  const html = layout({
    title: article.title,
    description: article.description,
    canonical,
    image: article.image,
    content
  });

  fs.writeFileSync(path.join(pageDir, "index.html"), html, "utf8");
}

const sitemapPath = path.join(dist, "sitemap.xml");
if (!fs.existsSync(sitemapPath)) {
  throw new Error("dist/sitemap.xml is missing after Vite build.");
}

let sitemap = fs.readFileSync(sitemapPath, "utf8");
if (!sitemap.includes("</urlset>")) {
  throw new Error("Sitemap XML has no closing urlset element.");
}

const newUrls = [
  `${site}/מאמרים/`,
  ...articles.map((article) => `${site}/מאמרים/${encodeURIComponent(article.slug)}/`)
];

for (const url of newUrls) {
  const encodedUrl = url.replace(/&/g, "&amp;");
  if (!sitemap.includes(encodedUrl)) {
    sitemap = sitemap.replace("</urlset>", `  <url><loc>${encodedUrl}</loc></url>\n</urlset>`);
  }
}

fs.writeFileSync(sitemapPath, sitemap, "utf8");

console.log(`Generated article index and ${articles.length} article page(s).`);
console.log(`Updated sitemap with ${newUrls.length} article URL(s).`);