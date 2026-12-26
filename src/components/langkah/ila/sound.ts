"use client";

import { useSyncExternalStore } from "react";

/** The sounds of a Langkah: files in `public/sounds`, each with its own loudness. */
const SHELL_SOUNDS = ["pick", "put", "right", "wrong", "next", "done"] as const;
/** `open` belongs to the page that shows that every Kelas is open, `arrive` and `gelar-<K>` to that of a new Gelar. */
export type Sound = (typeof SHELL_SOUNDS)[number] | "open" | "arrive" | `gelar-${number}`;

const MUTED_KEY = "suara";

let context: AudioContext | null = null;
const buffers = new Map<Sound, Promise<AudioBuffer | null>>();
const listeners = new Set<() => void>();
let muted: boolean | null = null;

function isMuted(): boolean {
  if (muted === null) {
    try {
      muted = localStorage.getItem(MUTED_KEY) === "mati";
    } catch {
      muted = false; // blocked storage: the choice then lasts until the page is left
    }
  }
  return muted;
}

export function loadSound(sound: Sound): Promise<AudioBuffer | null> {
  const known = buffers.get(sound);
  if (known) return known;
  const audio = context;
  if (!audio || isMuted()) return Promise.resolve(null);
  const loading = fetch(`/sounds/${sound}.wav`)
    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(sound))))
    .then((file) => audio.decodeAudioData(file))
    .catch(() => {
      buffers.delete(sound); // no connection: the next tap tries again, and learning goes on without it
      return null;
    });
  buffers.set(sound, loading);
  return loading;
}

/** Browsers allow sound only after a tap, so this belongs in the handler of one. */
export function wakeSounds(): void {
  if (isMuted() || typeof AudioContext === "undefined") return;
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume();
  for (const sound of SHELL_SOUNDS) void loadSound(sound);
}

/** `rate` above 1 plays it higher. */
export async function playSound(sound: Sound, rate = 1): Promise<void> {
  const asked = performance.now();
  const buffer = await loadSound(sound);
  // A sound that arrives late no longer belongs to what was done
  if (!context || !buffer || isMuted() || performance.now() - asked > 400) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  source.connect(context.destination);
  source.start();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useMuted() {
  const value = useSyncExternalStore(subscribe, isMuted, () => false);
  const toggle = () => {
    muted = !value;
    try {
      localStorage.setItem(MUTED_KEY, muted ? "mati" : "nyala");
    } catch {
      // Blocked storage, see isMuted
    }
    listeners.forEach((listener) => listener());
    if (!muted) {
      wakeSounds();
      void playSound("pick");
    }
  };
  return [value, toggle] as const;
}
