import { trackEvent } from "./lib/analytics";
import { initializePaddleTransactionLink, installStaticPurchaseButtons } from "./lib/paddleCheckout";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "next-themes";

import App from "./App.tsx";
import "./index.css";

const redirect = sessionStorage.redirect;

if (redirect) {
  sessionStorage.removeItem("redirect");
  window.history.replaceState(null, "", redirect);
}

const root = document.getElementById("root")!;
// Keep the server-provided content usable while the initial route chunk loads.
const initialPage = { pathname: window.location.pathname, html: root.innerHTML };

createRoot(root).render(
  <HelmetProvider>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="foldora-theme">
      <App initialPage={initialPage} />
    </ThemeProvider>
  </HelmetProvider>
);

initializePaddleTransactionLink();

import "./purchase.css";
installStaticPurchaseButtons(() => { trackEvent("begin_checkout", { checkout_provider: "paddle", checkout_location: "static-pricing", currency: "USD", value: 14.99 }); });
