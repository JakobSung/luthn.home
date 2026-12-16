import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "./icons";
import type { Locale } from "./site-config";

function Constellation({ active }: { active: number }) {
  return (
    <div className="constellation" aria-hidden="true">
      <svg viewBox="-210 -210 420 420" fill="none" stroke="currentColor" strokeWidth="0.7">
        <circle r="175" strokeDasharray="2 5" opacity=".6" />
        <circle r="148" strokeDasharray="2 6" opacity=".26" />
        <path d="M0 -190v28M0 190v-28M-190 0h28M190 0h-28" />
        <path d="M0 -160V160M-160 0H160" strokeDasharray="2 6" opacity=".32" />
        <ellipse rx="191" ry="84" transform="rotate(23)" opacity=".44" />
        <ellipse rx="184" ry="64" transform="rotate(-6)" strokeDasharray="2 3" opacity=".33" />
      </svg>
      <Image unoptimized src="/worlds/constellation.webp" loading="lazy" alt="" width="760" height="760" />
      <svg className="satellites" viewBox="-210 -210 420 420" fill="none" stroke="currentColor"
        strokeWidth=".7" style={{ transform: `rotate(${active * 42}deg)` }}>
        <ellipse rx="192" ry="70" transform="rotate(-19)" opacity=".82" />
        <path d="M171 78A191 84 23 0 1 -171 -78" opacity=".48" />
        {[[88, -90], [-138, -7], [-127, 90], [124, 106]].map(([cx, cy], i) => (
          <circle key={i} className="satellite" cx={cx} cy={cy} r={i === active ? 5 : 3.5}
            fill="currentColor" style={{ animationDelay: `${i * -1.1}s` }} />
        ))}
        {[[121, 68], [-132, -99], [108, -141]].map(([x, y]) => (
          <g key={x} transform={`translate(${x},${y})`} opacity=".7">
            <path d="M0 -11 10 0 0 11 -10 0zM0 -11V11M-10 0H10" />
            <path d="M0 -11 0 0H-10z" fill="currentColor" opacity=".4" />
          </g>
        ))}
      </svg>
    </div>
  );
}

const symbols = ["layers", "source", "audit", "vault"] as const;

type MemoryProps = {
  locale: Locale;
  copy: {
    principles: ReadonlyArray<readonly [string, string]>;
    principlesLabel: string;
    atlasLabel: string;
    answerKicker: string;
    answerTitle: string;
    answerDescription: string;
  };
};

export function MemoryMap({ locale, copy }: MemoryProps) {
  const [active, setActive] = useState(0);
  const map = useRef<HTMLDialogElement>(null);
  const label = locale === "ko" ? "메모리 구조 보기" : "View memory map";
  return (
    <section className="memory" id="memory" aria-labelledby="atlas-title">
      <div className="wrap memory-layout">
        <div>
          <p className="kicker">{copy.answerKicker}</p>
          <h2 id="atlas-title">{copy.answerTitle}</h2>
          <p className="summary">{copy.answerDescription}</p>
          <div className="principles" role="group" aria-label={copy.principlesLabel}>
            {copy.principles.map(([title, description], i) => (
              <details name="principle" key={title} open={i === 0}
                onToggle={(event) => { if (event.currentTarget.open) setActive(i); }}>
                <summary>
                  <Icon name={symbols[i]} />
                  <span>{title.toLowerCase()}</span>
                  <Icon name="toggle" />
                </summary>
                <p>{description}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="map-view">
          <Constellation active={active} />
          <button type="button" aria-haspopup="dialog" onClick={() => map.current?.showModal()}>
            {label}<Icon name="expand" />
          </button>
        </div>
      </div>
      <dialog className="map-dialog" ref={map} aria-label={label}
        onClick={(event) => { if (event.target === map.current) map.current.close(); }}>
        <button type="button" aria-label={locale === "ko" ? "닫기" : "Close"} onClick={() => map.current?.close()}>
          <Icon name="toggle" />
        </button>
        <Image unoptimized src="/luthn-memory-atlas.png" alt={copy.atlasLabel} width={1672} height={941} loading="lazy" />
      </dialog>
    </section>
  );
}
