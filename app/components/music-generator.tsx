"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Tone from "tone";

type GeneratorMood = "uplifting" | "dreamy" | "moody" | "cinematic";
type GeneratorGenre = "electronic" | "lofi" | "hiphop" | "ambient";

const moodSettings: Record<
  GeneratorMood,
  { scale: string[]; chords: string[][]; description: string }
> = {
  uplifting: {
    scale: ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5"],
    chords: [
      ["C4", "E4", "G4"],
      ["A3", "C4", "E4"],
      ["F3", "A3", "C4"],
      ["G3", "B3", "D4"],
    ],
    description: "Bright progressions with uplifting arpeggios.",
  },
  dreamy: {
    scale: ["A3", "C4", "D4", "E4", "G4", "A4", "C5", "D5"],
    chords: [
      ["A3", "C4", "E4"],
      ["F3", "A3", "C4"],
      ["D3", "F3", "A3"],
      ["E3", "G3", "B3"],
    ],
    description: "Floating chords with reverb-soaked textures.",
  },
  moody: {
    scale: ["D3", "E3", "F3", "G3", "A3", "C4", "D4", "F4"],
    chords: [
      ["D3", "F3", "A3"],
      ["Bb2", "D3", "F3"],
      ["G2", "Bb2", "D3"],
      ["A2", "C3", "E3"],
    ],
    description: "Minor tonalities with brooding chord changes.",
  },
  cinematic: {
    scale: ["G3", "A3", "B3", "D4", "E4", "G4", "A4", "B4"],
    chords: [
      ["G3", "B3", "D4"],
      ["E3", "G3", "B3"],
      ["C3", "E3", "G3"],
      ["D3", "F#3", "A3"],
    ],
    description: "Swelling pads and dramatic harmonic shifts.",
  },
};

const genreDrums: Record<
  GeneratorGenre,
  Array<{ step: number; kick?: boolean; snare?: boolean; hat?: boolean }>
> = {
  electronic: [
    { step: 0, kick: true, hat: true },
    { step: 2, hat: true },
    { step: 4, kick: true, hat: true },
    { step: 6, hat: true },
    { step: 8, kick: true, snare: true, hat: true },
    { step: 10, hat: true },
    { step: 12, kick: true, hat: true },
    { step: 14, snare: true, hat: true },
  ],
  lofi: [
    { step: 0, kick: true },
    { step: 4, snare: true },
    { step: 6, hat: true },
    { step: 8, kick: true },
    { step: 12, snare: true },
    { step: 14, hat: true },
  ],
  hiphop: [
    { step: 0, kick: true },
    { step: 2, hat: true },
    { step: 4, snare: true },
    { step: 6, hat: true },
    { step: 8, kick: true, hat: true },
    { step: 12, snare: true },
    { step: 14, hat: true },
  ],
  ambient: [
    { step: 0, kick: true },
    { step: 8, snare: true },
  ],
};

const durationOptions = [30, 45, 60] as const;

type DurationOption = (typeof durationOptions)[number];

const durationMap: Record<DurationOption, number> = {
  30: 8,
  45: 12,
  60: 16,
};

type GenerationLog = {
  id: string;
  mood: GeneratorMood;
  genre: GeneratorGenre;
  tempo: number;
  length: DurationOption;
  createdAt: Date;
  url: string;
};

export function MusicGenerator() {
  const [tempo, setTempo] = useState(88);
  const [mood, setMood] = useState<GeneratorMood>("dreamy");
  const [genre, setGenre] = useState<GeneratorGenre>("lofi");
  const [length, setLength] = useState<DurationOption>(45);
  const [status, setStatus] = useState("Ready to compose.");
  const [audioUrl, setAudioUrl] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<GenerationLog[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      Tone.Transport.cancel();
      Tone.Transport.stop();
    };
  }, []);

  const moodInfo = useMemo(() => moodSettings[mood], [mood]);

  const cleanupTone = useCallback((resources: Array<{ dispose?: () => void }>) => {
    resources.forEach((item) => {
      if (item && typeof item.dispose === "function") {
        item.dispose();
      }
    });
    Tone.Transport.cancel();
    Tone.Transport.stop();
  }, []);

  const resetRecorder = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Tone.Transport.cancel();
    Tone.Transport.stop();
  }, []);

  const scheduleMelody = useCallback(
    (scale: string[], bars: number, synth: Tone.PolySynth) => {
      const notes: string[] = [];
      for (let i = 0; i < bars * 8; i++) {
        const shouldRest = Math.random() < 0.2;
        if (shouldRest) {
          notes.push("");
          continue;
        }
        const degree = Math.floor(Math.random() * scale.length);
        notes.push(scale[degree]);
      }

      const sequence = new Tone.Sequence(
        (time, note) => {
          if (note) {
            const duration = Math.random() > 0.7 ? "4n" : "8n";
            synth.triggerAttackRelease(note, duration, time, 0.9);
          }
        },
        notes,
        "8n",
      );
      sequence.start(0);
      return sequence;
    },
    [],
  );

  const scheduleBass = useCallback((chords: string[][], synth: Tone.FMSynth, bars: number) => {
    const events: Array<[number, string]> = [];
    for (let bar = 0; bar < bars; bar++) {
      const chord = chords[bar % chords.length];
      const bassNote = Tone.Frequency(chord[0]).transpose(-12).toNote();
      events.push([bar * Tone.Time("1m").toSeconds(), bassNote]);
    }

    const part = new Tone.Part((time, note) => {
      synth.triggerAttackRelease(note, "1n", time, 0.8);
    }, events);

    part.start(0);
    return part;
  }, []);

  const scheduleChords = useCallback(
    (chords: string[][], synth: Tone.PolySynth, bars: number) => {
      const events: Array<[number, string[]]> = [];

      for (let bar = 0; bar < bars; bar++) {
        const chord = chords[bar % chords.length];
        events.push([bar * Tone.Time("1m").toSeconds(), chord]);
      }

      const part = new Tone.Part((time, chord) => {
        synth.triggerAttackRelease(chord, "1m", time, 0.6);
      }, events);

      part.start(0);
      return part;
    },
    [],
  );

  const scheduleDrums = useCallback((pattern: Array<{ step: number; kick?: boolean; snare?: boolean; hat?: boolean }>, synths: {
    kick: Tone.MembraneSynth;
    snare: Tone.NoiseSynth;
    hat: Tone.MetalSynth;
  }) => {
    const sequence = new Tone.Sequence(
      (time, step) => {
        if (!step) return;
        if (step.kick && synths.kick) {
          synths.kick.triggerAttackRelease("C2", "8n", time, 0.9);
        }
        if (step.snare && synths.snare) {
          synths.snare.triggerAttackRelease("8n", time, 0.4);
        }
        if (step.hat && synths.hat) {
          synths.hat.triggerAttackRelease("32n", time, 0.3);
        }
      },
      [...pattern],
      "16n",
    );

    sequence.start(0);
    return sequence;
  }, []);

  useEffect(() => {
    return () => {
      resetRecorder();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl, resetRecorder]);

  const handleGenerate = useCallback(async () => {
    if (loading) {
      return;
    }
    setLoading(true);
    setStatus("Preparing virtual instruments...");
    setAudioUrl((previous) => {
      if (previous) {
        URL.revokeObjectURL(previous);
      }
      return undefined;
    });

    const disposables: Array<{ dispose?: () => void }> = [];

    try {
      resetRecorder();
      await Tone.start();
      Tone.Transport.cancel();
      Tone.Transport.stop();
      Tone.Transport.bpm.value = tempo;

      const bars = durationMap[length];
      const millisecondsPerBar = Tone.Time("1m").toMilliseconds();
      const durationMs = Math.floor(bars * millisecondsPerBar);

      const recorder = new Tone.Recorder();

      const master = new Tone.Gain(0.9).toDestination();
      master.connect(recorder);
      disposables.push(master);

      const reverb = new Tone.Reverb({ decay: 4, wet: 0.3 });
      const delay = new Tone.FeedbackDelay({ feedback: 0.2, delayTime: "8n", wet: 0.2 });
      master.connect(reverb);
      reverb.connect(master);
      master.connect(delay);
      delay.connect(master);
      disposables.push(reverb, delay);

      const leadSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "triangle" },
        envelope: { attack: 0.04, decay: 0.2, sustain: 0.5, release: 0.8 },
      }).connect(master);

      const padSynth = new Tone.PolySynth(Tone.AMSynth, {
        volume: -8,
      }).connect(master);

      const bassSynth = new Tone.FMSynth({
        modulationIndex: 6,
        envelope: { attack: 0.02, decay: 0.3, sustain: 0.4, release: 0.6 },
        modulation: { type: "square" },
      }).connect(master);

      const kick = new Tone.MembraneSynth({
        pitchDecay: 0.008,
        octaves: 4,
      }).connect(master);
      const snare = new Tone.NoiseSynth({
        noise: { type: "pink" },
        envelope: { attack: 0.001, decay: 0.2, sustain: 0 },
      }).connect(master);
      const hat = new Tone.MetalSynth({
        envelope: { attack: 0.001, decay: 0.1, release: 0.2 },
        harmonicity: 5.1,
        modulationIndex: 32,
        resonance: 8000,
      }).connect(master);
      hat.frequency.value = 200;

      disposables.push(
        leadSynth,
        padSynth,
        bassSynth,
        kick,
        snare,
        hat,
        recorder,
      );

      setStatus("Crafting chord progressions...");
      const chordPart = scheduleChords(moodInfo.chords, padSynth, bars);
      const bassPart = scheduleBass(moodInfo.chords, bassSynth, bars);
      disposables.push(chordPart, bassPart);

      setStatus("Designing melodic phrasing...");
      const melodySequence = scheduleMelody(moodInfo.scale, bars, leadSynth);
      disposables.push(melodySequence);

      setStatus("Programming rhythm and dynamics...");
      const drumSequence = scheduleDrums(genreDrums[genre], {
        kick,
        snare,
        hat,
      });

      if (drumSequence) {
        disposables.push(drumSequence);
      }

      setStatus("Mixing and rendering audio...");
      const recordPromise = recorder.start();
      Tone.Transport.start("+0.1");

      await recordPromise;

      await new Promise<void>((resolve) => {
        timerRef.current = setTimeout(() => {
          resolve();
        }, durationMs + 400);
      });

      const audioBlob = await recorder.stop();
      const objectUrl = URL.createObjectURL(audioBlob);
      setAudioUrl(objectUrl);

      setHistory((prev) => [
        {
          id: crypto.randomUUID(),
          mood,
          genre,
          tempo,
          length,
          createdAt: new Date(),
          url: objectUrl,
        },
        ...prev.slice(0, 4),
      ]);

      setStatus("Generation complete. Press play to listen.");
    } catch (error) {
      console.error(error);
      setStatus("Something went wrong while generating music.");
    } finally {
      resetRecorder();
      cleanupTone(disposables);
      setLoading(false);
    }
  }, [
    cleanupTone,
    genre,
    length,
    loading,
    mood,
    moodInfo.chords,
    moodInfo.scale,
    scheduleBass,
    scheduleChords,
    scheduleDrums,
    scheduleMelody,
    tempo,
    resetRecorder,
  ]);

  const handleStop = useCallback(() => {
    resetRecorder();
    setLoading(false);
    setStatus("Generation cancelled.");
  }, [resetRecorder]);

  return (
    <section className="flex w-full flex-col gap-8 rounded-3xl border border-white/10 bg-white/80 p-8 shadow-2xl shadow-indigo-500/10 backdrop-blur dark:bg-zinc-900/80">
      <div className="flex flex-col gap-3">
        <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-indigo-500">
          Neural composer
          <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
        </p>
        <h2 className="text-4xl font-semibold text-zinc-900 dark:text-white">
          Generate adaptive music with one tap
        </h2>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
          Tailor genre, mood, and pacing to instantly craft production-ready instrumentals. Rendered entirely in-browser using neural-inspired heuristics.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">Mood</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(moodSettings).map(([key, settings]) => (
              <button
                key={key}
                onClick={() => setMood(key as GeneratorMood)}
                className={`group flex-1 rounded-xl border px-3 py-2 text-left transition ${
                  mood === key
                    ? "border-indigo-400 bg-indigo-500/10 text-indigo-500"
                    : "border-zinc-300/60 bg-white/40 text-zinc-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-zinc-700/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:hover:border-indigo-400/60 dark:hover:bg-indigo-500/10"
                }`}
              >
                <span className="text-sm font-semibold capitalize">{key}</span>
                <span className="mt-1 block text-xs opacity-80">{settings.description}</span>
              </button>
            ))}
          </div>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">Genre</span>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(genreDrums) as GeneratorGenre[]).map((item) => (
              <button
                key={item}
                onClick={() => setGenre(item)}
                className={`flex-1 rounded-xl border px-3 py-2 text-left text-sm font-semibold capitalize transition ${
                  genre === item
                    ? "border-indigo-400 bg-indigo-500/10 text-indigo-500"
                    : "border-zinc-300/60 bg-white/40 text-zinc-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-zinc-700/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:hover:border-indigo-400/60 dark:hover:bg-indigo-500/10"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">Tempo (BPM)</span>
          <input
            type="range"
            min={70}
            max={140}
            value={tempo}
            onChange={(event) => setTempo(Number(event.target.value))}
            className="accent-indigo-500"
          />
          <span className="text-sm font-semibold text-indigo-500">{tempo} bpm</span>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">Length</span>
          <div className="flex gap-2">
            {durationOptions.map((option) => (
              <button
                key={option}
                onClick={() => setLength(option)}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  length === option
                    ? "border-indigo-400 bg-indigo-500/10 text-indigo-500"
                    : "border-zinc-300/60 bg-white/40 text-zinc-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-zinc-700/60 dark:bg-zinc-800/40 dark:text-zinc-400 dark:hover:border-indigo-400/60 dark:hover:bg-indigo-500/10"
                }`}
              >
                {option} sec
              </button>
            ))}
          </div>
        </label>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white/60 p-6 shadow-inner dark:border-white/10 dark:bg-zinc-900/40">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-400">Status</p>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{status}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400"
            >
              {loading ? (
                <>
                  <span className="h-2 w-2 animate-ping rounded-full bg-white" />
                  Rendering
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-white" />
                  Generate
                </>
              )}
            </button>
            <button
              onClick={handleStop}
              disabled={!loading}
              className="inline-flex items-center gap-2 rounded-full border border-indigo-300 px-5 py-2 text-sm font-semibold text-indigo-500 transition hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:border-zinc-300 disabled:text-zinc-400"
            >
              Cancel
            </button>
          </div>
        </div>

        {audioUrl ? (
          <div className="flex items-center gap-4 rounded-xl border border-indigo-100 bg-indigo-50/80 p-4 dark:border-indigo-500/40 dark:bg-indigo-500/10">
            <audio controls className="w-full" src={audioUrl} />
            <a
              download={`ai-track-${Date.now()}.webm`}
              href={audioUrl}
              className="rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              Download
            </a>
          </div>
        ) : (
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-indigo-300 text-sm text-indigo-400 dark:border-indigo-500/60 dark:text-indigo-300">
            Audio preview will appear here once generated.
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-indigo-400">
            Recent renders
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/70 p-4 text-sm shadow-sm shadow-indigo-500/10 dark:bg-zinc-900/60"
              >
                <div className="flex items-center justify-between text-xs uppercase tracking-wide text-zinc-400">
                  <span>{entry.genre}</span>
                  <time>{entry.createdAt.toLocaleTimeString()}</time>
                </div>
                <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                  {entry.mood} • {entry.tempo} bpm • {entry.length}s
                </p>
                <audio controls className="w-full" src={entry.url} />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
