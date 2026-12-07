import { paddlePrimaryVisible } from "@/lib/paddleCheckout";
import { primaryCheckoutTrackingAttributes, primaryCheckoutUrl, site } from "@/config/product";
import { trackEvent } from "@/lib/analytics";
import RelatedProducts from "@/components/RelatedProducts";

interface FooterProps {
  showCheckout?: boolean;
}

const Footer = ({ showCheckout = true }: FooterProps) => {
  const checkout = primaryCheckoutUrl("site-footer", "footer-download");

  return (
    <footer className="border-t border-border py-12">
      <div className="container">
        <RelatedProducts />
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <a href="/" className="flex items-center gap-2 text-lg font-bold text-foreground">
            <img
              src="/foldora-logo-32.png"
              alt=""
              width="32"
              height="32"
              className="h-8 w-8 object-contain"
            />
            Foldora AI
          </a>
          <a href="https://computoraai.com/" className="group inline-flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary transition-shadow group-hover:shadow-[0_0_10px_hsl(var(--primary))]" />
            By Computora AI
          </a>

          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground" aria-label="Footer navigation">
            {showCheckout && (
              <a
                href={checkout}
                target={paddlePrimaryVisible ? undefined : "_blank"}
                rel="noopener noreferrer"
                {...primaryCheckoutTrackingAttributes("footer")}
                onClick={() => {
                  trackEvent("platform_download_cta_clicked", {
                    platform: "windows_macos",
                    location: "footer",
                  });
                }}
                className="transition-colors hover:text-foreground"
              >
                Get Foldora for Windows or macOS
              </a>
            )}
            <a href="/#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="/docs/install/" className="transition-colors hover:text-foreground">
              Install
            </a>
            <a href="/docs/privacy/" className="transition-colors hover:text-foreground">
              Privacy
            </a>
            <a href="/legal/licensing/" className="transition-colors hover:text-foreground">Licensing</a>
            <a href="/legal/terms/" className="transition-colors hover:text-foreground">Terms of Service</a>
            <a href="/legal/privacy/" className="transition-colors hover:text-foreground">Privacy Policy</a>
            <a href="/legal/refunds/" className="transition-colors hover:text-foreground">Refund Policy</a>
            <button
              type="button"
              data-foldora-privacy-open
              className="transition-colors hover:text-foreground"
            >
              Privacy Settings
            </button>
            <a href="/docs/troubleshooting/" className="transition-colors hover:text-foreground">
              Support
            </a>
            <a href="/#business" className="transition-colors hover:text-foreground">
              Business
            </a>
            <a href="https://computoraai.com/" className="transition-colors hover:text-foreground">
              Computora AI desktop software
            </a>
          </nav>

          <a
            href={`mailto:${site.supportEmail}`}
            onClick={() =>
              trackEvent("contact_support_clicked", {
                location: "footer",
              })
            }
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {site.supportEmail}
          </a>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Copyright {new Date().getFullYear()} Foldora AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
