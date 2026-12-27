import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { checkoutTrackingAttributes, checkoutUrl } from "@/config/product";
import { trackEvent } from "@/lib/analytics";

interface NavbarProps {
  showCheckout?: boolean;
}

const Navbar = ({ showCheckout = true }: NavbarProps) => {
  const checkout = checkoutUrl("site-nav", "header-download");
  const { resolvedTheme, setTheme } = useTheme();
  const lightTheme = resolvedTheme === "light";

  return (
    <motion.nav
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl"
    >
      <div className="container flex h-16 items-center justify-between gap-2 px-4 sm:px-8">
        <a href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-bold text-foreground sm:text-lg">
          <img
            src="/foldora-logo-32.png"
            alt=""
            width="32"
            height="32"
            className="h-8 w-8 object-contain"
          />
          <span>Foldora<span className="hidden sm:inline"> AI</span></span>
        </a>
        <div className="hidden items-center gap-4 xl:flex">
          <a href="https://computoraai.com/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Computora AI</a>
          <a href="/#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
          <a href="/#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How It Works</a>
          <a href="/alternatives/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Comparisons</a>
          <a href="/free-file-organizer/" className="text-sm font-semibold text-foreground">Free Tool</a>
          <a href="/tools/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">All Tools</a>
          <a href="/#pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Pricing</a>
          <a href="/#faq" className="text-sm text-muted-foreground transition-colors hover:text-foreground">FAQ</a>
        </div>
        <button
          type="button"
          onClick={() => setTheme(lightTheme ? "dark" : "light")}
          aria-label={lightTheme ? "Switch to dark theme" : "Switch to light theme"}
          title={lightTheme ? "Switch to dark theme" : "Switch to light theme"}
          className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary md:px-3"
        >
          {lightTheme ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
          <span className="hidden md:inline">{lightTheme ? "Dark" : "Light"}</span>
        </button>
        <a href="/free-file-organizer/" className="whitespace-nowrap text-xs font-semibold text-foreground xl:hidden">Free Tool</a>
        {showCheckout && <a href={checkout} target="_blank" rel="noopener noreferrer" {...checkoutTrackingAttributes("gumroad", "header-mobile")} className="purchase-direct purchase-header-mobile bg-gradient-primary text-primary-foreground">Buy</a>}
        {showCheckout && <a
            href={checkout}
            target="_blank"
            rel="noopener noreferrer"
            {...checkoutTrackingAttributes("gumroad", "header")}
            onClick={() => {
              trackEvent("platform_download_cta_clicked", {
                platform: "windows_macos",
                location: "header",
              });
            }}
            className="purchase-direct purchase-header-desktop bg-gradient-primary text-primary-foreground transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
          >
            Buy Foldora
          </a>}
      </div>
    </motion.nav>
  );
};

export default Navbar;
