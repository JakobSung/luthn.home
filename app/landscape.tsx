import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "./site-config";

const worlds = [
  { id: "eclipse", en: "Eclipse", ko: "일식" },
  { id: "solstice", en: "Solstice", ko: "황혼" },
  { id: "orbit", en: "Orbit", ko: "궤도" },
];

function Crystal({ locale }: { locale: Locale }) {
  const button = useRef<HTMLButtonElement>(null);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const host = button.current;
    const stone = image.current;
    if (!host || !stone) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    Promise.all([import("./crystal-scene"), stone.decode()])
      .then(([{ mountCrystal }]) => {
        if (!disposed) cleanup = mountCrystal(host, stone);
      })
      .catch(() => { /* Leave the server-rendered crystal in place. */ });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  const hint = locale === "ko"
    ? "메모리 결정 회전 · 드래그하거나 좌우 방향키를 누르세요"
    : "Rotate memory crystal · Drag or use the left and right arrow keys";
  return (
    <button className="crystal" ref={button} type="button" disabled aria-label={hint} title={hint}>
      <Image unoptimized loading="eager" ref={image} src="/worlds/relic.webp" alt="" width="500" height="1085" draggable={false} />
    </button>
  );
}

export function Landscape({ locale }: { locale: Locale }) {
  const [world, setWorld] = useState(worlds[0]);
  return (
    <div className="landscape" data-world={world.id}>
      <div className="horizon">
        {worlds.map((w, i) => (
          <picture key={w.id}>
            {i === 0 && (
              <source media="(max-aspect-ratio: 4/5), (max-width: 760px) and (orientation: portrait)" srcSet="/worlds/eclipse-mobile.webp" />
            )}
            <Image unoptimized width={1672} height={941} loading="eager" alt="" className="scenery" data-active={world === w}
              fetchPriority={i === 0 ? "high" : "low"} src={`/worlds/${w.id}.webp`} />
          </picture>
        ))}
        <div className="beam" />
        <Crystal locale={locale} />
      </div>
      <div className="worlds" role="group" aria-label={locale === "ko" ? "풍경 선택" : "Select landscape"}>
        {worlds.map((w) => (
          <button type="button" key={w.id} onClick={() => setWorld(w)}
            aria-pressed={world === w} aria-label={w[locale]} title={w[locale]}>
            <Image unoptimized width={1672} height={941} src={`/worlds/${w.id}.webp`} alt="" fetchPriority="low" />
          </button>
        ))}
      </div>
    </div>
  );
}

// A quiet, slowly shifting open fifth; only create audio after an explicit click.
function createAmbience() {
  const audio = new AudioContext();
  const output = audio.createGain();
  output.gain.value = 0;
  output.connect(audio.destination);
  for (const [pitch, depth] of [[110, 0.15], [164.81, 0.18], [220.4, 0.09], [329.63, 0.05]]) {
    const voice = audio.createOscillator();
    const level = audio.createGain();
    const wave = audio.createOscillator();
    const amount = audio.createGain();
    voice.frequency.value = pitch;
    level.gain.value = depth;
    amount.gain.value = depth * 0.65;
    wave.frequency.value = pitch / 2400;
    wave.connect(amount).connect(level.gain);
    voice.connect(level).connect(output);
    wave.start();
    voice.start();
  }
  return { audio, volume: output.gain };
}

export function Sound({ locale }: { locale: Locale }) {
  const [enabled, setEnabled] = useState(false);
  const ambience = useRef<ReturnType<typeof createAmbience> | null>(null);
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setEnabled(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      void ambience.current?.audio.close();
      ambience.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ambience.current) return;
    const { audio, volume } = ambience.current;
    volume.setTargetAtTime(enabled ? 0.15 : 0, audio.currentTime, enabled ? 0.55 : 0.05);
    if (!enabled) {
      const id = setTimeout(() => void audio.suspend(), 350);
      return () => clearTimeout(id);
    }
  }, [enabled]);

  function toggle() {
    if (!enabled) {
      ambience.current ??= createAmbience();
      void ambience.current.audio.resume();
    }
    setEnabled(!enabled);
  }
  const label = locale === "ko" ? (enabled ? "소리 켜짐" : "소리 꺼짐") : (enabled ? "Sound on" : "Sound off");
  return (
    <button type="button" className="sound" aria-pressed={enabled} onClick={toggle} aria-label={label}>
      <svg viewBox="0 0 24 24" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
        {[2, 6, 13, 21, 11, 6, 2].map((h, i) => (
          <path key={i} d={`M${3 + i * 3} ${12 - h / 2}v${h}`} style={{ animationDelay: `${-i * 0.37}s` }} />
        ))}
      </svg>
      <span>{label}</span>
    </button>
  );
}
