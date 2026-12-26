import { paddlePrimaryVisible } from "@/lib/paddleCheckout";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

import demoVideo from "../assets/foldora-demo.mp4";
import demoImg from "../assets/foldora-demo.png";
import { primaryCheckoutTrackingAttributes, primaryCheckoutUrl, product } from "@/config/product";

const DemoSection = () => {
  const [videoFailed, setVideoFailed] = useState(false);
  const checkout = primaryCheckoutUrl("homepage", "demo-section");

  return (
    <section id="demo" className="scroll-mt-20 border-y border-border/60 py-14 md:py-20">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold leading-tight text-foreground md:text-5xl">
            See the preview and completion screens.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            Follow a file from its current folder to its suggested destination in the preview. The recording ends with Foldora's completion message.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-5xl md:mt-10">
          <div className="relative aspect-video overflow-hidden rounded-lg border border-primary/20 bg-black shadow-2xl">
            {videoFailed ? (
              <div className="relative h-full w-full">
                <img
                  src={demoImg}
                  alt="Foldora showing the current file structure beside its proposed organized structure"
                  width="1902"
                  height="918"
                  className="h-full w-full object-contain"
                />
                <div className="absolute inset-x-0 bottom-0 bg-black/85 px-4 py-3 text-center text-sm text-white">
                  The video could not load. This real Foldora preview shows the current and proposed folder structures before changes are applied.
                </div>
              </div>
            ) : (
              <>
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={demoImg}
                  width="1280"
                  height="720"
                  aria-label="Foldora AI organizing messy files and previewing the proposed structure"
                  aria-describedby="foldora-demo-description"
                  onError={(event) => {
                    if (event.currentTarget.error) setVideoFailed(true);
                  }}
                  className="h-full w-full object-contain"
                >
                  <source src={demoVideo} type="video/mp4" />
                  Your browser cannot play this video. The Foldora product screenshot remains available as a preview.
                </video>
              </>
            )}
          </div>
        </div>

        <p
          id="foldora-demo-description"
          className="mx-auto mt-3 max-w-2xl text-center text-sm leading-6 text-muted-foreground"
        >
          Existing app recording. It does not establish file-content integrity or demonstrate an undo being performed. Processing time depends on your files and system.
        </p>

        <div className="mt-6 flex justify-center">
          <a
            href={checkout}
            target={paddlePrimaryVisible ? undefined : "_blank"}
            rel="noopener noreferrer"
            {...primaryCheckoutTrackingAttributes("demo-section")}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
          >
            Buy Foldora — {product.price.display} once
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default DemoSection;
