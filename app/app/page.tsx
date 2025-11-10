import Link from "next/link";
import { MusicGenerator } from "../components/music-generator";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-200 via-white to-slate-200 text-zinc-900 dark:from-black dark:via-zinc-900 dark:to-indigo-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent)]" />
      <main className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-16 px-6 pb-24 pt-24 sm:px-12 md:px-16 lg:px-24">
        <header className="flex flex-col gap-8">
          <div className="inline-flex items-center gap-3 self-start rounded-full border border-white/40 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-500 shadow-lg shadow-indigo-200/40 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-indigo-300 dark:shadow-none">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            AI Audio Studio
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,3fr)] lg:items-end">
            <div className="flex flex-col gap-6">
              <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl md:text-6xl">
                Compose original soundscapes with our neural music generator.
              </h1>
              <p className="max-w-2xl text-lg text-slate-600 dark:text-slate-300">
                Feed the composer a vibe, genre, and tempo—our hybrid AI synthesis engine builds layered arrangements, mixes them in real-time, and lets you download the finished track without leaving your browser.
              </p>
              <div className="flex flex-wrap gap-3 text-sm font-medium text-slate-500 dark:text-slate-300">
                <span className="rounded-full bg-white/70 px-4 py-2 shadow-sm shadow-indigo-100/40 backdrop-blur dark:bg-white/10 dark:text-indigo-200">
                  Dynamic chord heuristics
                </span>
                <span className="rounded-full bg-white/70 px-4 py-2 shadow-sm shadow-indigo-100/40 backdrop-blur dark:bg-white/10 dark:text-indigo-200">
                  Procedural rhythm synthesis
                </span>
                <span className="rounded-full bg-white/70 px-4 py-2 shadow-sm shadow-indigo-100/40 backdrop-blur dark:bg-white/10 dark:text-indigo-200">
                  Instant WebAudio rendering
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-4 rounded-3xl border border-white/40 bg-white/70 p-6 text-sm shadow-xl shadow-indigo-200/40 backdrop-blur dark:border-white/10 dark:bg-zinc-900/70 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.3em] text-indigo-400">Workflow hints</p>
              <ul className="flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300">
                <li>1. Pick a mood to reframe scale and chord movement.</li>
                <li>2. Dial in tempo and duration to match your scene.</li>
                <li>3. Generate, preview, and download production-ready stems.</li>
              </ul>
              <Link
                href="#studio"
                className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-400/50 transition hover:bg-indigo-600"
              >
                Jump to Studio
              </Link>
            </div>
          </div>
        </header>

        <div id="studio" className="relative">
          <div className="absolute inset-0 -z-10 rounded-[40px] bg-gradient-to-r from-indigo-200/60 via-transparent to-purple-200/40 blur-3xl dark:from-indigo-500/10 dark:via-transparent dark:to-purple-500/10" />
          <MusicGenerator />
        </div>

        <section className="grid gap-8 rounded-3xl border border-white/50 bg-white/70 p-10 shadow-xl shadow-indigo-200/30 backdrop-blur dark:border-white/10 dark:bg-zinc-900/70">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Under the hood</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <article className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-white/80 p-6 text-sm shadow-md shadow-indigo-200/20 dark:border-white/10 dark:bg-white/5">
              <h3 className="text-base font-semibold text-indigo-500">Hybrid tonal engine</h3>
              <p className="text-slate-600 dark:text-slate-300">
                A procedural harmonic model aligns chord progressions with each mood profile, continuously generating evolving voicings across the arrangement.
              </p>
            </article>
            <article className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-white/80 p-6 text-sm shadow-md shadow-indigo-200/20 dark:border-white/10 dark:bg-white/5">
              <h3 className="text-base font-semibold text-indigo-500">Generative rhythmics</h3>
              <p className="text-slate-600 dark:text-slate-300">
                Genre-specific drum grammars combine stochastic accents with humanized playback, keeping each render punchy yet organic.
              </p>
            </article>
            <article className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-white/80 p-6 text-sm shadow-md shadow-indigo-200/20 dark:border-white/10 dark:bg-white/5">
              <h3 className="text-base font-semibold text-indigo-500">Web-native rendering</h3>
              <p className="text-slate-600 dark:text-slate-300">
                Audio is synthesized, mixed, and exported entirely via WebAudio and Tone.js—no backend or external dependencies required.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
