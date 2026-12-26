import fs from "node:fs";
import path from "node:path";

import { JSDOM } from "jsdom";
import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import RelatedProducts from "@/components/RelatedProducts";

const trackingScript = fs.readFileSync(
  path.resolve("dist", "checkout-tracking.js"),
  "utf8",
);

function checkoutMarkup() {
  return `<!doctype html><html><body>
    <a
      href="https://computora.gumroad.com/l/foldora?utm_source=foldoraai.com&amp;utm_medium=referral&amp;utm_campaign=homepage&amp;utm_content=hero"
      target="_blank"
      data-foldora-checkout="true"
      data-checkout-provider="gumroad"
      data-checkout-location="hero-windows"
      data-product-id="foldora"
      data-product-name="Foldora"
      data-product-price="14.99"
      data-product-currency="USD"
      data-product-variant="windows"
    >Buy Foldora</a>
  </body></html>`;
}

function loadTracker(
  url: string,
  referrer?: string,
  privacyStorageDisabled = false,
  markup = checkoutMarkup(),
) {
  const dom = new JSDOM(markup, {
    url,
    referrer,
    runScripts: "outside-only",
  });
  if (privacyStorageDisabled) {
    Object.defineProperty(dom.window.navigator, "globalPrivacyControl", {
      value: true,
      configurable: true,
    });
  }
  Object.defineProperty(dom.window, "FoldoraPrivacy", {
    value: {
      optionalServicesAllowed: () => !privacyStorageDisabled,
    },
    configurable: true,
  });
  const gtag = vi.fn();
  Object.defineProperty(dom.window, "gtag", { value: gtag, configurable: true });
  dom.window.eval(trackingScript);
  const link = dom.window.document.querySelector<HTMLAnchorElement>(
    "[data-foldora-checkout]",
  )!;
  return { dom, gtag, link };
}

describe("checkout acquisition tracking", () => {
  it.each([
    ["/tools/", "tools-hub"],
    ["/tools/file-organization-planner/", "file-organization-planner"],
    ["/tools/file-naming-convention-generator/", "file-naming-convention-generator"],
    ["/tools/downloads-folder-cleanup-checklist/", "downloads-folder-cleanup-checklist"],
  ])("sends one privacy-gated tool-to-product event from %s", (pagePath, toolId) => {
    const file = path.resolve("dist", pagePath.slice(1), "index.html");
    const markup = fs.readFileSync(file, "utf8");
    const dom = new JSDOM(markup, { url: `https://foldoraai.com${pagePath}`, runScripts: "outside-only" });
    const gtag = vi.fn();
    Object.defineProperty(dom.window, "FoldoraPrivacy", { value: { optionalServicesAllowed: () => true }, configurable: true });
    Object.defineProperty(dom.window, "gtag", { value: gtag, configurable: true });
    dom.window.eval(trackingScript);
    dom.window.eval(trackingScript);
    const productLink = dom.window.document.querySelector<HTMLAnchorElement>(`a[data-free-tool-product="${toolId}"]`)!;
    expect(productLink).toBeTruthy();
    productLink.addEventListener("click", (event) => event.preventDefault());
    productLink.click();
    expect(gtag.mock.calls).toEqual([["event", "free_tool_product_navigation", { page_path: pagePath, tool_id: toolId }]]);
    expect(productLink.pathname).toBe("/ai-file-organizer/");
    dom.window.close();
  });

  it("does not send tool-to-product events without optional consent", () => {
    const markup = '<!doctype html><html><body><a href="/ai-file-organizer/" data-free-tool-product="tools-hub">Product</a></body></html>';
    const dom = new JSDOM(markup, { url: "https://foldoraai.com/tools/", runScripts: "outside-only" });
    const gtag = vi.fn();
    Object.defineProperty(dom.window, "FoldoraPrivacy", { value: { optionalServicesAllowed: () => false }, configurable: true });
    Object.defineProperty(dom.window, "gtag", { value: gtag, configurable: true });
    dom.window.eval(trackingScript);
    const link = dom.window.document.querySelector<HTMLAnchorElement>("a")!;
    link.addEventListener("click", (event) => event.preventDefault());
    link.click();
    expect(gtag).not.toHaveBeenCalled();
    dom.window.close();
  });
  it.each([
    ["/ai-file-organizer/", ["seo-header/ai-file-organizer", "ai-file-organizer-hero", "ai-file-organizer", "footer"]],
    ["/blog/offline-ai-file-organizer/", ["seo-header/blog/offline-ai-file-organizer", "blog/offline-ai-file-organizer", "footer"]],
    ["/best-file-organizer-windows/", ["seo-header/best-file-organizer-windows", "best-file-organizer-windows", "footer"]],
    ["/alternatives/ai-file-sorter/", ["seo-header/alternatives/ai-file-sorter", "alternatives/ai-file-sorter", "footer"]],
    ["/", ["static-pricing", "static-pricing"]],
  ])("tracks each generated purchase CTA on %s with its own placement and originating path", (pagePath, placements) => {
    const file = pagePath === "/" ? "index.html" : `${pagePath.slice(1)}index.html`;
    const markup = fs.readFileSync(path.resolve("dist", file), "utf8");
    const dom = new JSDOM(markup, { url: `https://foldoraai.com${pagePath}`, runScripts: "outside-only" });
    Object.defineProperty(dom.window, "FoldoraPrivacy", { value: { optionalServicesAllowed: () => true }, configurable: true });
    const gtag = vi.fn();
    Object.defineProperty(dom.window, "gtag", { value: gtag, configurable: true });
    dom.window.eval(trackingScript);
    const links = Array.from(dom.window.document.querySelectorAll<HTMLAnchorElement>('a[data-foldora-checkout][data-product-id="foldora"]'));
    expect(links.map((link) => link.dataset.checkoutLocation)).toEqual(placements);
    if (pagePath === "/") {
      expect(links.map(link => link.dataset.checkoutProvider)).toEqual(["paypal", "gumroad"]);
    }
    for (const link of links) {
      link.addEventListener("click", (event) => event.preventDefault());
      const originalDestination = new URL(link.href);
      link.click();
      expect(new URL(link.href).pathname).toBe(originalDestination.pathname);
    }
    const events = gtag.mock.calls.filter((call) => call[1] === "foldora_checkout_click");
    expect(events).toHaveLength(placements.length);
    expect(events.map((call) => call[2].cta_placement)).toEqual(placements);
    expect(events.every((call) => call[2].origin_page_path === pagePath)).toBe(true);
    dom.window.close();
  });

  it.each([false, true])("does not treat related product visits as checkout (privacy disabled: %s)", (privacyDisabled) => {
    const { dom, gtag, link } = loadTracker(
      "https://foldoraai.com/?utm_source=chatgpt&utm_medium=referral",
      undefined,
      privacyDisabled,
      checkoutMarkup().replace("</body>", `${renderToStaticMarkup(createElement(RelatedProducts))}</body>`),
    );
    const relatedLinks = dom.window.document.querySelectorAll<HTMLAnchorElement>("[data-related-products] a");
    expect(relatedLinks).toHaveLength(2);
    for (const related of relatedLinks) {
      const original = related.href;
      related.addEventListener("click", (event) => event.preventDefault());
      related.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
      expect(related.href).toBe(original);
    }
    expect(gtag).not.toHaveBeenCalled();
    expect(new URL(link.href).pathname).toBe("/l/foldora");
    dom.window.close();
  });

  it("sends one purchase-intent and one existing checkout event per click, including rapid separate clicks", () => {
    const { dom, gtag, link } = loadTracker("https://foldoraai.com/");
    link.addEventListener("click", (event) => event.preventDefault());

    link.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(gtag.mock.calls.filter((call) => call[1] === "foldora_checkout_click")).toHaveLength(1);
    expect(gtag.mock.calls.filter((call) => call[1] === "begin_checkout")).toHaveLength(1);
    link.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));

    expect(gtag).toHaveBeenCalledTimes(4);
    expect(gtag.mock.calls[0][0]).toBe("event");
    expect(gtag.mock.calls[0][1]).toBe("foldora_checkout_click");
    expect(gtag.mock.calls[0][2]).toEqual({
      origin_page_path: "/",
      cta_placement: "hero-windows",
      checkout_provider: "gumroad",
      product_id: "foldora",
    });
    expect(gtag.mock.calls[1][1]).toBe("begin_checkout");
    expect(gtag.mock.calls[1][2]).toMatchObject({
      currency: "USD",
      value: 14.99,
      checkout_provider: "gumroad",
      checkout_location: "hero-windows",
      campaign_source: "foldoraai.com",
      campaign_medium: "referral",
      campaign_name: "homepage",
      campaign_content: "hero",
      items: [
        {
          item_id: "foldora",
          item_name: "Foldora",
          item_variant: "windows",
          price: 14.99,
          quantity: 1,
        },
      ],
    });
    expect(gtag.mock.calls.some((call) => call[1] === "purchase")).toBe(false);
    dom.window.close();
  });

  it("loads only one listener and does not track unrelated tool inputs or bundle links", () => {
    const markup = checkoutMarkup().replace("</body>", '<input id="filenames" value="private-contract.pdf"><button id="preview">Preview</button><a href="https://computora.gumroad.com/l/computoraai" data-foldora-checkout="true" data-product-id="bundle">Bundle</a></body>');
    const { dom, gtag, link } = loadTracker("https://foldoraai.com/tools/file-organization-planner/", undefined, false, markup);
    dom.window.eval(trackingScript);
    link.addEventListener("click", (event) => event.preventDefault());
    link.click();
    dom.window.document.getElementById("preview")!.click();
    dom.window.document.querySelector<HTMLAnchorElement>('[data-product-id="bundle"]')!.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    const intent = gtag.mock.calls.filter((call) => call[1] === "foldora_checkout_click");
    expect(intent).toHaveLength(1);
    expect(intent[0][2]).toEqual({ origin_page_path: "/tools/file-organization-planner/", cta_placement: "hero-windows", checkout_provider: "gumroad", product_id: "foldora" });
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("private-contract.pdf");
    dom.window.close();
  });

  it("records the individual PayPal button without changing its payment destination", () => {
    const markup = checkoutMarkup().replace(/href="[^"]+"/, 'href="https://www.paypal.com/ncp/payment/YDYSDRF5NRCUW?utm_source=foldoraai.com"').replace('data-checkout-provider="gumroad"', 'data-checkout-provider="paypal"').replace('data-checkout-location="hero-windows"', 'data-checkout-location="pricing-paypal"');
    const { dom, gtag, link } = loadTracker("https://foldoraai.com/", undefined, false, markup);
    link.addEventListener("click", (event) => event.preventDefault());
    link.click();
    expect(new URL(link.href).pathname).toBe("/ncp/payment/YDYSDRF5NRCUW");
    expect(gtag.mock.calls.filter((call) => call[1] === "foldora_checkout_click")[0][2]).toEqual({ origin_page_path: "/", cta_placement: "pricing-paypal", checkout_provider: "paypal", product_id: "foldora" });
    dom.window.close();
  });

  it("preserves an incoming UTM campaign and excludes unrelated personal data", () => {
    const { dom, link } = loadTracker(
      "https://foldoraai.com/?utm_source=newsletter&utm_medium=email&utm_campaign=october&utm_id=launch-01&utm_term=file-organizer&utm_content=button-a&email=person%40example.com",
    );
    const destination = new URL(link.href);

    expect(destination.hostname).toBe("computora.gumroad.com");
    expect(destination.pathname).toBe("/l/foldora");
    expect(destination.searchParams.get("utm_source")).toBe("newsletter");
    expect(destination.searchParams.get("utm_medium")).toBe("email");
    expect(destination.searchParams.get("utm_campaign")).toBe("october");
    expect(destination.searchParams.get("utm_id")).toBe("launch-01");
    expect(destination.searchParams.get("utm_term")).toBe("file-organizer");
    expect(destination.searchParams.get("utm_content")).toBe("button-a");
    expect(dom.window.sessionStorage.getItem("foldora.campaign")).not.toContain("person");
    dom.window.close();
  });

  it("keeps the original campaign instead of replacing it with a later visit", () => {
    const { dom } = loadTracker(
      "https://foldoraai.com/?utm_source=google&utm_medium=cpc&utm_campaign=first-touch",
    );
    dom.window.history.replaceState(
      {},
      "",
      "/guides/?utm_source=other&utm_medium=referral&utm_campaign=later-touch",
    );
    delete dom.window.__foldoraCheckoutTrackingLoaded;
    const laterLink = dom.window.document.createElement("a");
    laterLink.href = "https://computora.gumroad.com/l/foldora?utm_source=foldoraai.com&utm_medium=referral&utm_campaign=guide";
    laterLink.dataset.foldoraCheckout = "true";
    dom.window.document.body.append(laterLink);
    dom.window.eval(trackingScript);

    expect(new URL(laterLink.href).searchParams.get("utm_source")).toBe("google");
    expect(new URL(laterLink.href).searchParams.get("utm_campaign")).toBe("first-touch");
    dom.window.close();
  });

  it("attributes a Google-organic visit", () => {
    const { dom, link } = loadTracker(
      "https://foldoraai.com/ai-file-organizer/",
      "https://www.google.com/search?q=ai+file+organizer",
    );
    const destination = new URL(link.href);
    expect(destination.searchParams.get("utm_source")).toBe("google");
    expect(destination.searchParams.get("utm_medium")).toBe("organic");
    expect(destination.searchParams.get("utm_campaign")).toBe("organic-search");
    dom.window.close();
  });

  it("attributes a ChatGPT referral", () => {
    const { dom, link } = loadTracker(
      "https://foldoraai.com/ai-file-organizer/",
      "https://chatgpt.com/c/example",
    );
    const destination = new URL(link.href);
    expect(destination.searchParams.get("utm_source")).toBe("chatgpt.com");
    expect(destination.searchParams.get("utm_medium")).toBe("referral");
    expect(destination.searchParams.get("utm_campaign")).toBe("ai-assistant-referral");
    dom.window.close();
  });

  it("uses the current campaign without storing it when a privacy signal is enabled", () => {
    const { dom, link } = loadTracker(
      "https://foldoraai.com/?utm_source=privacy-test&utm_medium=test&utm_campaign=no-storage",
      undefined,
      true,
    );
    expect(new URL(link.href).searchParams.get("utm_source")).toBe("privacy-test");
    expect(dom.window.sessionStorage.getItem("foldora.campaign")).toBeNull();
    dom.window.close();
  });

  it("keeps checkout attribution but sends no analytics before consent", () => {
    const dom = new JSDOM(checkoutMarkup(), {
      url: "https://foldoraai.com/?utm_source=qa&utm_medium=test&utm_campaign=privacy",
      runScripts: "outside-only",
    });
    Object.defineProperty(dom.window, "FoldoraPrivacy", {
      value: { optionalServicesAllowed: () => false },
      configurable: true,
    });
    const gtag = vi.fn();
    Object.defineProperty(dom.window, "gtag", { value: gtag, configurable: true });
    dom.window.eval(trackingScript);

    const link = dom.window.document.querySelector<HTMLAnchorElement>(
      "[data-foldora-checkout]",
    )!;
    link.addEventListener("click", (event) => event.preventDefault());
    link.dispatchEvent(
      new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }),
    );

    expect(new URL(link.href).searchParams.get("utm_source")).toBe("qa");
    expect(dom.window.sessionStorage.getItem("foldora.campaign")).toBeNull();
    expect(gtag).not.toHaveBeenCalled();
    dom.window.close();
  });
});
