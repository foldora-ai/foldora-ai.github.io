import { absoluteUrl, product, site } from "@/config/product";
import type { SeoPage } from "@/content/seoPages";

const socialImagePath = "/foldora-social-preview.png";
export const socialImage = {
  path: socialImagePath,
  url: site.url + socialImagePath,
  width: "1902",
  height: "918",
};

export function comparisonListSchema(page: SeoPage) {
  if (page.route !== "best-file-organizer-windows") return [];

  return [{
    "@type": "ItemList",
    "@id": `${site.url}/${page.route}/#organizer-selection`,
    name: page.comparison.title,
    itemListOrder: "https://schema.org/ItemListUnordered",
    numberOfItems: page.comparison.rows.length,
    itemListElement: page.comparison.rows.map((row, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: row.option,
      description: row.bestFor,
    })),
  }];
}

export interface FaqItem {
  q: string;
  a: string;
}

export const homepageMetadata = {
  title: "AI File Organizer & Renamer for Windows and Mac | Foldora",
  description:
    "Organize and rename files with Foldora AI for Windows and Mac. Sort messy folders automatically, preview changes and keep your files on your computer.",
};

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    url: `${site.url}/`,
    sameAs: ["https://github.com/foldora-ai"],
    parentOrganization: {
      "@type": "Organization",
      "@id": "https://computoraai.com/#organization",
      name: "Computora AI",
      url: "https://computoraai.com/",
    },
    contactPoint: {
      "@type": "ContactPoint",
      email: site.supportEmail,
      contactType: "customer support",
    },
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: `${site.url}/`,
    publisher: { "@id": `${site.url}/#organization` },
    inLanguage: "en",
  };
}

export function softwareApplicationSchema() {
  return {
    "@type": "SoftwareApplication",
    "@id": `${site.url}/#software`,
    name: product.productName ?? "Foldora",
    url: `${site.url}/`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: product.platforms.supported.join(", "),
    image: socialImage.url,
    description: homepageMetadata.description,
    featureList: product.claims,
    offers: {
      "@type": "Offer",
      price: product.price.amount.toFixed(2),
      priceCurrency: product.price.currency,
      url: product.checkout.cardUrl,
      availability: "https://schema.org/InStock",
    },
    publisher: { "@id": "https://computoraai.com/#organization" },
  };
}

export function homepagePageSchema() {
  return {
    "@type": "WebPage",
    "@id": `${site.url}/#webpage`,
    url: `${site.url}/`,
    name: homepageMetadata.title,
    description: homepageMetadata.description,
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#software` },
    primaryImageOfPage: socialImage.url,
    inLanguage: "en",
  };
}

export function faqSchema(faqs: FaqItem[], id?: string) {
  return {
    "@type": "FAQPage",
    ...(id ? { "@id": id } : {}),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function breadcrumbSchema(items: Array<{ name: string; route?: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.route ?? ""),
    })),
  };
}

export function homepageSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema(),
      websiteSchema(),
      homepagePageSchema(),
      softwareApplicationSchema(),
      { ...faqSchema(faqs, `${site.url}/#faq`), isPartOf: { "@id": `${site.url}/#webpage` } },
    ],
  };
}
