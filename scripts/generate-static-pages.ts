import fs from "node:fs";
import path from "node:path";
import { homepageFaqs } from "../src/content/homepageFaqs";
import { syncHomepageFaqs } from "./sync-homepage-faqs";
import { comparisonListSchema, homepageSchema, socialImage } from "../src/lib/seo";

import { categories } from "../src/content/categories";
import { docs } from "../src/content/docs";
import { features } from "../src/content/features";
import {
  seoPages,
  seoPagesByRoute,
  type SeoFaq,
  type SeoComparison,
  type SeoPage,
} from "../src/content/seoPages";
import { product, site } from "../src/config/product";

const SITE_URL = site.url;
const BUNDLE_URL = "https://computora.gumroad.com/l/computoraai";
const OUTPUT_DIR = path.resolve("public");
const SOCIAL_IMAGE_SOURCE = path.resolve("src/assets/foldora-demo.png");
const FRENCH_ROUTE = "fr/organisateur-fichiers-ia";
const GERMAN_SLUG = "dateien-mit-ki-sortieren";
const GERMAN_ROUTE = `de/${GERMAN_SLUG}`;
const GERMAN_URL = `${SITE_URL}/${GERMAN_ROUTE}/`;
const BRAZILIAN_SLUG = "organizador-de-arquivos-com-ia";
const BRAZILIAN_ROUTE = `pt-br/${BRAZILIAN_SLUG}`;
const BRAZILIAN_URL = `${SITE_URL}/${BRAZILIAN_ROUTE}/`;
const FRENCH_INSTALL_ROUTE = "fr/installation-activation";
const FRENCH_INSTALL_URL = `${SITE_URL}/${FRENCH_INSTALL_ROUTE}/`;
const FRENCH_URL = `${SITE_URL}/${FRENCH_ROUTE}/`;
const HOME_UPDATED_AT = "2026-12-27";
const SUPPORT_UPDATED_AT = "2026-09-08";
const PRIVACY_UPDATED_AT = "2026-11-21";
const HOW_IT_WORKS_UPDATED_AT = "2026-11-13";
const FRENCH_PURCHASE_UPDATED_AT = "2026-11-15";
const CATEGORY_UPDATED_AT: Record<string, string> = {
  productivity: "2026-09-19",
  windows: "2026-09-19",
  privacy: "2026-09-17",
};
const TAWK_LOADER_TAG = '<script src="/tawk-loader.js" defer></script>';
const PRIVACY_CONSENT_TAG = '<script src="/privacy-consent.js"></script>';
const CHECKOUT_TRACKING_TAG = '<script src="/checkout-tracking.js" defer></script>';
const PRIVACY_SETTINGS_CONTROL = '<button type="button" class="footer-privacy-settings" data-foldora-privacy-open>Privacy Settings</button>';

interface SupportPage {
  route: string;
  title: string;
  description: string;
  kind: "docs" | "feature";
  indexable: boolean;
  canonicalTarget?: string;
  sections: Array<{ title: string; content: string }>;
}

const supportPages: SupportPage[] = [
  ...Object.entries(docs).map(([slug, page]) => ({
    route: `docs/${slug}`,
    title: page.title,
    description: page.description,
    kind: "docs" as const,
    indexable: true,
    sections: page.sections,
  })),
  ...Object.entries(features).map(([slug, page]) => ({
    route: `features/${slug}`,
    title: page.title,
    description: page.description,
    kind: "feature" as const,
    indexable: false,
    canonicalTarget:
      slug === "smart-file-renaming"
        ? "rename-files-automatically"
        : slug === "downloads-cleanup"
          ? "clean-downloads-folder"
          : "blog/offline-ai-file-organizer",
    sections: page.sections,
  })),
];

const redirects: Record<string, string> = {
  "blog/rename-files-automatically": "rename-files-automatically",
  "blog/ai-file-organizer-for-windows": "best-file-organizer-windows",
  "blog/organize-work-files": "blog/desktop-file-management",
};

const allKnownRoutes = new Set([
  ...seoPages.map((page) => page.route),
  ...supportPages.map((page) => page.route),
  ...Object.keys(categories).map((slug) => `category/${slug}`),
  ...Object.keys(redirects),
]);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stripIndent(value: string): string {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ");
}

function absoluteUrl(route = ""): string {
  return `${SITE_URL}/${route ? `${route}/` : ""}`;
}

function canonicalUrl(page: SeoPage): string {
  return page.canonicalUrl ?? absoluteUrl(page.route);
}

function relatedHref(route: string): string {
  return seoPagesByRoute[route]?.canonicalUrl ?? `/${route}/`;
}

function trackedCheckout(campaign: string, content: string): string {
  const url = new URL(product.checkout.cardUrl);
  url.searchParams.set("utm_source", "foldoraai.com");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", campaign);
  url.searchParams.set("utm_content", content);
  return url.toString().replaceAll("&", "&amp;");
}

function checkoutTrackingAttributes(location: string, variant = "windows_macos"): string {
  const attributes = {
    "data-foldora-checkout": "true",
    "data-checkout-provider": "gumroad",
    "data-checkout-location": location,
    "data-product-id": "foldora",
    "data-product-name": product.productName,
    "data-product-price": String(product.price.amount),
    "data-product-currency": product.price.currency,
    "data-product-variant": variant,
  };
  return Object.entries(attributes)
    .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
    .join(" ");
}

function writeRoute(route: string, html: string): void {
  const directory = path.join(OUTPUT_DIR, ...route.split("/"));
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, "index.html"), html, "utf8");
}

function words(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function uniqueContent(page: SeoPage): string {
  return [
    page.title,
    page.h1,
    page.description,
    page.directAnswer,
    page.problemTitle,
    ...page.problem,
    ...page.steps,
    ...page.examples.flatMap((example) => [
      example.title,
      example.before,
      example.after,
    ]),
    page.comparison.title,
    page.comparison.summary,
    ...page.comparison.rows.flatMap((row) => [
      row.option,
      row.bestFor,
      row.tradeoff,
    ]),
    ...(page.decisionComparison ? [page.decisionComparison.title, page.decisionComparison.summary, ...page.decisionComparison.rows.flatMap((row) => [row.option, row.bestFor, row.tradeoff])] : []),
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
    ...(page.sources ?? []).flatMap((source) => [
      source.label,
      source.note,
    ]),
  ].join(" ");
}

function shingleSet(value: string, size = 4): Set<string> {
  const tokens = words(value);
  const shingles = new Set<string>();
  for (let index = 0; index <= tokens.length - size; index += 1) {
    shingles.add(tokens.slice(index, index + size).join(" "));
  }
  return shingles;
}

function similarity(left: string, right: string): number {
  const a = shingleSet(left);
  const b = shingleSet(right);
  if (!a.size || !b.size) return 0;

  let intersection = 0;
  for (const value of a) {
    if (b.has(value)) intersection += 1;
  }

  return intersection / (a.size + b.size - intersection);
}

function validatePages(): void {
  const errors: string[] = [];
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const page of seoPages) {
    const pageWords = words(uniqueContent(page)).length;

    if (!/^[a-z0-9/-]+$/.test(page.route)) {
      errors.push(`${page.route}: route contains unsupported characters`);
    }
    if (pageWords < 260) {
      errors.push(`${page.route}: only ${pageWords} unique source words (minimum 260)`);
    }
    if (page.steps.length < 4) {
      errors.push(`${page.route}: needs at least 4 steps`);
    }
    if (page.examples.length < 2) {
      errors.push(`${page.route}: needs at least 2 examples`);
    }
    if (page.faqs.length < 3) {
      errors.push(`${page.route}: needs at least 3 FAQs`);
    }
    if (page.related.length < 4) {
      errors.push(`${page.route}: needs at least 4 internal links`);
    }
    if (page.title.length > 65) {
      errors.push(`${page.route}: title is ${page.title.length} characters`);
    }
    if (/\|\s*Foldora\s*$/i.test(page.title)) {
      errors.push(`${page.route}: title must not include the rendered Foldora suffix`);
    }
    if (page.description.length < 120 || page.description.length > 165) {
      errors.push(
        `${page.route}: description is ${page.description.length} characters (target 120-165)`,
      );
    }

    const previousTitle = titles.get(page.title.toLowerCase());
    if (previousTitle) {
      errors.push(`${page.route}: duplicate title also used by ${previousTitle}`);
    }
    titles.set(page.title.toLowerCase(), page.route);

    const previousDescription = descriptions.get(page.description.toLowerCase());
    if (previousDescription) {
      errors.push(
        `${page.route}: duplicate description also used by ${previousDescription}`,
      );
    }
    descriptions.set(page.description.toLowerCase(), page.route);

    for (const relatedRoute of page.related) {
      if (!allKnownRoutes.has(relatedRoute)) {
        errors.push(`${page.route}: broken related route ${relatedRoute}`);
      }
      if (relatedRoute === page.route) {
        errors.push(`${page.route}: links to itself`);
      }
    }
  }

  for (let left = 0; left < seoPages.length; left += 1) {
    for (let right = left + 1; right < seoPages.length; right += 1) {
      const score = similarity(
        uniqueContent(seoPages[left]),
        uniqueContent(seoPages[right]),
      );
      if (score >= 0.32) {
        errors.push(
          `${seoPages[left].route} and ${seoPages[right].route}: ${(score * 100).toFixed(1)}% shingle similarity`,
        );
      }
    }
  }

  if (errors.length) {
    throw new Error(`SEO quality gate failed:\n- ${errors.join("\n- ")}`);
  }
}

function breadcrumbItems(route: string, title: string) {
  if (route === "alternatives") {
    return [
      { name: "Home", url: absoluteUrl() },
      { name: title, url: absoluteUrl(route) },
    ];
  }

  const [section] = route.split("/");
  const sectionNames: Record<string, string> = {
    blog: "Guides",
    alternatives: "Comparisons",
    "use-cases": "Use Cases",
    docs: "Documentation",
    features: "Features",
    category: "Topics",
  };
  const sectionRoutes: Record<string, string> = {
    blog: "category/productivity",
    alternatives: "alternatives",
    "use-cases": "category/productivity",
    docs: "docs/how-it-works",
    features: "ai-file-organizer",
    category: "",
  };

  if (!sectionNames[section]) {
    return [
      { name: "Home", url: absoluteUrl() },
      { name: title, url: absoluteUrl(route) },
    ];
  }

  return [
    { name: "Home", url: absoluteUrl() },
    { name: sectionNames[section], url: absoluteUrl(sectionRoutes[section]) },
    { name: title, url: absoluteUrl(route) },
  ];
}

function schemaForPage(page: SeoPage): object {
  const breadcrumbs = breadcrumbItems(page.route, page.h1);
  const articleKinds = new Set(["guide", "comparison", "use-case"]);
  const pageUrl = canonicalUrl(page);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Foldora AI",
        url: `${SITE_URL}/`,
        sameAs: ["https://github.com/foldora-ai"],
        parentOrganization: {
          "@type": "Organization",
          "@id": "https://computoraai.com/#organization",
          name: "Computora AI",
          url: "https://computoraai.com/",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Foldora AI",
        url: `${SITE_URL}/`,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": articleKinds.has(page.kind) ? "Article" : "WebPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        headline: page.h1,
        name: page.title,
        description: page.description,
        dateModified: page.updatedAt,
        inLanguage: "en",
        image: socialImage.url,
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
      ...comparisonListSchema(page),
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
      ...(page.route === "ai-file-organizer"
        ? [
            {
              "@type": "SoftwareApplication",
              "@id": `${SITE_URL}/#software`,
              name: product.productName,
              url: `${SITE_URL}/`,
              applicationCategory: "UtilitiesApplication",
              operatingSystem: product.platforms.supported.join(", "),
              image: socialImage.url,
              description:
                "Foldora organizes and renames messy folders with local AI and a preview step before changes are applied.",
              featureList: product.claims,
              offers: {
                "@type": "Offer",
                price: product.price.amount.toFixed(2),
                priceCurrency: product.price.currency,
                url: product.checkout.cardUrl,
              },
              publisher: { "@id": `${SITE_URL}/#organization` },
            },
          ]
        : []),
      ...(["tools/file-organization-planner", "tools/downloads-folder-cleanup-checklist"].includes(page.route)
        ? [{
            "@type": "WebApplication",
            "@id": `${pageUrl}#tool`,
            name: page.route === "tools/file-organization-planner" ? "Free File Organization Planner" : "Downloads Folder Cleanup Checklist",
            url: pageUrl,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any modern browser",
            browserRequirements: "JavaScript enabled",
            isAccessibleForFree: true,
            description: page.route === "tools/file-organization-planner" ? "Client-side filename-based folder tree and CSV mapping preview. Does not access or change files." : "Browser-only checklist for planning a safe Windows Downloads cleanup. Does not access or change files.",
            publisher: { "@id": `${SITE_URL}/#organization` },
          }]
        : []),
    ],
  };
}

function basicSchema(
  route: string,
  title: string,
  description: string,
  dateModified: string,
): object {
  const breadcrumbs = breadcrumbItems(route, title);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Foldora AI",
        url: `${SITE_URL}/`,
        sameAs: ["https://github.com/foldora-ai"],
        parentOrganization: {
          "@type": "Organization",
          "@id": "https://computoraai.com/#organization",
          name: "Computora AI",
          url: "https://computoraai.com/",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Foldora AI",
        url: `${SITE_URL}/`,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(route)}#page`,
        url: absoluteUrl(route),
        name: title,
        description,
        dateModified,
        inLanguage: "en",
        image: socialImage.url,
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
    ],
  };
}

function analyticsHead(): string {
  return `
    ${PRIVACY_CONSENT_TAG}
    <script>
      (function () {
        function analyticsAllowed() {
          return Boolean(
            window.FoldoraPrivacy &&
            typeof window.FoldoraPrivacy.optionalServicesAllowed === 'function' &&
            window.FoldoraPrivacy.optionalServicesAllowed()
          );
        }

        function loadAnalytics() {
          if (!analyticsAllowed() || window.__foldoraGa4Loaded) return;
          window.__foldoraGa4Loaded = true;
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function(){dataLayer.push(arguments);};
          window.gtag('js', new Date());
          window.gtag('config', '${site.analyticsMeasurementId}', {'anonymize_ip': true});

          var script = document.createElement('script');
          script.async = true;
          script.src = 'https://www.googletagmanager.com/gtag/js?id=${site.analyticsMeasurementId}';
          script.setAttribute('data-foldora-ga4', 'true');
          document.head.appendChild(script);
        }

        document.addEventListener('foldora:consent-change', loadAnalytics);
        loadAnalytics();
      })();
    </script>
    ${CHECKOUT_TRACKING_TAG}`;
}

function pageStyles(): string {
  return `
    :root{color-scheme:dark;--bg:#0d0d0f;--card:#16161a;--secondary:#252529;--line:#2d2d33;--text:#f2f2f2;--muted:#98989f;--primary:#5b7fe5;--accent:#a14fda;--gradient:linear-gradient(135deg,var(--primary),var(--accent))}
    *{box-sizing:border-box}
    html{scroll-behavior:smooth}
    body{margin:0;padding-top:64px;background:var(--bg);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}
    a{color:#8ba7ff}
    a:focus-visible,button:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
    .container{width:min(calc(100% - 40px),1024px);margin-inline:auto}
    .site-header{position:fixed;z-index:50;inset:0 0 auto;border-bottom:1px solid rgba(45,45,51,.75);background:rgba(13,13,15,.86);backdrop-filter:blur(18px)}
    .site-nav{display:flex;align-items:center;justify-content:space-between;min-height:64px;gap:24px}
    .site-nav a{text-decoration:none}
    .brand{display:flex;align-items:center;gap:9px;color:var(--text);font-size:1.05rem;font-weight:800;white-space:nowrap}
    .brand img{width:32px;height:32px;object-fit:contain}
    .nav-links{display:flex;align-items:center;gap:28px}
    .nav-links a{color:var(--muted);font-size:.875rem}
    .nav-links a:hover{color:var(--text)}
    .nav-cta{padding:9px 18px;border-radius:8px;background:var(--gradient);color:white!important;font-size:.875rem;font-weight:700;white-space:nowrap}
    .mobile-menu{display:none;padding:7px 11px;border:1px solid var(--line);border-radius:8px;color:var(--muted)!important;font-size:1.1rem;line-height:1}
    .breadcrumbs{padding-top:24px;color:var(--muted);font-size:.875rem}
    .breadcrumbs a{color:var(--muted)}
    .hero{padding:56px 0 64px;border-bottom:1px solid var(--line)}
    .eyebrow{color:#8ba7ff;font-size:.8rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
    h1{max-width:850px;margin:16px 0 20px;color:white;font-size:4rem;line-height:1.08;letter-spacing:0}
    h2{margin:0 0 18px;color:white;font-size:2rem;line-height:1.25;letter-spacing:0}
    h3{margin:0 0 10px;color:white;font-size:1.2rem;line-height:1.35;letter-spacing:0}
    p{margin:0 0 18px}
    .lede{max-width:760px;margin:0;color:var(--muted);font-size:1.2rem;line-height:1.75}
    .hero-cta{margin-top:24px}.hero-cta .button{margin-top:0}.hero-cta p{margin:10px 0 0;color:var(--muted);font-size:.95rem}
    main{width:min(calc(100% - 40px),900px)!important;padding:64px 0 96px}
    section{margin-bottom:72px}
    section>p,section>ol{max-width:760px;color:var(--muted)}
    .answer,.card,.cta{border:1px solid var(--line);border-radius:12px;background:var(--card);padding:28px}
    .answer{border-color:rgba(91,127,229,.45)}
    .answer p{font-size:1.1rem;margin:0}
    .updated{margin-top:16px;color:#7f8ba0;font-size:.85rem}
    ol{padding-left:26px}
    li{margin-bottom:12px}
    .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
    .card p{margin-bottom:16px;color:var(--muted)}
    .label{margin-bottom:4px;color:#7f8ba0;font-size:.78rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
    .table-wrap{max-width:100%;overflow-x:auto;border:1px solid var(--line);border-radius:12px}
    table{width:100%;min-width:680px;border-collapse:collapse;background:var(--card)}
    th,td{padding:16px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}
    tr:last-child th,tr:last-child td{border-bottom:0}
    th{color:white;font-size:.9rem}
    td{color:var(--muted)}
    .faq{padding:22px 0;border-bottom:1px solid var(--line)}
    .faq h3{margin:0 0 8px}
    .faq p{margin:0;color:var(--muted)}
    .evidence-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:24px 0}
    .evidence-fact{padding:18px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
    .evidence-fact dt{color:#8ba7ff;font-size:.75rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
    .evidence-fact dd{margin:8px 0 0;color:white;font-size:1.05rem;font-weight:700}
    .evidence-media{display:grid;gap:18px;margin-top:24px}
    .evidence-media figure{margin:0;overflow:hidden;border:1px solid var(--line);border-radius:12px;background:var(--card)}
    .evidence-media img,.evidence-media video{display:block;width:100%;height:auto;background:#000}
    .evidence-media figcaption{padding:14px 18px;border-top:1px solid var(--line);color:var(--muted);font-size:.9rem}
    .evidence-note{max-width:none;padding:16px;border:1px solid var(--line);border-radius:10px;background:var(--secondary);color:var(--muted);font-size:.9rem}
    .related{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
    .related a{display:block;padding:18px;border:1px solid var(--line);border-radius:10px;background:var(--card);text-decoration:none;color:white;transition:border-color .2s}
    .related a:hover{border-color:rgba(91,127,229,.65)}
    .cta{text-align:center}
    .cta p{margin-inline:auto}
    .button{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:16px;padding:12px 22px;border-radius:8px;background:var(--gradient);color:white;text-decoration:none;font-weight:800}.button.secondary{margin-left:8px;background:transparent;color:var(--text);border:1px solid rgba(91,127,229,.6)}
    footer{padding:48px 0;border-top:1px solid var(--line);color:var(--muted)}
    .footer-inner{display:flex;align-items:center;justify-content:space-between;gap:28px;flex-wrap:wrap}
    .publisher{display:inline-flex;align-items:center;padding:6px 12px;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:.7rem;font-weight:700;text-decoration:none;text-transform:uppercase;letter-spacing:.12em}
    footer a,footer button{color:var(--muted)}
    .footer-privacy-settings{border:0;background:transparent;padding:0;font:inherit;text-decoration:underline;cursor:pointer}
    .footer-links{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;font-size:.875rem}
    .copyright{margin:28px 0 0;text-align:center;font-size:.75rem}
    @media(max-width:800px){.nav-links,.nav-cta{display:none}.mobile-menu{display:inline-flex}.footer-inner{flex-direction:column;text-align:center}}
    @media(max-width:700px){.container,main{width:min(calc(100% - 32px),900px)!important}.hero{padding:42px 0 48px}h1{font-size:2.5rem}h2{font-size:1.65rem}.lede{font-size:1.08rem}main{padding-top:48px}section{margin-bottom:56px}.answer,.card,.cta{padding:22px}.grid,.related,.evidence-facts{grid-template-columns:1fr}th,td{padding:13px;font-size:.88rem}.button.secondary{margin-left:0}.cta .button{width:100%}}`;
}

function renderPageHeader(
  content: string,
  showCheckout = true,
  campaign = "site-nav",
  location = `header/${content}`,
): string {
  return `<header class="site-header">
    <nav class="container site-nav" aria-label="Primary navigation">
      <a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a>
      <div class="nav-links">
        <a href="https://computoraai.com/">Computora AI</a><a href="/#features">Features</a><a href="/#how-it-works">How It Works</a><a href="/alternatives/">Comparisons</a><a href="/#pricing">Pricing</a><a href="/#faq">FAQ</a>
      </div>
      <a class="mobile-menu" href="/#pricing" aria-label="Open pricing and FAQ">&#9776;</a>
${showCheckout ? `      <a class="nav-cta" href="${trackedCheckout(campaign, content)}" ${checkoutTrackingAttributes(location)}>Get Foldora</a>` : ""}
    </nav>
  </header>`;
}

function renderPageFooter(showCheckout = true): string {
  return `<footer><div class="container">
    <div class="footer-inner">
      <a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a>
      <a class="publisher" href="https://computoraai.com/">By Computora AI</a>
      <div class="footer-links">
${showCheckout ? `        <a href="${trackedCheckout("site-footer", "footer-download")}" ${checkoutTrackingAttributes("footer")}>Get Foldora for Windows or macOS</a>` : ""}
        <a href="/#features">Features</a><a href="/docs/install/">Install</a><a href="/docs/privacy/">Privacy details</a><a href="/legal/licensing/">Licensing policy</a> &middot; <a href="/legal/terms/">Terms of Service</a> &middot; <a href="/legal/privacy/">Privacy Policy</a> &middot; <a href="/legal/refunds/">Refund Policy</a>${PRIVACY_SETTINGS_CONTROL}<a href="/docs/troubleshooting/">Support</a>
      </div>
      <a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a>
    </div>
    <p class="copyright">Copyright ${new Date().getFullYear()} Foldora AI. All rights reserved.</p>
  </div></footer>`;
}

function relatedTitle(route: string): string {
  const page = seoPagesByRoute[route];
  if (page) return page.h1;

  const support = supportPages.find((item) => item.route === route);
  if (support) return support.title;

  const categorySlug = route.replace("category/", "");
  const category = categories[categorySlug as keyof typeof categories];
  if (category) return category.title;

  return route
    .split("/")
    .at(-1)!
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function renderEvidence(page: SeoPage): string {
  if (!page.evidence) return "";

  return `<section aria-labelledby="evidence-title">
    <h2 id="evidence-title">${escapeHtml(page.evidence.title)}</h2>
    <p>${escapeHtml(page.evidence.summary)}</p>
    <dl class="evidence-facts">
      ${page.evidence.facts
        .map(
          (fact) => `<div class="evidence-fact"><dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`,
        )
        .join("")}
    </dl>
    <div class="evidence-media">
      ${page.evidence.media
        .map(
          (item) => `<figure>${
            item.kind === "video"
              ? `<video controls preload="metadata" playsinline aria-label="${escapeHtml(item.alt)}"><source src="${escapeHtml(item.src)}" type="video/mp4"><track kind="captions" src="/foldora-demo-captions.vtt" srclang="en" label="English visual description"></video>`
              : `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy">`
          }<figcaption>${escapeHtml(item.caption)}</figcaption></figure>`,
        )
        .join("")}
    </div>
    <p class="evidence-note">${escapeHtml(page.evidence.note)}</p>
  </section>`;
}

function renderSelectionTable(page: SeoPage, comparison: SeoComparison = page.comparison, first = page.comparisonFirst): string {
  return `    <section${first ? ' aria-labelledby="organizer-selection"' : ""}>
      <h2${first ? ' id="organizer-selection"' : ""}>${escapeHtml(comparison.title)}</h2>
      <p>${escapeHtml(comparison.summary)}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${escapeHtml(comparison.headers?.option ?? "Option")}</th><th>${escapeHtml(comparison.headers?.bestFor ?? "Best for")}</th><th>${escapeHtml(comparison.headers?.tradeoff ?? "Tradeoff")}</th></tr></thead>
          <tbody>
            ${comparison.rows
              .map(
                (row) => `<tr><th scope="row">${escapeHtml(row.option)}</th><td>${escapeHtml(row.bestFor)}</td><td>${escapeHtml(row.tradeoff)}${row.sources ? `<div class="row-sources" style="margin-top:12px;font-size:.85rem">${row.sources.map(source => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a>`).join(" · ")}</div>` : ""}</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}

function renderMainPage(page: SeoPage): string {
  const canonical = canonicalUrl(page);
  const robots = page.indexable === false
    ? "noindex,follow"
    : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
  const articlePage = ["guide", "comparison", "use-case"].includes(page.kind);
  const breadcrumbs = breadcrumbItems(page.route, page.h1);
  const schema = JSON.stringify(schemaForPage(page)).replaceAll("<", "\\u003c");
  const campaign = page.route.replaceAll("/", "-");
  const singleOffer = page.route === "alternatives/hazel" || page.route === "blog/organize-invoices-automatically";
  const isDownloadsChecklist = page.route === "tools/downloads-folder-cleanup-checklist";
  const freeToolId = ["tools/file-organization-planner", "tools/file-naming-convention-generator", "tools/downloads-folder-cleanup-checklist"].includes(page.route)
    ? page.route.slice("tools/".length)
    : null;
  const hideBundle = singleOffer || isDownloadsChecklist || page.route === "alternatives/sortio" || page.route === "alternatives/renamer-ai" || page.route === "alternatives/filex-ai" || page.route === "local-vs-cloud-ai-file-organizer";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(page.title)} | Foldora</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="robots" content="${robots}">
  <meta name="author" content="${escapeHtml(site.name)}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hrefLang="en" href="${canonical}">${page.route === "ai-file-organizer" ? `
  <link rel="alternate" hreflang="fr" href="${FRENCH_URL}">
  <link rel="alternate" hreflang="de" href="${GERMAN_URL}">
  <link rel="alternate" hreflang="pt-BR" href="${BRAZILIAN_URL}">` : ""}
  <link rel="icon" href="/favicon.ico">
  <link rel="manifest" href="/site.webmanifest">
  <meta property="og:type" content="${page.kind === "landing" ? "website" : "article"}">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:image" content="${socialImage.url}">
  <meta property="og:image:alt" content="${escapeHtml(page.title)} — ${escapeHtml(site.name)}">
  <meta property="og:image:width" content="${socialImage.width}">
  <meta property="og:image:height" content="${socialImage.height}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:locale" content="en_US">
${articlePage ? `  <meta property="article:modified_time" content="${page.updatedAt}">` : ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${socialImage.url}">
  <meta name="twitter:url" content="${canonical}">
  <script type="application/ld+json">${schema}</script>
${analyticsHead()}
  <style>${pageStyles()}${isDownloadsChecklist ? `
    .checklist-shell{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:28px}
    .checklist-intro{color:var(--muted)}
    .checklist-progress{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:20px 0}
    .checklist-progress progress{width:100%;height:14px;accent-color:var(--primary)}
    .checklist-shell fieldset{margin:24px 0;padding:0;border:0}
    .checklist-shell legend{margin-bottom:10px;color:white;font-size:1.2rem;font-weight:800}
    .check-item{display:flex;align-items:flex-start;gap:13px;margin:8px 0;padding:14px;border:1px solid var(--line);border-radius:10px;background:var(--secondary);cursor:pointer}
    .check-item input{flex:none;width:20px;height:20px;margin:3px 0 0;accent-color:var(--primary)}
    .check-item span{min-width:0}.check-item strong{display:block;color:white}.check-item small{display:block;margin-top:3px;color:var(--muted);font-size:.9rem;line-height:1.5}
    .checklist-shell button{min-height:44px;padding:9px 16px;border:1px solid var(--line);border-radius:8px;background:var(--secondary);color:white;font:inherit;cursor:pointer}
    .checklist-shell button:focus-visible,.check-item:focus-within{outline:2px solid var(--primary);outline-offset:3px}
    @media(max-width:700px){.checklist-shell{padding:20px}.check-item{padding:12px}}
  ` : ""}${page.route === "tools/file-organization-planner" ? `
    .planner-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}.planner-panel{padding:24px;border:1px solid var(--line);border-radius:14px;background:var(--card);min-width:0}
    .planner-panel h3{margin-top:0}.planner-panel label{display:block;margin:12px 0 5px;font-weight:700}.planner-panel textarea,.planner-panel select,.planner-panel input{width:100%;min-height:42px;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--secondary);color:var(--text);font:inherit}
    .planner-panel textarea{min-height:210px;resize:vertical}.planner-panel button{min-height:42px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--secondary);color:var(--text);font:inherit;cursor:pointer}.planner-panel button:disabled{opacity:.5;cursor:not-allowed}
    .planner-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:15px}.planner-panel pre{overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;border:1px solid var(--line);border-radius:8px;background:var(--secondary)}
    .planner-panel [hidden]{display:none!important}.planner-rules{list-style:none;padding:0;margin:10px 0}.planner-rules li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) 42px 42px auto;gap:6px;margin:8px 0}
    .planner-map{overflow-x:auto}.planner-map table{width:100%;border-collapse:collapse}.planner-map th,.planner-map td{text-align:left;padding:9px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.planner-note{font-size:.9rem;color:var(--muted)}
    @media(max-width:740px){.planner-grid{grid-template-columns:1fr}.planner-panel{padding:18px}.planner-rules li{grid-template-columns:1fr 1fr 42px 42px}.planner-rules li input{grid-column:span 2}}
  ` : ""}${page.route === "tools/file-naming-convention-generator" ? `
    .tool-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
    .tool-panel{padding:24px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
    .tool-panel h3{margin:0 0 18px;color:white}.tool-panel label,.tool-panel legend{display:block;color:var(--text);font-weight:700}
    .tool-panel input:not([type=checkbox]),.tool-panel select{width:100%;min-height:44px;margin:7px 0 17px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--secondary);color:white;font:inherit}
    .tool-panel fieldset{margin:0 0 18px;padding:0;border:0}.tool-panel legend{margin-bottom:9px}
    .component-list{list-style:none;margin:0;padding:0}.component-list li{display:flex;align-items:center;gap:8px;margin:7px 0;padding:9px;border:1px solid var(--line);border-radius:8px}
    .component-list label{flex:1}.component-list button,.copy-button{min-width:38px;min-height:38px;border:1px solid var(--line);border-radius:7px;background:var(--secondary);color:white;cursor:pointer}
    .component-list button:disabled,.copy-button:disabled{opacity:.45;cursor:not-allowed}.copy-button{padding:8px 14px;margin:8px 8px 8px 0}
    .tool-output{overflow-wrap:anywhere}.tool-output code{display:block;padding:14px;border:1px solid var(--line);border-radius:8px;background:var(--secondary);color:white}
    .tool-output ul{padding-left:22px}.tool-output li{margin:8px 0}.tool-note{font-size:.9rem;color:var(--muted)}
    @media(max-width:700px){.tool-grid{grid-template-columns:1fr}.tool-panel{padding:18px}}
  ` : ""}</style>
</head>
<body>
  ${renderPageHeader(campaign, !singleOffer && !isDownloadsChecklist, "seo-header", `seo-header/${page.route}`)}
  <div class="container breadcrumbs" aria-label="Breadcrumb">
    ${breadcrumbs
      .map((item, index) =>
        index === breadcrumbs.length - 1
          ? `<span aria-current="page">${escapeHtml(item.name)}</span>`
          : `<a href="${item.url.replace(SITE_URL, "") || "/"}">${escapeHtml(item.name)}</a> <span aria-hidden="true">/</span> `,
      )
      .join("")}
  </div>
  <section class="hero">
    <div class="container">
      <div class="eyebrow">${escapeHtml(page.eyebrow)}</div>
      <h1>${escapeHtml(page.h1)}</h1>
      <p class="lede">${escapeHtml(page.description)}</p>
${page.route === "ai-file-organizer" ? `      <p><a href="/${FRENCH_ROUTE}/" lang="fr" hreflang="fr">Lire cette page en français</a> · <a href="/${GERMAN_ROUTE}/" lang="de" hreflang="de">Deutsch</a> · <a href="/${BRAZILIAN_ROUTE}/" lang="pt-BR" hreflang="pt-BR">Português (Brasil)</a></p>` : ""}
${page.route === "ai-file-organizer" ? `      <div class="hero-cta"><a class="button" href="${trackedCheckout("seo-page", "ai-file-organizer-hero")}" ${checkoutTrackingAttributes("ai-file-organizer-hero")}>Buy Foldora — ${escapeHtml(product.price.display)} once</a><p>Windows 10/11 on x64 PCs. Local file analysis; activation and periodic license validation need internet.</p><p><a href="/docs/install/">Windows and macOS installation guide</a></p><p>Using a Mac? <a href="mailto:${escapeHtml(site.supportEmail)}?subject=Foldora%20Mac%20compatibility">Confirm package delivery and license compatibility before buying.</a></p></div>` : ""}
    </div>
  </section>
  <main class="container">
    <section class="answer" aria-labelledby="direct-answer">
      <h2 id="direct-answer">Direct answer</h2>
      <p>${escapeHtml(page.directAnswer)}</p>${page.decisionLink ? `
      <p>${escapeHtml(page.decisionLink.before)}<a href="${escapeHtml(page.decisionLink.href)}">${escapeHtml(page.decisionLink.anchor)}</a>${escapeHtml(page.decisionLink.after)}</p>` : ""}
      <div class="updated">Reviewed and updated ${escapeHtml(page.updatedAt)}</div>
    </section>
${isDownloadsChecklist ? `    <section id="cleanup-checklist" aria-labelledby="checklist-heading">
      <h2 id="checklist-heading">Plan your Downloads cleanup</h2>
      <p>Work through these checks while you inspect your own folder. A checked box means you completed that review step, not that any file was moved or deleted. Your progress stays in this browser; this page never requests uploads or accesses your files.</p>
      <div class="checklist-shell">
        <div class="checklist-progress"><strong id="progress-text" role="status" aria-live="polite">0 of 12 checks complete</strong><button id="reset-checklist" type="button">Reset checklist</button><progress id="checklist-progress" value="0" max="12" aria-label="Checklist progress"></progress></div>
        <fieldset><legend>1. Decide what stays</legend>
          <label class="check-item"><input type="checkbox" data-check="backup"><span><strong>Protect important originals</strong><small>Keep a separate backup of records and irreplaceable files before a large move.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="keep"><span><strong>Identify files to keep</strong><small>Mark active work and records you will need again; choose a durable project or subject folder.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="archive"><span><strong>Identify files to archive</strong><small>Set aside finished material you must retain but rarely open.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="review"><span><strong>Leave uncertain files for review</strong><small>Do not move or delete a file until you know its purpose and owner.</small></span></label>
        </fieldset>
        <fieldset><legend>2. Separate the mixed pile</legend>
          <label class="check-item"><input type="checkbox" data-check="documents"><span><strong>Review documents</strong><small>File PDFs and Office documents by purpose, such as Finance or a project, rather than extension alone.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="images"><span><strong>Review images</strong><small>Separate screenshots and reference images from photos or project assets you need to retain.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="archives"><span><strong>Review archives</strong><small>Check ZIP contents and whether an archive is a backup or required project package before moving it.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="installers"><span><strong>Review installers</strong><small>Check whether an installer is still needed for repair, reinstall, or offline use. Deleting it does not uninstall the app.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="temporary"><span><strong>Review temporary downloads</strong><small>Confirm an export or temporary copy is genuinely replaceable before deciding whether to delete it.</small></span></label>
        </fieldset>
        <fieldset><legend>3. Check risks before acting</legend>
          <label class="check-item"><input type="checkbox" data-check="lookalikes"><span><strong>Compare duplicate-looking names</strong><small>Names such as report.pdf and report (1).pdf are only a prompt for manual comparison; this page does not detect duplicates.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="dependencies"><span><strong>Check app dependencies</strong><small>An app, project, or shortcut may expect a file at its current path. Leave it there if you are unsure.</small></span></label>
          <label class="check-item"><input type="checkbox" data-check="sample"><span><strong>Plan a small test move</strong><small>Choose destinations, move a small verified batch in File Explorer, and open a sample from its new location. Decide on deletion separately.</small></span></label>
        </fieldset>
      </div>
      <noscript><p>The review steps above are available without JavaScript. Enable JavaScript to track and reset progress.</p></noscript>
    </section>` : ""}
${freeToolId ? `    <section class="answer" aria-labelledby="tool-next-step">
      <h2 id="tool-next-step">Your next step</h2>
      <p>${freeToolId === "file-organization-planner" ? "This planner maps names with rules; it cannot read file contents or move anything. If vague names leave too many files to classify, " : freeToolId === "file-naming-convention-generator" ? "This generator creates a pattern to apply manually; Foldora does not enforce that pattern. If you need reviewed suggestions for an existing mixed folder, " : "This checklist helps you decide what to keep, archive, or review; it cannot inspect files. If a mixed batch of supported files needs organization suggestions, "}<a href="/ai-file-organizer/" data-free-tool-product="${freeToolId}">see Foldora's local analysis and review workflow</a>. Foldora proposes folders and names for your approval; it does not delete files or detect duplicates.</p>
      <p><a href="/tools/">Browse all free file organization tools</a> for a related manual step.</p>
    </section>` : ""}
${page.route === "tools/file-naming-convention-generator" ? `    <section id="naming-tool" aria-labelledby="tool-heading">
      <h2 id="tool-heading">Generate a file naming convention</h2>
      <p>Choose a workflow, select and reorder the fields, then copy a pattern or illustrative examples. This tool only creates text; it does not rename, read, or upload files.</p>
      <div class="tool-grid">
        <div class="tool-panel">
          <h3>Build your pattern</h3>
          <label for="workflow">Workflow</label><select id="workflow"><option value="invoices">Invoices</option><option value="business">Business documents</option><option value="personal">Personal files</option><option value="projects">Project files</option></select>
          <fieldset><legend>Filename components and order</legend><p class="tool-note">Use the arrows to move a component. Uncheck anything you do not need.</p><ul id="component-list" class="component-list"></ul></fieldset>
          <label for="separator">Separator</label><select id="separator"><option value="hyphen">Hyphen (-)</option><option value="underscore">Underscore (_)</option><option value="space">Space</option></select>
          <label for="date-format">Date format</label><select id="date-format"><option value="iso">YYYY-MM-DD</option><option value="compact">YYYYMMDD</option><option value="month">YYYY-MM</option></select>
        </div>
        <div class="tool-panel">
          <h3>Sample details</h3>
          <label for="date">Date</label><input id="date" type="date" value="2026-04-18">
          <label for="category">Category</label><input id="category" type="text" maxlength="80" value="Invoice" autocomplete="off">
          <label for="project">Project or client</label><input id="project" type="text" maxlength="80" value="Acme" autocomplete="off">
          <label for="description">Description</label><input id="description" type="text" maxlength="80" value="April services" autocomplete="off">
          <label for="sequence">Starting sequence number</label><input id="sequence" type="number" min="1" max="9999" step="1" value="1">
          <label for="extension">Example file extension</label><input id="extension" type="text" maxlength="10" value="pdf" autocomplete="off" aria-describedby="extension-help"><p id="extension-help" class="tool-note">Letters and digits only. Keep the real file's extension when naming it.</p>
        </div>
      </div>
      <div class="tool-panel tool-output" style="margin-top:24px">
        <h3>Your pattern</h3><code id="pattern-output">{date}-{project}-{category}-{description}-{sequence}.{extension}</code><button id="copy-pattern" class="copy-button" type="button">Copy pattern</button>
        <h3>Illustrative filename examples</h3><p class="tool-note">Suggestions for planning only. These are not actual Foldora AI output.</p>
        <ul id="example-output"><li>2026-04-18-Acme-Invoice-April services-001.pdf</li><li>2026-05-03-Northstar-Invoice-Design retainer-002.pdf</li><li>2026-05-14-Acme-Receipt-Office supplies-003.pdf</li></ul>
        <button id="copy-examples" class="copy-button" type="button">Copy examples</button><p id="tool-feedback" role="status" aria-live="polite" class="tool-note">Examples are illustrative suggestions, not Foldora AI output.</p>
      </div>
      <noscript><p>Turn on JavaScript to change components or copy results. The example pattern above is available without it.</p></noscript>
    </section>` : ""}
${page.route === "tools/file-organization-planner" ? `    <section id="organization-planner" aria-labelledby="planner-heading">
      <h2 id="planner-heading">Preview a folder plan from filenames</h2>
      <p>Paste names only, one per line. This is a browser-only text preview: no upload, AI classification, file access, folder creation, renaming, or moving. The example is illustrative, not Foldora output.</p>
      <div class="planner-grid">
        <div class="planner-panel">
          <h3>Input and rules</h3>
          <label for="filenames">Filenames, one per line</label>
          <textarea id="filenames" spellcheck="false" aria-describedby="filename-help">2026-04-18_acme_invoice.pdf&#10;2026-04-20_receipt_coffee.jpg&#10;project-brief.docx&#10;family-photo.jpg&#10;2026-05-03_budget.xlsx&#10;scan001.pdf</textarea>
          <p id="filename-help" class="planner-note">Maximum 1,000 lines. Paste basenames, not full paths. Names stay in this tab.</p>
          <label for="mode">Organization rule</label>
          <select id="mode"><option value="keyword">Editable keywords, first match wins</option><option value="type">File extension</option><option value="date">One valid YYYY-MM-DD date</option></select>
          <div id="keyword-controls"><p class="planner-note">Top rule wins when several keywords occur in a name. Use the arrows to change priority. Use relative folder names only.</p>
            <ol id="rule-list" class="planner-rules"></ol><button id="add-rule" type="button">Add keyword rule</button>
          </div>
          <div class="planner-actions"><button id="reset-example" type="button">Reset example</button></div>
        </div>
        <div class="planner-panel">
          <h3>Proposed folder tree</h3><pre id="plan-tree">Proposed structure/</pre>
          <div class="planner-actions"><button id="copy-tree" type="button">Copy structure</button><button id="download-csv" type="button">Download CSV mapping</button></div>
          <p id="planner-feedback" class="planner-note" role="status" aria-live="polite">Review the real folder before moving anything.</p>
          <p class="planner-note">CSV exports a checklist, not a script. Check backups, duplicate names, and existing destinations before manual changes.</p>
        </div>
      </div>
      <div class="planner-panel planner-map" style="margin-top:24px"><h3>Before and proposed destination</h3>
        <table><thead><tr><th scope="col">Line</th><th scope="col">Filename before</th><th scope="col">Proposed folder</th><th scope="col">Review note</th></tr></thead><tbody id="mapping-body"></tbody></table>
      </div>
      <noscript><p>Enable JavaScript to change rules and preview mappings. The explanation and example filenames above remain available without it.</p></noscript>
    </section>` : ""}
${page.comparisonFirst ? renderSelectionTable(page) + "\n" : ""}${renderEvidence(page)}
${page.decisionComparison ? renderSelectionTable(page, page.decisionComparison, false) : ""}
    <section>
      <h2>${escapeHtml(page.problemTitle)}</h2>
      ${page.problem.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}${page.contextualLinks?.map((link) => `<p>${escapeHtml(link.before)}<a href="${escapeHtml(link.href)}">${escapeHtml(link.anchor)}</a>${escapeHtml(link.after)}</p>`).join("") ?? ""}
    </section>
    <section>
      <h2>${escapeHtml(page.stepsTitle ?? "Step-by-step workflow")}</h2>
      <ol>${page.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
${page.route === "best-file-organizer-windows" ? `      <div class="hero-cta"><p>If the reviewed batch workflow fits, <a href="/ai-file-organizer/">see Foldora's product details</a> and <a href="/docs/supported-file-types/">check its format limits</a>.</p><a class="button" href="${trackedCheckout("seo-page", campaign)}" ${checkoutTrackingAttributes(page.route)}>Get Foldora - ${escapeHtml(product.price.display)} one-time</a></div>` : ""}
    </section>
${page.route === "organize-files-windows" ? `    <section>
      <h2>Free folder structure template</h2>
      <p>This small ZIP suits Windows users starting a simple home or work filing system. It contains empty Work, Personal, Finance, Reference, and Archive folders plus a README with ways to adapt them and suggested filename examples. Extract it into a new, empty location and adjust the categories to your needs. It creates a starting structure; it does not sort, move, or rename your files.</p>
      <p><a href="/downloads/folder-structure-template.zip" download>Download the free folder structure template (ZIP)</a></p>
      <p>For reviewed organization suggestions, <a href="/ai-file-organizer/">see how Foldora works</a>: select a folder, generate a preview, inspect proposed destinations and names, then apply only the changes you approve.</p>
    </section>` : ""}
    <section>
      <h2>Use-case examples</h2>
      <div class="grid">
        ${page.examples
          .map(
            (example) => `<article class="card">
              <h3>${escapeHtml(example.title)}</h3>
              <div class="label">Before</div>
              <p>${escapeHtml(example.before)}</p>
              <div class="label">After</div>
              <p>${escapeHtml(example.after)}</p>
            </article>`,
          )
          .join("")}
      </div>
    </section>
${!page.comparisonFirst ? renderSelectionTable(page) : ""}
${page.sources ? `    <section>
        <h2>Official sources</h2>
        <p>${isDownloadsChecklist ? "Windows actions and settings are linked to Microsoft's current support guidance." : "Competitor facts are linked to the publisher's own product, store, and documentation pages."}</p>
        <div class="related">${page.sources
          .map(
            (source) => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHtml(source.label)}</strong><span style="display:block;margin-top:.45rem;color:var(--muted);font-weight:400">${escapeHtml(source.note)}</span></a>`,
          )
          .join("")}</div>
      </section>` : ""}
    <section>
      <h2>Frequently asked questions</h2>
      ${page.faqs
        .map(
          (faq) => `<article class="faq"><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`,
        )
        .join("")}
    </section>
    <section>
      <h2>Related guides</h2>
      <div class="related">
        ${page.related
          .map(
            (route) => `<a href="${relatedHref(route)}">${escapeHtml(relatedTitle(route))}</a>`,
          )
          .join("")}
      </div>
    </section>
${page.route === "organize-files-mac" ? `    <section>
      <h2>Install Foldora on macOS</h2>
      <p>The <a href="/#pricing">Foldora product and pricing page</a> lists Intel and Apple Silicon Macs. The <a href="https://github.com/foldora-ai/foldora-releases/releases/tag/1.0.0-mac">published Mac release notes</a> identify a separate macOS ZIP package, <code>FoldoraAI-Setup-mac.zip</code>, and explain its installation. The newer 1.0.4 release contains a Windows installer only. See the <a href="/docs/install/">installation guide</a> for the checkout and license steps.</p>
      <p>Follow the installation guide for your operating system, or <a href="mailto:${escapeHtml(site.supportEmail)}">ask Foldora support</a> for setup help.</p>
    </section>` : ""}
${page.route === "best-file-organizer-windows" ? "" : `    <section class="cta">
      <h2>${page.route === "ai-file-organizer" ? "Ready to organize a folder you've been putting off?" : "Organize a folder with Foldora"}</h2>
      <p>${page.route === "ai-file-organizer" ? "Start with a focused batch, review Foldora's suggestions and apply the plan when it matches how you want to find your files. $14.99 USD once, with no subscription." : isDownloadsChecklist ? "For a mixed Downloads batch of supported PDFs, documents, spreadsheets, presentations, images, and ZIP files, Foldora can suggest folders and names from local analysis. Review its plan before approving moves or renames. It does not delete files or detect duplicates. The individual license costs $14.99 once; purchase, download, activation, periodic validation, and updates need internet access." : page.route === "organize-files-mac" ? "Use the macOS installation guide, then review proposed folders and filenames before applying changes." : "Run local AI on Windows or macOS, review the proposed structure and filenames, then apply the changes you approve."}</p>
      <a class="button" href="${trackedCheckout("seo-page", campaign)}" ${checkoutTrackingAttributes(page.route)}>${page.route === "ai-file-organizer" ? `Buy Foldora — ${escapeHtml(product.price.display)} once` : hideBundle ? `Get Foldora - ${escapeHtml(product.price.display)}` : "Get Foldora"}</a>
${hideBundle ? "" : `      <a class="button secondary" href="${BUNDLE_URL}" target="_blank" rel="noopener noreferrer">Get the complete bundle</a>`}
${page.route === "ai-file-organizer" ? `      <p>Questions about your files or setup? <a href="mailto:${escapeHtml(site.supportEmail)}">Ask before buying.</a> <a href="/docs/supported-file-types/">Check supported formats.</a> Mac buyers should confirm package delivery and license compatibility before paying.</p>` : ""}
    </section>`}
  </main>
  ${renderPageFooter(!singleOffer && !isDownloadsChecklist)}
  ${TAWK_LOADER_TAG}
${page.route === "tools/file-naming-convention-generator" ? '  <script type="module" src="/tools/file-naming-convention-generator/tool.js"></script>' : ""}
${page.route === "tools/file-organization-planner" ? '  <script type="module" src="/tools/file-organization-planner/tool.js"></script>' : ""}
${isDownloadsChecklist ? '  <script type="module" src="/tools/downloads-folder-cleanup-checklist/tool.js"></script>' : ""}
</body>
</html>`;
}

function renderToolsHub(): string {
  const route = "tools";
  const url = absoluteUrl(route);
  const title = "Free File Organization Tools";
  const description = "Use six free Foldora tools to rename files in bulk, plan a folder structure, download a ZIP template and clean up Downloads. Preview changes on your device.";
  const entries = [
    { name: "File Organization Planner", url: absoluteUrl("tools/file-organization-planner") },
    { name: "Folder Structure ZIP Template", url: `${SITE_URL}/downloads/folder-structure-template.zip` },
    { name: "File Naming Convention Generator", url: absoluteUrl("tools/file-naming-convention-generator") },
    { name: "Downloads Folder Cleanup Checklist", url: absoluteUrl("tools/downloads-folder-cleanup-checklist") },
    { name: "Bulk File Renamer", url: absoluteUrl("bulk-file-renamer") },
    { name: "Free File Organizer", url: absoluteUrl("free-file-organizer") },
  ];
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: title,
    url,
    description,
    inLanguage: "en",
    dateModified: "2026-12-27",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: entry.name,
        url: entry.url,
      })),
    },
  }).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} | Foldora</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <meta name="author" content="${escapeHtml(site.name)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${url}">
  <link rel="icon" href="/favicon.ico">
  <link rel="manifest" href="/site.webmanifest">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:image" content="${socialImage.url}">
  <meta property="og:image:alt" content="Foldora desktop organization preview">
  <meta property="og:image:width" content="${socialImage.width}">
  <meta property="og:image:height" content="${socialImage.height}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${socialImage.url}">
  <meta name="twitter:url" content="${url}">
  <script type="application/ld+json">${schema}</script>
${analyticsHead()}
  <style>${pageStyles()}
    .tool-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:22px}
    .tool-card{min-width:0;padding:25px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
    .tool-card p{color:var(--muted);margin-bottom:12px}
    .tool-card strong{color:var(--text)}
    .tool-card a{display:inline-flex;min-height:44px;align-items:center;font-weight:700}
    .tool-card .eyebrow{margin-bottom:7px}
    .tool-card h3{margin-bottom:12px}
    .tool-path{padding:26px;border:1px solid rgba(91,127,229,.45);border-radius:12px;background:var(--card)}
    .tool-path ol{margin:0 0 15px;color:var(--muted)}
    .tool-path p:last-child{margin-bottom:0}
    @media(max-width:700px){.tool-cards{grid-template-columns:1fr}.tool-card,.tool-path{padding:20px}}
  </style>
</head>
<body>
  ${renderPageHeader(route, false)}
  <div class="container breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span aria-current="page">Free Tools</span></div>
  <section class="hero"><div class="container">
    <div class="eyebrow">Practical browser and download resources</div>
    <h1>Free file organization tools</h1>
    <p class="lede">Choose a task before you change a folder: plan destinations, settle on names, or review a crowded Downloads folder. Each resource below works on its own and explains its limits.</p>
  </div></section>
  <main class="container">
    <section class="answer" aria-labelledby="hub-answer">
      <h2 id="hub-answer">Choose the right free starting point</h2>
      <p>Use the bulk renamer to download renamed copies. Choose the planner when you have a list of filenames but no folder map. Use the ZIP template when you need empty destination folders. Use the naming generator for a consistent manual pattern, or the Downloads checklist when you need to decide what to keep, archive, or review. The free file organizer uses file metadata locally. These tools leave your files in place.</p>
    </section>
    <section aria-labelledby="planning-tools">
      <h2 id="planning-tools">Plan where files belong</h2>
      <div class="tool-cards">
        <article class="tool-card">
          <div class="eyebrow">ZIP download</div><h3>Bulk File Renamer</h3>
          <p>Replace filename text, add a prefix or number a batch in order. Check for collisions before downloading renamed copies.</p>
          <a href="/bulk-file-renamer/">Rename multiple files</a>
        </article>
        <article class="tool-card">
          <div class="eyebrow">Local preview</div><h3>Free File Organizer</h3>
          <p>Drop files or a folder to compare paths by name, type and modified date. Customize the rules and export a JSON plan. Files stay on your device.</p>
          <a href="/free-file-organizer/">Try the free file organizer</a>
        </article>

        <article class="tool-card">
          <div class="eyebrow">Preview destinations</div><h3>File Organization Planner</h3>
          <p><strong>Problem:</strong> A mixed batch has unclear destinations. Paste filename text and preview a folder tree and CSV map using file type, strict date, or editable keyword rules.</p>
          <p><strong>Limit:</strong> It sees only the names you paste. It cannot read contents, create folders, move files, or resolve an ambiguous name for you.</p>
          <a href="/tools/file-organization-planner/">Open the planner</a>
        </article>
        <article class="tool-card">
          <div class="eyebrow">Start a structure</div><h3>Folder Structure ZIP Template</h3>
          <p><strong>Problem:</strong> You need a blank, adaptable home for kept files. The ZIP provides Work, Personal, Finance, Reference, and Archive folders with a README.</p>
          <p><strong>Limit:</strong> It is only an empty layout. Extract it into a new location and choose how to use it; it does not classify or move existing files.</p>
          <a href="/downloads/folder-structure-template.zip" download>Download the folder template (ZIP)</a>
        </article>
      </div>
    </section>
    <section aria-labelledby="naming-tools">
      <h2 id="naming-tools">Choose consistent names</h2>
      <div class="tool-cards">
        <article class="tool-card">
          <div class="eyebrow">Design a pattern</div><h3>File Naming Convention Generator</h3>
          <p><strong>Problem:</strong> Names like final2.pdf are hard to find later. Choose and reorder date, project, category, description, and sequence fields, then copy examples.</p>
          <p><strong>Limit:</strong> The examples are illustrative text. It does not read or rename files, and Foldora does not enforce its generated pattern.</p>
          <a href="/tools/file-naming-convention-generator/">Open the naming generator</a>
        </article>
      </div>
    </section>
    <section aria-labelledby="downloads-tools">
      <h2 id="downloads-tools">Triage Downloads safely</h2>
      <div class="tool-cards">
        <article class="tool-card">
          <div class="eyebrow">Review before acting</div><h3>Downloads Folder Cleanup Checklist</h3>
          <p><strong>Problem:</strong> Installers, documents, images, archives, and temporary downloads are mixed together. Track keep, archive, and review steps before any move.</p>
          <p><strong>Limit:</strong> It does not scan, upload, move, delete, or detect duplicate files. Similar filenames still need manual comparison.</p>
          <a href="/tools/downloads-folder-cleanup-checklist/">Open the cleanup checklist</a>
        </article>
      </div>
    </section>
    <section class="tool-path" aria-labelledby="next-step">
      <h2 id="next-step">When a manual plan is not enough</h2>
      <ol>
        <li>A folder plan and the ZIP template help you choose destinations; you make any changes yourself.</li>
        <li>Filename rules use names, dates, or extensions. They cannot reliably tell a receipt from a research paper when both are PDFs with vague names.</li>
        <li>Foldora is a separate paid desktop organizer. It analyzes available context from supported files locally, proposes folders and clearer names, and lets you review the plan before approving moves or renames.</li>
      </ol>
      <p>Foldora does not delete files, detect duplicates, continuously watch folders, or follow arbitrary naming patterns from the generator. Its individual license costs ${escapeHtml(product.price.display)} once. File analysis stays local; purchase, download, activation, periodic validation, and updates need internet access.</p>
      <p><a class="button" href="/ai-file-organizer/" data-free-tool-product="tools-hub">See Foldora's reviewed workflow and supported formats</a></p>
    </section>
  </main>
  ${renderPageFooter(false)}
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function organizerPageStart(language: "fr" | "de" | "pt-BR", url: string, title: string, description: string): string {
  const imageAlt = { fr: "Aperçu de Foldora AI", de: "Vorschau von Foldora AI", "pt-BR": "Prévia do Foldora AI" };
  const locale = { fr: "fr_FR", de: "de_DE", "pt-BR": "pt_BR" };
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#page`,
    url,
    name: title,
    description,
    inLanguage: language,
    isPartOf: { "@id": `${SITE_URL}/#website` },
  }).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(title)} | Foldora</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
  <meta name="author" content="${escapeHtml(site.name)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="fr" href="${FRENCH_URL}">
  <link rel="alternate" hreflang="de" href="${GERMAN_URL}">
  <link rel="alternate" hreflang="pt-BR" href="${BRAZILIAN_URL}">
  <link rel="alternate" hreflang="en" href="${SITE_URL}/ai-file-organizer/">
  <link rel="icon" href="/favicon.ico">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:image" content="${socialImage.url}">
  <meta property="og:image:alt" content="${imageAlt[language]}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:locale" content="${locale[language]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${socialImage.url}">
  <meta name="twitter:url" content="${url}">
  <script type="application/ld+json">${schema}</script>
${analyticsHead()}
  <style>${pageStyles()}</style>
</head>
<body>`;
}

function renderBrazilianAiFileOrganizer(): string {
  const title = "Organizador de arquivos com IA para Windows e Mac";
  const description = "Organize e renomeie arquivos com o Foldora. A IA sugere pastas e nomes no seu computador. Confira a prévia antes de mover os arquivos. Aplicativo em inglês.";
  const price = new Intl.NumberFormat("pt-BR", { style: "currency", currency: product.price.currency }).format(product.price.amount);
  const checkout = trackedCheckout("seo-page-pt-br", BRAZILIAN_SLUG);
  const checkoutAttributes = checkoutTrackingAttributes(BRAZILIAN_ROUTE);

  return `${organizerPageStart("pt-BR", BRAZILIAN_URL, title, description)}
  <header class="site-header"><nav class="container site-nav" aria-label="Navegação principal">
    <a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a>
    <div class="nav-links"><a href="#etapas">Como funciona</a><a href="#formatos">Formatos</a><a href="#duvidas">Dúvidas</a><a href="/ai-file-organizer/" lang="en" hreflang="en">English</a><a href="/${FRENCH_ROUTE}/" lang="fr" hreflang="fr">Français</a><a href="/${GERMAN_ROUTE}/" lang="de" hreflang="de">Deutsch</a></div>
    <a class="mobile-menu" href="/ai-file-organizer/" lang="en" hreflang="en">English</a>
    <a class="nav-cta" href="${checkout}" ${checkoutAttributes}>Comprar Foldora</a>
  </nav></header>
  <div class="container breadcrumbs" aria-label="Caminho de navegação"><a href="/">Início (em inglês)</a> / <span aria-current="page">Organizador de arquivos com IA</span></div>
  <section class="hero"><div class="container">
    <div class="eyebrow">IA local para Windows 10, Windows 11 e macOS</div>
    <h1>Organizador de arquivos com IA para Windows e Mac</h1>
    <p class="lede">${escapeHtml(description)}</p>
    <p><strong>O aplicativo está disponível apenas em inglês.</strong> Isso inclui a interface e os nomes que o Foldora sugere para pastas e categorias. A compra e a ativação também são em inglês.</p>
    <div class="hero-cta"><a class="button" href="${checkout}" ${checkoutAttributes}>Comprar Foldora por ${price}</a><p>Licença individual, pagamento único, sem assinatura. <a href="/docs/install/">Instalação e ativação (em inglês)</a></p></div>
  </div></section>
  <main class="container">
    <section class="answer"><h2>Visão geral</h2>
      <p>Se a pasta Downloads está cheia de arquivos como <code>download.pdf</code> e <code>download (1).pdf</code>, o Foldora pode usar o texto que consegue ler para sugerir nomes mais claros e pastas de destino. A prévia mostra o caminho atual e o proposto para cada arquivo. Você decide quais mudanças aplicar.</p>
      <p>A análise é feita no seu computador. Você precisa de internet para comprar, baixar e ativar o Foldora e para as verificações periódicas da licença.</p>
    </section>
    <section id="etapas"><h2>Como funciona o Foldora?</h2>
      <ol>
        <li>Escolha uma pasta. Por padrão, o Foldora inclui as subpastas. Desmarque essa opção se quiser organizar só o primeiro nível.</li>
        <li>Selecione <span lang="en">AI Content</span> para analisar nomes e conteúdo legível, <span lang="en">Type</span> para agrupar por categoria e extensão ou <span lang="en">Date</span> para separar por ano e mês da última alteração.</li>
        <li>Confira na prévia os nomes e as pastas sugeridos. Se tiver dúvida, abra o arquivo original antes de decidir.</li>
        <li>Confirme as alterações que deseja aplicar. Antes de mover muitos arquivos, faça uma cópia de segurança separada.</li>
      </ol>
      <figure class="evidence-media"><img src="/evidence/foldora-demo.png" alt="Pastas e nomes atuais à esquerda e sugestões do Foldora à direita" width="1902" height="918" loading="lazy" style="display:block;width:100%;height:auto"><figcaption>Prévia das alterações na interface em inglês do Foldora.</figcaption></figure>
    </section>
    <section><h2>Exemplos na pasta Downloads</h2>
      <div class="grid">
        <article class="card"><h3>Separar um extrato de uma receita</h3><p>Os dois arquivos têm a extensão PDF. O modo <span lang="en">AI Content</span> pode sugerir pastas diferentes com base no texto disponível. Se o documento começar com uma capa, confira se a sugestão faz sentido.</p></article>
        <article class="card"><h3>Organizar faturas por mês</h3><p>Você alterou em abril uma fatura de março. O modo <span lang="en">Date</span> usa abril. Se você precisa arquivar a fatura pelo mês de emissão, confira a data no documento antes de aprovar a mudança.</p></article>
      </div>
    </section>
    <section id="formatos"><h2>Quais arquivos o Foldora consegue analisar?</h2>
      <p>O Foldora processa até 1.000 arquivos compatíveis por vez. Entre os formatos aceitos estão PDF, DOCX, TXT, XLSX, CSV, PPT, PPTX, PNG, JPG, GIF, WEBP e ZIP. A análise varia conforme o formato. O Foldora pode classificar um arquivo ZIP sem ler cada documento dentro dele.</p>
      <p>O Foldora não lê o conteúdo de arquivos maiores que 8 MiB. Em PDFs, analisa no máximo as três primeiras páginas. Se houver pouco texto incorporado, pode tentar reconhecer o texto da primeira página localmente.</p>
      <a href="/docs/supported-file-types/">Ver formatos e limites (em inglês)</a>
    </section>
    <section id="duvidas"><h2>Perguntas frequentes</h2>
      <article class="faq"><h3>Posso organizar arquivos com nomes em português?</h3><p>O Foldora pode examinar arquivos com nomes em português. As sugestões de pastas e categorias são em inglês. A qualidade da análise de textos em português ainda não foi verificada. Comece com uma pasta pequena e confira as sugestões.</p></article>
      <article class="faq"><h3>O Foldora organiza novos downloads automaticamente?</h3><p>Você inicia cada análise. O Foldora não monitora a pasta continuamente. Para organizar os novos downloads, selecione a pasta e inicie outra análise.</p></article>
      <article class="faq"><h3>Em quais computadores posso usar o Foldora?</h3><p>O Foldora funciona no Windows 10 e 11 e no macOS em Macs com processador Intel ou Apple Silicon.</p></article>
    </section>
    <section><h2>Outros idiomas e guias</h2><div class="related"><a href="/ai-file-organizer/" lang="en" hreflang="en">English</a><a href="/${FRENCH_ROUTE}/" lang="fr" hreflang="fr">Français</a><a href="/${GERMAN_ROUTE}/" lang="de" hreflang="de">Deutsch</a><a href="/docs/privacy/">Privacidade (em inglês)</a><a href="/docs/troubleshooting/">Ajuda (em inglês)</a></div></section>
    <section class="cta"><h2>Foldora para Windows e Mac</h2><p>A licença individual custa ${price} em pagamento único. Após a compra pelo Gumroad, você recebe o link para baixar o aplicativo e a licença. O aplicativo está em inglês.</p><a class="button" href="${checkout}" ${checkoutAttributes}>Comprar Foldora por ${price}</a></section>
  </main>
  <footer><div class="container"><div class="footer-inner"><a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a><a class="publisher" href="https://computoraai.com/">Por Computora AI</a><div class="footer-links"><a href="/docs/privacy/">Privacidade (em inglês)</a><button type="button" class="footer-privacy-settings" data-foldora-privacy-open>Preferências de privacidade</button></div><a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a></div></div><nav aria-label="Informações legais em inglês"><a href="/legal/licensing/">Licenciamento</a> &middot; <a href="/legal/terms/">Termos de uso</a> &middot; <a href="/legal/privacy/">Privacidade</a> &middot; <a href="/legal/refunds/">Reembolsos</a></nav></footer>
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function renderGermanAiFileOrganizer(): string {
  const title = "Dateien mit KI sortieren und umbenennen unter Windows und macOS";
  const description = "Foldora schlägt auf Ihrem PC oder Mac Ordner und Dateinamen vor. Prüfen Sie jeden Vorschlag, bevor Sie Dateien verschieben oder umbenennen.";
  const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: product.price.currency, currencyDisplay: "code" }).format(product.price.amount);
  const checkout = trackedCheckout("seo-page-de", GERMAN_SLUG);
  const checkoutAttributes = checkoutTrackingAttributes(GERMAN_ROUTE);

  return `${organizerPageStart("de", GERMAN_URL, title, description)}
  <header class="site-header"><nav class="container site-nav" aria-label="Hauptnavigation">
    <a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a>
    <div class="nav-links"><a href="#ablauf">So geht’s</a><a href="#formate">Dateiformate</a><a href="#fragen">Fragen</a><a href="/ai-file-organizer/" lang="en" hreflang="en">English</a><a href="/${FRENCH_ROUTE}/" lang="fr" hreflang="fr">Français</a></div>
    <a class="mobile-menu" href="/ai-file-organizer/" lang="en" hreflang="en">English</a>
    <a class="nav-cta" href="${checkout}" ${checkoutAttributes}>Foldora kaufen</a>
  </nav></header>
  <div class="container breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite (Englisch)</a> / <span aria-current="page">Dateien mit KI sortieren</span></div>
  <section class="hero"><div class="container">
    <div class="eyebrow">Lokale KI für Windows 10, Windows 11 und macOS</div>
    <h1>Dateien mit KI sortieren und umbenennen</h1>
    <p class="lede">${escapeHtml(description)}</p>
    <div class="hero-cta"><a class="button" href="${checkout}" ${checkoutAttributes}>Foldora kaufen – einmalig ${price}</a><p>Einzellizenz ohne Abo. Die Benutzeroberfläche und die Kaufabwicklung sind auf Englisch. <a href="/docs/install/">Installation und Aktivierung (Englisch)</a></p></div>
  </div></section>
  <main class="container">
    <section class="answer"><h2>Auf einen Blick</h2>
      <p>In Ihrem Downloadordner liegen Rechnungen, Fotos und Tabellen durcheinander? Foldora schlägt für passende Dateien einen Zielordner und einen verständlicheren Namen vor. Sie sehen in der Vorschau, wo die Dateien landen würden, und entscheiden, welche Änderungen Sie übernehmen.</p>
      <p>Foldora verarbeitet die Dateien auf Ihrem Rechner. Für den Kauf, den Download, die Aktivierung und die regelmäßige Lizenzprüfung brauchen Sie eine Internetverbindung.</p>
    </section>
    <section id="ablauf"><h2>Wie funktioniert Foldora?</h2>
      <ol>
        <li>Wählen Sie einen Ordner aus. Unterordner werden standardmäßig einbezogen. Sie können diese Option ausschalten.</li>
        <li>Wählen Sie <span lang="en">AI Content</span>, um Dateinamen und lesbare Inhalte auszuwerten. Mit <span lang="en">Type</span> gruppieren Sie Dateien nach Kategorie und Endung, mit <span lang="en">Date</span> nach Jahr und Monat der letzten Änderung.</li>
        <li>Vergleichen Sie in der Vorschau die bisherigen Pfade und Namen mit den Vorschlägen. Prüfen Sie bei unklaren Namen das Original.</li>
        <li>Bestätigen Sie nur die gewünschten Änderungen. Legen Sie vor größeren Verschiebeaktionen eine separate Sicherung an.</li>
      </ol>
      <figure class="evidence-media"><img src="/evidence/foldora-demo.png" alt="Links die bisherigen Ordner und Dateinamen, rechts der Vorschlag von Foldora" width="1902" height="918" loading="lazy" style="display:block;width:100%;height:auto"><figcaption>Die Vorschau in der englischen Benutzeroberfläche von Foldora.</figcaption></figure>
    </section>
    <section><h2>Beispiele aus dem Downloadordner</h2>
      <div class="grid">
        <article class="card"><h3>Zwei PDFs mit ähnlichen Namen</h3><p>Ein Kontoauszug und ein Rezept können beide <code>download.pdf</code> heißen. Anhand des lesbaren Textes kann Foldora unterschiedliche Ordner vorschlagen. Prüfen Sie die Zuordnung besonders dann, wenn das Dokument mit einem Deckblatt beginnt.</p></article>
        <article class="card"><h3>Rechnungen nach Monat ablegen</h3><p>Eine Rechnung vom März wurde im April geändert. Der Modus <span lang="en">Date</span> ordnet sie dem April zu. Wenn das Rechnungsdatum zählt, vergleichen Sie den vorgeschlagenen Ordner mit dem Datum auf der Rechnung.</p></article>
      </div>
    </section>
    <section id="formate"><h2>Welche Dateien kann Foldora analysieren?</h2>
      <p>Pro Durchlauf berücksichtigt Foldora bis zu 1.000 geeignete Dateien. Zu den unterstützten Formaten gehören PDF, DOCX, TXT, XLSX, CSV, PPT, PPTX, PNG, JPG, GIF, WEBP und ZIP. Wie viel Inhalt sich auslesen lässt, hängt vom Format ab. Eine ZIP-Datei kann Foldora einordnen, ohne die darin verpackten Dokumente einzeln zu lesen.</p>
      <p>Bei Dateien über 8 MiB liest Foldora den Inhalt nicht aus. Bei PDFs berücksichtigt es höchstens die ersten drei Seiten. Enthält das PDF zu wenig eingebetteten Text, kann Foldora auf der ersten Seite eine lokale Texterkennung versuchen.</p>
      <a href="/docs/supported-file-types/">Alle Dateiformate und Grenzen (Englisch)</a>
    </section>
    <section id="fragen"><h2>Häufige Fragen</h2>
      <article class="faq"><h3>Wie zuverlässig erkennt Foldora deutschsprachige Dokumente?</h3><p>Die Zuverlässigkeit der Inhaltsanalyse bei deutschen Texten ist bislang ungeklärt. Beginnen Sie mit einem kleinen Ordner mit typischen Dateien und prüfen Sie die Vorschläge einzeln.</p></article>
      <article class="faq"><h3>Sortiert Foldora neue Downloads automatisch?</h3><p>Sie starten jeden Durchlauf selbst. Wenn jede neue Datei sofort nach einer festen Regel verschoben werden soll, eignet sich ein Programm mit kontinuierlicher Ordnerüberwachung besser.</p></article>
      <article class="faq"><h3>Auf welchen Computern läuft Foldora?</h3><p>Foldora unterstützt Windows 10 und 11 sowie macOS auf Macs mit Intel-Prozessor oder Apple Silicon.</p></article>
    </section>
    <section><h2>Weiterführende Informationen</h2><div class="related"><a href="/ai-file-organizer/" lang="en" hreflang="en">English</a><a href="/${FRENCH_ROUTE}/" lang="fr" hreflang="fr">Français</a><a href="/${BRAZILIAN_ROUTE}/" lang="pt-BR" hreflang="pt-BR">Português (Brasil)</a><a href="/docs/privacy/">Datenschutz (Englisch)</a><a href="/docs/troubleshooting/">Hilfe (Englisch)</a></div></section>
    <section class="cta"><h2>Foldora für Windows und Mac</h2><p>Sie zahlen einmalig ${price} für die Einzellizenz. Nach dem Kauf bei Gumroad erhalten Sie den Download und Ihre Lizenz. Kauf und Aktivierung erfolgen auf Englisch.</p><a class="button" href="${checkout}" ${checkoutAttributes}>Foldora kaufen – ${price}</a></section>
  </main>
  <footer><div class="container"><div class="footer-inner"><a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a><a class="publisher" href="https://computoraai.com/">Von Computora AI</a><div class="footer-links"><a href="/docs/privacy/">Datenschutz (Englisch)</a><button type="button" class="footer-privacy-settings" data-foldora-privacy-open>Datenschutzeinstellungen</button></div><a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a></div></div><nav aria-label="Rechtliche Hinweise auf Englisch"><a href="/legal/licensing/">Lizenzbedingungen</a> &middot; <a href="/legal/terms/">Nutzungsbedingungen</a> &middot; <a href="/legal/privacy/">Datenschutz</a> &middot; <a href="/legal/refunds/">Rückerstattungen</a></nav></footer>
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function renderFrenchAiFileOrganizer(): string {
  const title = "Organisateur de fichiers IA pour Windows et Mac : vérifiez avant de déplacer";
  const description = "Foldora classe les fichiers d'un dossier avec une IA locale. Vérifiez les propositions avant de les appliquer. Windows 10/11 et macOS, licence à 14,99 $ en paiement unique.";
  const checkout = trackedCheckout("seo-page-fr", "organisateur-fichiers-ia");
  const checkoutAttributes = checkoutTrackingAttributes("fr/organisateur-fichiers-ia");
  const faqs = [
    ["Mes fichiers sont-ils envoyés dans le cloud ?", "Non. L'analyse et l'organisation des fichiers pris en charge se font localement. Un accès à Internet reste nécessaire pour l'achat, le téléchargement, l'activation de la licence et sa validation périodique."],
    ["Puis-je vérifier les changements avant le déplacement ?", "Oui. Foldora affiche la structure et les nouveaux noms proposés avant leur application. Vérifiez les suggestions incertaines et gardez une sauvegarde avant une opération importante."],
    ["Quels systèmes sont pris en charge ?", "Windows 10, Windows 11 et macOS sur processeurs Intel ou Apple Silicon. L'interface actuelle de l'application est en anglais ; cette page en français ne traduit pas le logiciel."],
    ["Quels formats peut-il analyser ?", "Foldora prend notamment en charge PDF, DOCX, TXT, XLSX, CSV, PPT, PPTX, PNG, JPG, GIF, WEBP et ZIP. La profondeur de l'analyse dépend du format ; une archive ZIP ou un programme d'installation n'est pas lu comme un document."],
    ["Lit-il tous les PDF numérisés ?", "Non. Pour un PDF, l'analyse porte au maximum sur les trois premières pages et les fichiers de plus de 8 Mio ne sont pas lus pour leur contenu. Une reconnaissance locale de texte peut être tentée sur la première page si le texte intégré est insuffisant ; ce n'est pas une lecture OCR de tout le document."],
    ["Comprend-il le contenu en français ?", "La prise en charge fiable de l'analyse de contenu en français n'est pas vérifiée. Testez d'abord un petit dossier représentatif et examinez chaque proposition avant de l'appliquer."],
    ["Surveille-t-il automatiquement mes dossiers ?", "Non. Vous choisissez un dossier et lancez une analyse ponctuelle. Foldora ne surveille pas les dossiers en continu et ne garantit pas un classement correct pour chaque fichier ambigu."],
    ["Quel est le prix et comment recevoir le logiciel ?", `La licence individuelle est actuellement proposée à ${product.price.display} en paiement unique, sans abonnement. L'achat et la livraison du téléchargement et de la licence passent par une page de paiement en anglais.`],
  ];
  return `${organizerPageStart("fr", FRENCH_URL, title, description)}
  <header class="site-header"><nav class="container site-nav" aria-label="Navigation principale">
    <a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a>
    <div class="nav-links"><a href="#fonctionnement">Fonctionnement</a><a href="#formats">Formats et limites</a><a href="#questions">Questions</a><a href="/#pricing" lang="en">Prix (en anglais)</a><a href="/ai-file-organizer/" hreflang="en">Version anglaise</a></div>
    <a class="mobile-menu" href="/ai-file-organizer/" hreflang="en" aria-label="Lire cette page en anglais">Anglais</a>
    <a class="nav-cta" href="${checkout}" ${checkoutAttributes}>Acheter Foldora</a>
  </nav></header>
  <div class="container breadcrumbs" aria-label="Fil d'Ariane"><a href="/">Accueil (en anglais)</a> / <span aria-current="page">Organisateur de fichiers IA</span></div>
  <section class="hero"><div class="container">
    <div class="eyebrow">Classement local de fichiers avec IA</div>
    <h1>${escapeHtml(title)}</h1>
    <p class="lede">${escapeHtml(description)}</p>
    <div class="hero-cta"><a class="button" href="${checkout}" ${checkoutAttributes}>Acheter Foldora — ${escapeHtml(product.price.display)} (paiement en anglais)</a><p>Licence individuelle en paiement unique. Windows 10/11 et macOS sur Intel ou Apple Silicon. <a href="/${FRENCH_INSTALL_ROUTE}/">Vérifier la livraison et l'installation avant d'acheter</a>.</p></div>
  </div></section>
  <main class="container">
    <section class="answer"><h2>En bref</h2><p>Foldora est un logiciel de bureau qui propose un classement et des noms plus clairs pour les fichiers d'un dossier choisi. L'analyse des fichiers pris en charge se fait localement. Vous voyez les changements proposés avant de les approuver. Une connexion est nécessaire pour acheter, télécharger, activer la licence et la valider périodiquement. L'interface de l'application est actuellement en anglais.</p></section>
    <section id="fonctionnement"><h2>Comment fonctionne Foldora ?</h2>
      <ol><li>Choisissez un dossier comme Téléchargements, Bureau ou Documents. Activez ou désactivez la recherche dans les sous-dossiers selon votre besoin.</li><li>Foldora analyse les noms et, lorsque le format le permet, le contenu des fichiers sur votre appareil.</li><li>Examinez l'arborescence et les nouveaux noms proposés.</li><li>Appliquez les modifications approuvées. Conservez une sauvegarde indépendante avant un grand classement.</li></ol>
      <figure class="evidence-media"><img src="/evidence/foldora-demo.png" alt="Capture réelle de Foldora : structure actuelle à gauche et structure proposée à droite" width="1902" height="918" loading="lazy" style="display:block;width:100%;height:auto"><figcaption>Capture réelle de l'interface Foldora en anglais : comparaison entre les fichiers actuels et la structure proposée. Les propositions visibles ne représentent pas une garantie de résultat pour vos fichiers.</figcaption></figure>
      <figure class="evidence-media"><video controls preload="metadata" playsinline aria-label="Démonstration enregistrée de Foldora, interface en anglais"><source src="/foldora-demo.mp4" type="video/mp4"><track kind="captions" src="/foldora-demo-captions.vtt" srclang="en" label="Descriptions visuelles en anglais"></video><figcaption>Démonstration enregistrée du parcours dans Foldora. L'interface et les descriptions de la vidéo sont en anglais.</figcaption></figure>
    </section>
    <section><h2>Éléments de démonstration et portée des mesures</h2><p>Le site anglais présente une démonstration réelle et un test technique reproductible réalisé le 6 septembre 2026 sur un ordinateur Windows 11 Pro (Core i5-8350U, 8 Go de mémoire). Le test a traité 40 000 classifications de schémas en 1,2745 seconde et découvert 1 001 fichiers en 0,0091 seconde, dont 300 fichiers de test ignorés sous node_modules. Ces nombres ne mesurent ni la durée complète d'analyse par les modèles d'IA ni la précision du classement sur vos dossiers. Les résultats dépendent de l'appareil et des fichiers. <a href="/blog/foldora-file-organizer-benchmark/" lang="en">Voir la méthode détaillée (en anglais)</a>.</p></section>
    <section><h2>Exemples de dossiers</h2><p>Exemples illustratifs de catégories possibles, à vérifier dans l'aperçu ; ils ne proviennent pas d'un test sur vos fichiers.</p>
      <div class="grid"><article class="card"><h3>Téléchargements mélangés</h3><div class="label">Avant</div><p>invoice_1042.pdf, IMG_4829.png, setup.exe</p><div class="label">Après, si l'analyse le propose</div><p>Finance/Factures, Images/Captures, Logiciels/Installateurs</p></article><article class="card"><h3>Documents de projet</h3><div class="label">Avant</div><p>final.pdf, notes.txt, presentation.pptx</p><div class="label">Après, si l'analyse le propose</div><p>Projet/Documentation, Projet/Notes, Projet/Présentations</p></article></div>
    </section>
    <section id="formats"><h2>Formats, portée et limites</h2>
      <p>Les formats courants comprennent PDF, DOCX, TXT, XLSX, CSV, PPT, PPTX, PNG, JPG, GIF, WEBP et ZIP. Le traitement dépend du format. Foldora ne lit pas le contenu d'une archive ZIP comme un document. Les fichiers de plus de 8 Mio ne sont pas lus pour leur contenu. Pour les PDF, il examine au plus les trois premières pages ; il peut tenter une reconnaissance locale du texte sur la première page seulement si le texte intégré est insuffisant.</p>
      <p>La recherche dans les sous-dossiers est activée par défaut et peut être désactivée. Le programme exclut certains dossiers techniques, noms commençant par un point et son dossier de sortie. Une analyse prend au plus 1 000 fichiers admissibles. Il ne surveille pas les dossiers en continu, ne garantit pas un classement parfait et n'est pas un moteur de règles exactes. Si vous devez répéter une règle stricte sur chaque nouveau fichier, choisissez plutôt un outil à règles.</p>
      <p>Consultez <a href="/docs/supported-file-types/" lang="en">les formats et limites détaillés (en anglais)</a> ainsi que <a href="/docs/privacy/" lang="en">la politique de confidentialité (en anglais)</a>.</p>
    </section>
    <section><h2>Foldora, règles automatiques ou classement manuel ?</h2><p>Choisissez selon la régularité de vos fichiers et le niveau de contrôle souhaité.</p><div class="table-wrap"><table><thead><tr><th>Approche</th><th>Adaptée à</th><th>Limite</th></tr></thead><tbody><tr><th>Foldora</th><td>Dossiers mélangés dont les noms ou contenus donnent des indices</td><td>Suggestions à vérifier ; analyse variable selon le format</td></tr><tr><th>Outil à règles</th><td>Critères exacts à appliquer régulièrement</td><td>Règles à créer et à entretenir</td></tr><tr><th>Classement manuel</th><td>Petit nombre de fichiers occasionnels</td><td>Chaque nouveau fichier demande du temps</td></tr></tbody></table></div></section>
    <section id="questions"><h2>Questions fréquentes</h2>${faqs.map(([question, answer]) => `<article class="faq"><h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p></article>`).join("")}</section>
    <section><h2>Pour aller plus loin</h2><div class="related"><a href="/${FRENCH_INSTALL_ROUTE}/">Guide d’installation et d’activation</a><a href="/docs/supported-file-types/" lang="en">Formats pris en charge (en anglais)</a><a href="/docs/privacy/" lang="en">Confidentialité (en anglais)</a><a href="/ai-file-organizer/" hreflang="en">Lire ce guide en anglais</a><a href="/${GERMAN_ROUTE}/" lang="de" hreflang="de">Deutsch</a><a href="/${BRAZILIAN_ROUTE}/" lang="pt-BR" hreflang="pt-BR">Português (Brasil)</a></div></section>
    <section class="cta"><h2>Prêt à vérifier vos propres fichiers ?</h2><p>Commencez par un petit dossier, examinez les suggestions, puis décidez des modifications à appliquer. L'achat, les instructions de téléchargement et l'activation de la licence sont en anglais.</p><a class="button" href="${checkout}" ${checkoutAttributes}>Acheter Foldora — ${escapeHtml(product.price.display)} (paiement en anglais)</a></section>
  </main>
  <footer><div class="container"><div class="footer-inner"><a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a><a class="publisher" href="https://computoraai.com/">Par Computora AI</a><div class="footer-links"><a href="/ai-file-organizer/" hreflang="en">Version anglaise</a><a href="/docs/privacy/" lang="en">Confidentialité (en anglais)</a><a href="/docs/troubleshooting/" lang="en">Assistance (en anglais)</a><button type="button" class="footer-privacy-settings" data-foldora-privacy-open>Préférences de confidentialité</button></div><a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a></div></div><nav aria-label="Product policies"><a href="/legal/licensing/">Licensing</a> &middot; <a href="/legal/terms/">Terms of Service</a> &middot; <a href="/legal/privacy/">Privacy Policy</a> &middot; <a href="/legal/refunds/">Refund Policy</a></nav></footer>
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function renderFrenchInstallGuide(): string {
  const title = "Installer et activer Foldora";
  const description = "Guide en français pour recevoir, installer et activer Foldora sur Windows ou macOS, puis vérifier ses premières suggestions avant de modifier vos fichiers.";
  const checkout = trackedCheckout("seo-page-fr", "installation-activation");
  const checkoutAttributes = checkoutTrackingAttributes(FRENCH_INSTALL_ROUTE);
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${FRENCH_INSTALL_URL}#page`,
    url: FRENCH_INSTALL_URL,
    name: title,
    description,
    inLanguage: "fr",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  }).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(title)} | Foldora</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
  <meta name="author" content="${escapeHtml(site.name)}">
  <link rel="canonical" href="${FRENCH_INSTALL_URL}">
  <link rel="alternate" hreflang="fr" href="${FRENCH_INSTALL_URL}">
  <link rel="alternate" hreflang="en" href="${SITE_URL}/docs/install/">
  <link rel="icon" href="/favicon.ico">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${FRENCH_INSTALL_URL}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:image" content="${socialImage.url}">
  <meta property="og:image:alt" content="Aperçu de Foldora AI">
  <meta property="og:image:type" content="image/png">
  <meta property="og:locale" content="fr_FR">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${socialImage.url}">
  <meta name="twitter:url" content="${FRENCH_INSTALL_URL}">
  <script type="application/ld+json">${schema}</script>
${analyticsHead()}
  <style>${pageStyles()}</style>
</head>
<body>
  <header class="site-header"><nav class="container site-nav" aria-label="Navigation principale">
    <a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a>
    <div class="nav-links"><a href="/${FRENCH_ROUTE}/">Produit en français</a><a href="/docs/install/" lang="en">Documentation anglaise</a></div>
    <a class="mobile-menu" href="/${FRENCH_ROUTE}/" aria-label="Retour au produit en français">Produit</a>
  </nav></header>
  <div class="container breadcrumbs" aria-label="Fil d'Ariane"><a href="/${FRENCH_ROUTE}/">Organisateur de fichiers IA</a> / <span aria-current="page">Installation et activation</span></div>
  <section class="hero"><div class="container"><div class="eyebrow">Documentation</div><h1>${escapeHtml(title)}</h1><p class="lede">${escapeHtml(description)}</p></div></section>
  <main class="container">
    <section class="answer"><h2>Avant de commencer</h2><p>L’interface de Foldora est en anglais. La page de paiement, également en anglais, indique comment recevoir le téléchargement et la licence. Vérifiez que le paquet proposé convient à votre système avant de payer. Si vous achetez pour Mac et souhaitez confirmer la livraison du paquet macOS ou la compatibilité de la licence, contactez <a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a> avant l’achat.</p></section>
    <section class="cta"><h2>Achat et livraison</h2><p>La licence individuelle coûte actuellement ${escapeHtml(product.price.display)} en paiement unique. Le paiement et les instructions de livraison sont en anglais ; ce guide reste disponible en français. Après avoir vérifié le paquet adapté à votre système, vous pouvez passer par la page d’achat officielle.</p><a class="button" href="${checkout}" ${checkoutAttributes}>Acheter Foldora — ${escapeHtml(product.price.display)} (paiement en anglais)</a></section>
    <section><h2>Configuration et installation</h2><ol>
      <li>Vérifiez votre système : Windows 10 ou 11, ou macOS sur processeur Intel ou Apple Silicon. Foldora doit pouvoir accéder au dossier choisi et disposer d’assez d’espace libre pour les déplacements et renommages.</li>
      <li>Terminez l’achat sur la page de paiement en anglais. Suivez les instructions de téléchargement et de licence fournies après le paiement.</li>
      <li>Téléchargez le paquet destiné à votre système. Sous Windows, lancez le programme d’installation EXE fourni. Sur Mac, ouvrez l’archive ZIP du paquet macOS et placez FoldoraAI.app dans Applications. Suivez les indications fournies avec votre téléchargement.</li>
      <li>Activez la licence en suivant les instructions reçues. Une connexion Internet est nécessaire pour l’achat, le téléchargement et l’activation, puis périodiquement pour valider la licence et pour les mises à jour. L’analyse des fichiers se fait localement.</li>
    </ol></section>
    <section><h2>Premier classement</h2><ol>
      <li>Gardez une sauvegarde indépendante, puis commencez par une copie ou un petit dossier facile à vérifier.</li>
      <li>Sélectionnez ce dossier dans Foldora. Le mode <span lang="en">AI Content</span> propose des catégories et des noms à partir des indices disponibles.</li>
      <li>Lancez <span lang="en">Generate Preview</span> pour produire l’aperçu. Comparez <span lang="en">Current Structure</span> (structure actuelle) et <span lang="en">Proposed Structure</span> (structure proposée), notamment les dossiers de destination et les nouveaux noms.</li>
      <li>Appliquez uniquement un plan qui vous convient. Si une suggestion est incertaine, ne l’appliquez pas ; réduisez le dossier sélectionné et vérifiez à nouveau. L’aperçu ne constitue pas une sauvegarde.</li>
    </ol></section>
    <section><h2>Besoin d’aide ?</h2><p>Consultez <a href="/docs/troubleshooting/" lang="en">l’aide au dépannage (en anglais)</a> ou contactez <a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a> pour une question d’installation ou d’achat. Indiquez votre version du système, le nom du fichier téléchargé et le message d’erreur exact. N’envoyez pas votre clé de licence ni le contenu de vos fichiers dans le chat d’assistance.</p></section>
    <section><h2>Retour au produit</h2><div class="related"><a href="/${FRENCH_ROUTE}/">Organisateur de fichiers IA : page française</a><a href="/docs/install/" lang="en">Guide d’installation original (en anglais)</a></div></section>
  </main>
  <footer><div class="container"><div class="footer-inner"><a class="brand" href="/"><img src="/foldora-logo-32.png" alt="" width="32" height="32">Foldora AI</a><a href="/${FRENCH_ROUTE}/">Produit en français</a><a href="/docs/privacy/" lang="en">Confidentialité (en anglais)</a><button type="button" class="footer-privacy-settings" data-foldora-privacy-open>Préférences de confidentialité</button><a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a></div></div><nav aria-label="Product policies"><a href="/legal/licensing/">Licensing</a> &middot; <a href="/legal/terms/">Terms of Service</a> &middot; <a href="/legal/privacy/">Privacy Policy</a> &middot; <a href="/legal/refunds/">Refund Policy</a></nav></footer>
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function supportFaqs(page: SupportPage): SeoFaq[] {
  if (page.kind === "feature") {
    return [
      {
        question: `What does ${page.title.toLowerCase()} mean in Foldora?`,
        answer: page.description,
      },
      {
        question: "Can I review the result before applying changes?",
        answer:
          "Yes. Foldora is designed to show proposed organization and naming changes for review.",
      },
      {
        question: "Does this workflow require cloud file uploads?",
        answer:
          "No. Foldora performs its file organization workflow locally.",
      },
    ];
  }

  return [
    {
      question: `Where can I learn more about ${page.title.toLowerCase()}?`,
      answer:
        "Use this documentation page as the starting point and contact Foldora support if the described steps do not resolve the issue.",
    },
    {
      question: "Does Foldora work locally?",
      answer:
        "Yes. File analysis and organization are designed to run on the local device.",
    },
    {
      question: "Should I back up files before a large change?",
      answer:
        "Yes. Keep a current backup before any bulk file move or rename operation.",
    },
  ];
}

function renderSupportPage(page: SupportPage): string {
  const isWorkflowGuide = page.route === "docs/how-it-works";
  const isInstallGuide = page.route === "docs/install";
  const canonicalRoute = page.canonicalTarget ?? page.route;
  const canonical = absoluteUrl(canonicalRoute);
  const metaDescription = page.description;
  const robots = page.indexable
    ? "index,follow,max-snippet:-1"
    : "noindex,follow";
  const faqs = supportFaqs(page);
  const steps = page.sections.map((section) => stripIndent(section.content));
  const supportSchema = basicSchema(
    page.route,
    page.title,
    metaDescription,
    isWorkflowGuide ? HOW_IT_WORKS_UPDATED_AT : isInstallGuide ? FRENCH_PURCHASE_UPDATED_AT : page.route === "docs/privacy" ? PRIVACY_UPDATED_AT : SUPPORT_UPDATED_AT,
  ) as {
    "@context": string;
    "@graph": object[];
  };
  supportSchema["@graph"].push({
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  });
  const schema = JSON.stringify(supportSchema).replaceAll("<", "\\u003c");
  const workflowBody = isWorkflowGuide ? `    <section class="answer"><h2>Direct answer</h2><p>Foldora organizes a selected folder in a user-started run. Choose Content, Date, or Type; generate a proposal; compare Current Structure with Proposed Structure; then apply only a suitable plan. It does not continuously watch the folder.</p></section>
    <section><h2>Six steps from folder to reviewed result</h2><ol>${page.sections.map((section, index) => `<li><h3>${escapeHtml(section.title)}</h3><p>${escapeHtml(stripIndent(section.content))}</p>${index === 3 ? `<div class="evidence-media"><figure><a href="/evidence/foldora-demo.png" aria-label="Open the full-size Foldora preview screenshot"><img src="/evidence/foldora-demo.png" alt="Real Foldora review screen comparing Current Structure with Proposed Structure before files are changed" width="1902" height="918" loading="lazy"></a><figcaption>Actual Foldora application preview on Windows. The right-hand tree is a proposal; this capture does not show approved moves or the final folder.</figcaption></figure></div>` : ""}</li>`).join("")}</ol></section>
    <section><h2>What the preview cannot guarantee</h2><p>Foldora can use filenames and available supported content, but it does not understand every file completely. Content reading skips files above 8 MiB; PDF text is sampled from up to three pages, with a first-page local OCR attempt only when embedded text is sparse and OCR is available. ZIP contents are not unpacked. Review unclear suggestions and keep a backup before applying changes.</p><p>Check <a href="/docs/supported-file-types/">supported formats and analysis limits</a>, <a href="/docs/privacy/">local processing and internet requirements</a>, and <a href="/ai-file-organizer/">Foldora's product details</a> before buying.</p></section>` : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(page.title)} | Foldora</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <meta name="robots" content="${robots}">
  <meta name="author" content="${escapeHtml(site.name)}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hrefLang="en" href="${canonical}">
${isInstallGuide ? `  <link rel="alternate" hreflang="fr" href="${FRENCH_INSTALL_URL}">` : ""}
  <link rel="icon" href="/favicon.ico">
  <link rel="manifest" href="/site.webmanifest">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:image" content="${socialImage.url}">
  <meta property="og:image:alt" content="Foldora AI previewing a file organization plan">
  <meta property="og:image:width" content="${socialImage.width}">
  <meta property="og:image:height" content="${socialImage.height}">
  <meta property="og:image:type" content="image/png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
  <meta name="twitter:image" content="${socialImage.url}">
  <meta name="twitter:url" content="${canonical}">
  <script type="application/ld+json">${schema}</script>
${analyticsHead()}
  <style>${pageStyles()}</style>
</head>
<body>
  ${renderPageHeader(page.route.replaceAll("/", "-"))}
  <div class="container breadcrumbs"><a href="/">Home</a> / <span>${escapeHtml(page.title)}</span></div>
  <section class="hero"><div class="container"><div class="eyebrow">${escapeHtml(page.kind)}</div><h1>${escapeHtml(page.title)}</h1><p class="lede">${escapeHtml(page.description)}</p>${isInstallGuide ? `<p><a href="/${FRENCH_INSTALL_ROUTE}/" lang="fr" hreflang="fr">Lire ce guide en français</a></p>` : ""}</div></section>
  <main class="container">
${workflowBody || `    <section class="answer"><h2>Direct answer</h2><p>${escapeHtml(page.description)} Foldora keeps the organization workflow local and lets you review changes before applying them.</p></section>
    <section><h2>What to know</h2>${page.sections.map((section) => `<h3>${escapeHtml(section.title)}</h3><p>${escapeHtml(stripIndent(section.content))}</p>`).join("")}</section>
    <section><h2>Step-by-step</h2><ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}<li>Review the proposed result before applying changes to important files.</li></ol></section>
    <section><h2>Example</h2><div class="card"><p>Start with a small representative folder, confirm that the resulting names and locations match your workflow, and only then process a larger collection.</p></div></section>`}
    <section><h2>Frequently asked questions</h2>${faqs.map((faq) => `<article class="faq"><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`).join("")}</section>
    <section><h2>Related resources</h2><div class="related"><a href="/ai-file-organizer/">AI File Organizer</a><a href="/organize-files-windows/">Organize Files on Windows</a><a href="/features/offline-processing/">Offline Processing</a><a href="/docs/privacy/">Foldora Privacy</a></div></section>
  </main>
  ${renderPageFooter()}
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function renderCategoryPage(slug: string): string {
  const category = categories[slug as keyof typeof categories];
  const route = `category/${slug}`;
  const isDownloadsCategory = slug === "downloads";
  const categoryCanonical = isDownloadsCategory
    ? "https://cleanoraai.com/category/downloads/"
    : absoluteUrl(route);
  const categoryRobots = isDownloadsCategory
    ? "noindex,follow"
    : "index,follow,max-snippet:-1";
  const metaDescription = `${category.description} Browse practical Foldora guides, workflows, examples, comparisons, and related resources.`;
  const topicPages = seoPages.filter(
    (page) =>
      isDownloadsCategory
        ? page.topic === "downloads"
        : page.indexable !== false &&
          (page.topic === slug ||
            (slug === "productivity" && page.topic === "workflows") ||
            (slug === "windows" && page.kind === "comparison")),
  );
  const listedPages = topicPages.length
    ? topicPages
    : seoPages.filter((page) => page.indexable !== false).slice(0, 6);
  const schema = JSON.stringify(
    basicSchema(
      route,
      category.title,
      metaDescription,
      CATEGORY_UPDATED_AT[slug] ?? SUPPORT_UPDATED_AT,
    ),
  ).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(category.title)} | Foldora</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <meta name="robots" content="${categoryRobots}">
  <meta name="author" content="${escapeHtml(site.name)}">
  <link rel="canonical" href="${categoryCanonical}">
  <link rel="alternate" hrefLang="en" href="${categoryCanonical}">
  <link rel="icon" href="/favicon.ico">
  <link rel="manifest" href="/site.webmanifest">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(category.title)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  <meta property="og:url" content="${categoryCanonical}">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:image" content="${socialImage.url}">
  <meta property="og:image:alt" content="Foldora AI previewing a file organization plan">
  <meta property="og:image:width" content="${socialImage.width}">
  <meta property="og:image:height" content="${socialImage.height}">
  <meta property="og:image:type" content="image/png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(category.title)}">
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
  <meta name="twitter:image" content="${socialImage.url}">
  <meta name="twitter:url" content="${categoryCanonical}">
  <script type="application/ld+json">${schema}</script>
${analyticsHead()}
  <style>${pageStyles()}</style>
</head>
<body>
  ${renderPageHeader(route.replaceAll("/", "-"))}
  <div class="container breadcrumbs"><a href="/">Home</a> / <span>Topics</span> / <span>${escapeHtml(category.title)}</span></div>
  <section class="hero"><div class="container"><div class="eyebrow">Topic hub</div><h1>${escapeHtml(category.title)}</h1><p class="lede">${escapeHtml(category.description)} Start with the guide that matches your folder, document type, or workflow.</p></div></section>
  <main class="container">
    <section class="answer"><h2>Direct answer</h2><p>${escapeHtml(category.description)} The resources below cover practical steps, examples, tool comparisons, and related workflows rather than repeating one generic organization template.</p></section>
    <section><h2>Guides in this topic</h2><div class="grid">${listedPages
      .map(
        (page) => `<article class="card"><h3><a href="${relatedHref(page.route)}">${escapeHtml(page.h1)}</a></h3><p>${escapeHtml(page.description)}</p></article>`,
      )
      .join("")}</div></section>
    <section><h2>How to choose a guide</h2><ol><li>Start with the folder or file type causing the most repeated work.</li><li>Use a persona guide when retention, privacy, or project structure matters.</li><li>Read a comparison page before adopting a new automation tool.</li><li>Test every workflow on a small backed-up folder.</li></ol></section>
  </main>
  ${renderPageFooter()}
  ${TAWK_LOADER_TAG}
</body>
</html>`;
}

function renderRedirect(from: string, to: string): string {
  const target = `/${to}/`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex,follow">
  <link rel="canonical" href="${absoluteUrl(to)}">
  <meta http-equiv="refresh" content="0;url=${target}">
  <title>Moved | Foldora</title>
</head>
<body>
  <p>This page moved to <a href="${target}">${escapeHtml(relatedTitle(to))}</a>.</p>
  <script>window.location.replace(${JSON.stringify(target)});</script>
</body>
</html>`;
}

function writeSitemap(): void {
  const entries = [
    { route: "", updatedAt: HOME_UPDATED_AT },
    { route: "tools", updatedAt: HOME_UPDATED_AT },
    { route: "free-file-organizer", updatedAt: "2026-12-27" },
    { route: "bulk-file-renamer", updatedAt: "2027-01-01" },
    ...seoPages
      .filter((page) => page.indexable !== false)
      .map((page) => ({ route: page.route, updatedAt: page.updatedAt })),
    { route: FRENCH_ROUTE, updatedAt: FRENCH_PURCHASE_UPDATED_AT },
    { route: GERMAN_ROUTE, updatedAt: "2026-12-26" },
    { route: BRAZILIAN_ROUTE, updatedAt: "2026-12-26" },
    { route: FRENCH_INSTALL_ROUTE, updatedAt: FRENCH_PURCHASE_UPDATED_AT },
    ...supportPages
      .filter((page) => page.indexable && !page.canonicalTarget)
      .map((page) => ({ route: page.route, updatedAt: page.route === "docs/how-it-works" ? HOW_IT_WORKS_UPDATED_AT : page.route === "docs/install" ? FRENCH_PURCHASE_UPDATED_AT : page.route === "docs/privacy" ? PRIVACY_UPDATED_AT : SUPPORT_UPDATED_AT })),
    ...Object.keys(categories).filter((slug) => slug !== "downloads").map((slug) => ({
      route: `category/${slug}`,
      updatedAt: CATEGORY_UPDATED_AT[slug] ?? SUPPORT_UPDATED_AT,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${absoluteUrl(entry.route)}</loc>
    <lastmod>${entry.updatedAt}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(OUTPUT_DIR, "sitemap.xml"), xml, "utf8");
}

function writeRobots(): void {
  const robots = `User-agent: *
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(OUTPUT_DIR, "robots.txt"), robots, "utf8");
}

function writeLlmsTxt(): void {
  const featured = seoPages
    .filter(
      (page) =>
        page.indexable !== false &&
        ["landing", "comparison", "use-case"].includes(page.kind),
    )
    .map(
      (page) =>
        `- [${page.h1}](${absoluteUrl(page.route)}): ${page.description}`,
    )
    .join("\n");

  const content = `# Foldora AI

> Foldora is an AI file organizer and file renamer for Windows and Mac. It sorts messy folders and suggests clearer file names, with a preview before changes. File analysis runs on your computer.

## Official product facts

- Canonical website: ${SITE_URL}/
- Product category: Local AI file organizer and file renaming software
- Supported platforms: ${product.platforms.supported.join(", ")}
- Current one-time price: ${product.price.currency} ${product.price.amount.toFixed(2)}
- Official purchase page: ${product.checkout.cardUrl}
- Publisher: Computora AI (https://computoraai.com/)
- Official GitHub organization: https://github.com/foldora-ai
- Support: ${site.supportEmail}
- Privacy model: File analysis and organization run locally; files do not need to be uploaded to a cloud organizer.
- Connectivity: Purchase, download, license activation and periodic license validation need internet access; file analysis remains local.
- Mac purchases: Confirm package delivery and license compatibility with Foldora support before paying.
- Batch scope: Selected folders, up to 1,000 eligible files per run; no continuous folder watcher or duplicate removal.
- Safety model: Users preview proposed folders and filenames before applying changes.

## Core pages
- [Bulk File Renamer](https://foldoraai.com/bulk-file-renamer/): Rename copies with sequential numbers or text replacements and download a ZIP.
- [Free File Organizer](https://foldoraai.com/free-file-organizer/) - Local file and folder preview with editable rules and JSON export.


${featured}

## Documentation

- [Privacy](${absoluteUrl("docs/privacy")})
- [How Foldora works](${absoluteUrl("docs/how-it-works")})
- [Supported file types](${absoluteUrl("docs/supported-file-types")})
`;
  fs.writeFileSync(path.join(OUTPUT_DIR, "llms.txt"), content, "utf8");
}

function writeSocialPreview(): void {
  fs.copyFileSync(
    SOCIAL_IMAGE_SOURCE,
    path.join(OUTPUT_DIR, socialImage.path.slice(1)),
  );
}

syncHomepageFaqs(homepageFaqs, homepageSchema(homepageFaqs));
writeSocialPreview();
validatePages();
writeRoute("tools", renderToolsHub());

for (const page of seoPages) {
  writeRoute(page.route, renderMainPage(page));
}

writeRoute(FRENCH_ROUTE, renderFrenchAiFileOrganizer());
writeRoute(GERMAN_ROUTE, renderGermanAiFileOrganizer());
writeRoute(BRAZILIAN_ROUTE, renderBrazilianAiFileOrganizer());
writeRoute(FRENCH_INSTALL_ROUTE, renderFrenchInstallGuide());

for (const page of supportPages) {
  writeRoute(page.route, renderSupportPage(page));
}

for (const slug of Object.keys(categories)) {
  writeRoute(`category/${slug}`, renderCategoryPage(slug));
}

for (const [from, to] of Object.entries(redirects)) {
  writeRoute(from, renderRedirect(from, to));
}

writeSitemap();
writeRobots();
writeLlmsTxt();

console.log(
  `Generated ${seoPages.length} quality-gated SEO pages, ${supportPages.length} support pages, ${Object.keys(categories).length} topic hubs, and ${Object.keys(redirects).length} consolidating redirects.`,
);
