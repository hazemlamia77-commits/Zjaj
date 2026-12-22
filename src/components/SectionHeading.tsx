import Reveal from "./Reveal";

interface SectionHeadingProps {
  kicker: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  align?: "start" | "center";
}

export default function SectionHeading({
  kicker,
  title,
  subtitle,
  dark = false,
  align = "start",
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal className={centered ? "text-center" : ""}>
      <div
        className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}
        aria-hidden="true"
      >
        <span className="h-px w-10 bg-accent" />
        <span className={`text-sm font-semibold tracking-wide ${dark ? "text-accent" : "text-accent-deep"}`}>
          {kicker}
        </span>
        {centered && <span className="h-px w-10 bg-accent" />}
      </div>
      <h2
        className={`mt-4 text-3xl font-bold leading-snug md:text-[2.6rem] md:leading-[1.25] ${
          dark ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 max-w-2xl text-base leading-8 md:text-lg md:leading-9 ${
            centered ? "mx-auto" : ""
          } ${dark ? "text-steel" : "text-steel-dark"}`}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
