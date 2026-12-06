import { motion } from "framer-motion";
import { CheckCircle2, Eye, ShieldCheck, WifiOff } from "lucide-react";

import InteractiveDemo from "./InteractiveDemo";
import { checkoutTrackingAttributes, checkoutUrl } from "@/config/product";
import { trackEvent } from "@/lib/analytics";

const trustItems = [
  { icon: WifiOff, label: "Runs locally" },
  { icon: Eye, label: "Preview first" },
  { icon: ShieldCheck, label: "No cloud upload" },
  { icon: CheckCircle2, label: "One-time purchase" },
];

const HeroSection = () => {
  const checkout = checkoutUrl("homepage", "hero-primary");

  return (
    <section className="relative overflow-hidden border-b border-border/60 pt-28 md:pt-36">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, hsl(var(--border) / 0.4) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border) / 0.35) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "linear-gradient(to bottom, black, transparent 72%)",
        }}
      />

      <div className="container relative pb-16 md:pb-24">
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-4xl text-center"
        >
          <div className="mx-auto inline-flex items-center gap-2 rounded-md border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-sm font-medium text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            AI file organizer for Windows and Mac
          </div>

          <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-[1.1] tracking-tight text-foreground md:text-7xl">
            Clean and organize
            <br />
            <span className="text-gradient">your messy files automatically</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Foldora AI sorts your files into clear folders and suggests easy-to-read names. Organize Downloads, Desktop and Documents on Windows or Mac, with your files kept on your computer.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <a
                href={checkout}
                target="_blank"
                rel="noopener noreferrer"
                {...checkoutTrackingAttributes("gumroad", "hero-windows", "windows")}
                onClick={() => {
                  trackEvent("platform_download_cta_clicked", {
                    platform: "windows",
                    location: "hero",
                  });
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-primary px-8 py-4 text-lg font-semibold text-primary-foreground transition-all hover:opacity-90 glow-shadow"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M2 3l9-1v10H2V3zm11-1l9-1v11h-9V2zM2 13h9v10l-9-1V13zm11 0h9v11l-9-1V13z" />
                </svg>
                Download for Windows
              </a>

              <a
                href={checkout}
                target="_blank"
                rel="noopener noreferrer"
                {...checkoutTrackingAttributes("gumroad", "hero-mac", "macos")}
                onClick={() => trackEvent("platform_download_cta_clicked", { platform: "macos", location: "hero" })}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-gradient-to-r from-[#111] to-[#222] px-8 py-4 text-lg font-semibold text-white transition-all hover:border-white/20 hover:bg-[#1a1a1a]"
              >
                {/* Apple icon: Font Awesome Free 6.7.2, CC BY 4.0, Fonticons, Inc. https://fontawesome.com/license/free */}
                <svg width="18" height="18" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true">
                  <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                </svg>
                Download for Mac
              </a>

            </div>

            <div className="mt-4 text-sm text-white/70">
              Windows 10/11 · One-time purchase · No subscription
            </div>

            <div className="mt-3 text-sm text-white/60">
              Checkout on Gumroad.
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Using a Mac?{' '}
            <a href="mailto:team.foldora@outlook.com?subject=Foldora%20Mac%20compatibility" className="underline underline-offset-4">
              Check Mac compatibility with support before buying.
            </a>
          </p>

          <div className="mx-auto mt-7 grid max-w-3xl grid-cols-2 gap-2 text-left sm:grid-cols-4">
            {trustItems.map((item) => (
              <div
                key={item.label}
                className="flex min-h-11 items-center gap-2 rounded-md border border-border/70 bg-background/70 px-3 text-sm text-secondary-foreground backdrop-blur"
              >
                <item.icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{item.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          id="illustrative-demo"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mx-auto mt-12 max-w-6xl md:mt-16"
        >
          <InteractiveDemo />
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
