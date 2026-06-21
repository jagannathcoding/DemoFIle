import { Link } from "react-router-dom";

function AuthShell({ title, subtitle, altLabel, altTo, altText, children }) {
  return (
    <div className="grid-lines min-h-screen px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-glow lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden bg-ink p-10 text-sand lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(249,115,22,0.35),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(20,184,166,0.28),_transparent_28%)]" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/20 px-4 py-1 text-xs uppercase tracking-[0.35em] text-sand/70">
              SkyVault
            </span>
            <h1 className="mt-8 max-w-md font-display text-5xl leading-tight">
              Share files with polished control, not chaos.
            </h1>
            <p className="mt-5 max-w-lg text-base text-sand/75">
              Upload, preview, organize, and distribute files through secure links with expiry windows
              and password gates.
            </p>
          </div>
          <div className="relative grid gap-4 text-sm text-sand/75">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              Links can expire automatically.
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              Image, PDF, text, and video previews work out of the box.
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center bg-sand px-6 py-10">
          <div className="w-full max-w-md animate-floatIn">
            <div className="mb-8">
              <h2 className="font-display text-4xl text-ink">{title}</h2>
              <p className="mt-3 text-sm text-ink/70">{subtitle}</p>
            </div>
            {children}
            <p className="mt-6 text-sm text-ink/70">
              {altText}{" "}
              <Link className="font-semibold text-lagoon hover:text-ember" to={altTo}>
                {altLabel}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AuthShell;

