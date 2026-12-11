import { Check, FolderTree, Layout, Quote, ShieldCheck, Star, Wallet } from "lucide-react";

const samples = [
  {
    topic: "Easy to get started",
    quote: "I just wanted my files in order, without learning another complicated program. Choosing a folder and checking the suggestions felt refreshingly simple.",
    name: "Helen W.",
    initials: "HW",
    icon: Check,
  },
  {
    topic: "Organization that makes sense",
    quote: "The suggested folders helped me see a sensible home for my documents. I liked being able to check the plan before anything moved.",
    name: "Daniel R.",
    initials: "DR",
    icon: FolderTree,
  },
  {
    topic: "Privacy, without the fuss",
    quote: "I feel more comfortable keeping my paperwork on my own computer. Local file analysis was the part that caught my attention.",
    name: "Maya L.",
    initials: "ML",
    icon: ShieldCheck,
  },
  {
    topic: "A clear, considered interface",
    quote: "Seeing the current folders beside the proposed ones makes the next step much easier to understand. It feels calm rather than crowded.",
    name: "Robert J.",
    initials: "RJ",
    icon: Layout,
  },
  {
    topic: "One payment. No subscription.",
    quote: "For a useful desktop tool, I prefer paying once. The $14.99 lifetime license is straightforward, and I don't have another subscription to remember.",
    name: "Sofia M.",
    initials: "SM",
    icon: Wallet,
  },
  {
    topic: "You stay in control",
    quote: "I like being able to look through the suggested folders and names before deciding. Nothing moves until I approve the plan, so I can take my time.",
    name: "James T.",
    initials: "JT",
    icon: Check,
  },
];

const TestimonialsPreviewSection = () => {
  return (
    <section
      id="testimonials-preview"
      aria-labelledby="testimonials-preview-title"
      aria-describedby="testimonials-preview-disclosure"
      className="section-padding relative overflow-hidden border-t border-border bg-background text-foreground"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="container relative max-w-6xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/25 bg-primary/5 px-5 py-4">
          <p id="testimonials-preview-disclosure" className="max-w-2xl text-sm leading-relaxed text-foreground/80">
            <strong className="text-foreground">Sample content for design testing.</strong>{" "}
            All six testimonials and names are fictional placeholders, not real customer reviews.
          </p>
        </div>

        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-readable">A little less digital clutter</p>
          <h2 id="testimonials-preview-title" className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
            Less sorting.<br />
            <span className="text-gradient">More peace of mind.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-foreground/70">A preview of how everyday experiences with Foldora could be presented.</p>
        </div>

        <div className="grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-3">
          {samples.map(({ topic, quote, name, initials, icon: Icon }) => (
            <figure
              key={topic}
              className="relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-primary-readable">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {topic}
                </span>
                <Quote className="h-6 w-6 shrink-0 text-primary/30" aria-hidden="true" />
              </div>
              <div role="img" aria-label="Five gold stars — fictional design sample, not a real rating" className="mb-5 flex gap-1 text-[#D4A017]">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="flex-1 text-base font-medium leading-7 text-foreground">
                <p>“{quote}”</p>
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-border pt-5">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary-readable">{initials}</span>
                <span>
                  <span className="block text-sm font-semibold text-foreground">{name}</span>
                  <span className="mt-1 block text-xs leading-5 text-foreground/65">Fictional sample · not a customer review</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsPreviewSection;
