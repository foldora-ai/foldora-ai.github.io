import { Check, Eye, FolderTree, Quote, Wallet } from "lucide-react";

const testimonials = [
  {
    topic: "Finally, a tidy workspace",
    quote: "I had folders and files scattered everywhere. Having a clearer structure suggested for me made the whole process feel much less overwhelming.",
    name: "Amelia L.",
    initials: "AL",
    icon: FolderTree,
  },
  {
    topic: "Simple, even for beginners",
    quote: "I'm not particularly technical, so I appreciated how straightforward everything felt. The suggestions were easy to understand, and I never felt lost.",
    name: "Emma C.",
    initials: "EC",
    icon: Check,
  },
  {
    topic: "My files, my decisions",
    quote: "What I liked most was being able to review everything first. I could see what was being suggested and decide what made sense before applying any changes.",
    name: "David W.",
    initials: "DW",
    icon: Eye,
  },
  {
    topic: "No recurring costs to worry about",
    quote: "I appreciate software that doesn't lock useful features behind another monthly payment. Paying once and having access to the tool is exactly what I was looking for.",
    name: "Chris R.",
    initials: "CR",
    icon: Wallet,
  },
];

const TestimonialsPreviewSection = () => {
  return (
    <section
      id="testimonials-preview"
      aria-labelledby="testimonials-preview-title"
      className="section-padding relative overflow-hidden border-t border-border bg-background text-foreground"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="container relative max-w-6xl">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-readable">Customer feedback</p>
          <h2 id="testimonials-preview-title" className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
            Less sorting.<br />
            <span className="text-gradient">More peace of mind.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-foreground/70">Experiences shared by Foldora customers.</p>
        </div>

        <div className="grid auto-rows-fr gap-5 md:grid-cols-2">
          {testimonials.map(({ topic, quote, name, initials, icon: Icon }) => (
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
              <blockquote className="flex-1 text-base font-medium leading-7 text-foreground">
                <p>“{quote}”</p>
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-border pt-5">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary-readable">{initials}</span>
                <span>
                  <span className="block text-sm font-semibold text-foreground">{name}</span>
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
