import type { ReactNode } from "react";

export function LegalDoc({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-1 font-sans w-full">
      <article className="flex flex-col gap-6 w-full max-w-3xl mx-auto px-4 py-5 md:py-10 md:px-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal">
            {title}
          </h1>
          {intro && <p className="text-sm text-[#525252]">{intro}</p>}
        </header>
        <div className="flex flex-col gap-6 rounded-lg border border-[#e5e5e5] bg-white px-4 py-5 md:px-8 md:py-8 text-sm leading-7 text-[#333333]">
          {children}
        </div>
      </article>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-bold text-[#111111]">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
