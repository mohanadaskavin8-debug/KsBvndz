export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col justify-between bg-soot px-[var(--pad)] py-8 text-bone">
      <a href={import.meta.env.BASE_URL} className="display text-[22px] leading-[0.8]" style={{ fontVariationSettings: "'wdth' 125", fontWeight: 860 }}>
        KSBVNDZ
      </a>
      <div>
        <h1 className="display text-[clamp(4rem,22vw,18rem)]" style={{ fontVariationSettings: "'wdth' 62", fontWeight: 220 }}>
          404
        </h1>
        <p className="mt-6 max-w-[32ch] text-lead text-pale">This page doesn't exist. The music is on the home page.</p>
        <a
          href={import.meta.env.BASE_URL}
          className="mt-8 inline-flex h-12 items-center bg-bone px-5 text-meta font-semibold text-soot transition-colors hover:bg-white"
        >
          Go to the home page
        </a>
      </div>
      <span />
    </main>
  );
}
