"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { githubUrl, localeSeo, siteUrl, type Locale } from "./site-config";

import { Command } from "./command";
import { Icon } from "./icons";
import { Landscape, Sound } from "./landscape";
import { MemoryMap } from "./memory-map";

const copy = {
  en: {
    languageLabel: "Choose language",
    githubLabel: "Open Luthn on GitHub",
    hero: ["Safe Context", "for Agents"],
    atlasLabel:
      "Luthn secure shared memory architecture for AI agents: approved context, external sources, audit, and a separate encrypted vault.",
    principlesLabel: "Why Luthn",
    answerKicker: "WHY LUTHN",
    answerTitle: "A secure shared memory layer for AI agents.",
    answerDescription:
      "Luthn keeps approved context available across agents, while audit and an encrypted vault protect what should stay private.",
    principles: [
      ["SHARED MEMORY", "Stop repeating yourself. Approved context stays available across agents."],
      ["EXTERNAL SOURCES", "Context is scattered. Luthn gathers useful signals from messengers, documents, and mail."],
      ["AUDIT", "Sharing needs a check. Audit decides what may cross into shared memory."],
      ["VAULT", "Sensitive data stays out of agent memory. It is encrypted and stored separately."],
    ],
    quickStart: {
      eyebrow: "HOW TO",
      heroCta: "Get started",
      title: "Run Luthn.",
      description: "Install. Check. Connect.",
      installTitle: "Install Luthn.",
      installCommand: "curl -fsSL https://raw.githubusercontent.com/JakobSung/Luthn/main/scripts/install.sh | bash -s -- --channel stable",
      installNote: "macOS / Linux · Docker required",
      verifyTitle: "Make sure it is ready.",
      verifyCommand: "luthn status",
      verifyNote: "Open the console at http://127.0.0.1:8080",
      extraTitle: "Add agent.",
      extraCommand: "luthn connect codex\nluthn connection status codex\n\nluthn connect claude\nluthn connection status claude",
      extraNote: "Run after Luthn is ready. Agent connection is a separate step.",
      windowsLabel: "Windows",
      windowsTitle: "Install with PowerShell",
      windowsCommand: "$installer = Join-Path ([IO.Path]::GetTempPath()) \"luthn-install.ps1\"\nirm https://raw.githubusercontent.com/JakobSung/Luthn/main/scripts/install.ps1 -OutFile $installer\npwsh -NoProfile -File $installer -Channel stable\nRemove-Item -LiteralPath $installer",
      windowsNote: "Requires PowerShell 7.4+ and Docker Desktop in Linux container mode.",
    },
    footer: "Safe Context for Agents.",
  },
  ko: {
    languageLabel: "언어 선택",
    githubLabel: "GitHub에서 Luthn 열기",
    hero: ["AI 에이전트를 위한", "안전한 공유 메모리"],
    atlasLabel: "여러 AI agent, 외부 소스, 감사, 별도 암호화 vault로 구성된 Luthn 공유 메모리 구조",
    principlesLabel: "Luthn이 필요한 이유",
    answerKicker: "WHY LUTHN",
    answerTitle: "AI 에이전트를 위한 안전한 공유 메모리.",
    answerDescription:
      "Luthn은 승인된 맥락만 여러 agent에 공유하고, 감사와 암호화 vault로 민감한 데이터는 분리합니다.",
    principles: [
      ["SHARED MEMORY", "같은 맥락을 반복해서 설명하지 않아도 됩니다. 승인된 맥락을 여러 agent가 공유합니다."],
      ["EXTERNAL SOURCES", "정보가 여러 도구에 흩어져도 됩니다. 메신저·문서·메일의 필요한 맥락을 안전하게 모읍니다."],
      ["AUDIT", "공유 전에 판단합니다. 어떤 메모리가 shared memory로 넘어갈지 감사하고 결정합니다."],
      ["VAULT", "민감한 데이터는 agent memory가 되지 않습니다. 별도로 암호화해 보관합니다."],
    ],
    quickStart: {
      eyebrow: "HOW TO",
      heroCta: "시작하기",
      title: "Luthn 실행하기.",
      description: "설치. 확인. 연결.",
      installTitle: "Luthn 설치하기.",
      installCommand: "curl -fsSL https://raw.githubusercontent.com/JakobSung/Luthn/main/scripts/install.sh | bash -s -- --channel stable",
      installNote: "macOS / Linux · Docker 필요",
      verifyTitle: "준비 상태 확인하기.",
      verifyCommand: "luthn status",
      verifyNote: "http://127.0.0.1:8080에서 console을 엽니다.",
      extraTitle: "Agent 연결하기.",
      extraCommand: "luthn connect codex\nluthn connection status codex\n\nluthn connect claude\nluthn connection status claude",
      extraNote: "Luthn이 준비된 다음 실행합니다. Agent 연결은 별도 단계입니다.",
      windowsLabel: "Windows",
      windowsTitle: "PowerShell로 설치하기",
      windowsCommand: "$installer = Join-Path ([IO.Path]::GetTempPath()) \"luthn-install.ps1\"\nirm https://raw.githubusercontent.com/JakobSung/Luthn/main/scripts/install.ps1 -OutFile $installer\npwsh -NoProfile -File $installer -Channel stable\nRemove-Item -LiteralPath $installer",
      windowsNote: "PowerShell 7.4 이상과 Linux container mode의 Docker Desktop이 필요합니다.",
    },
    footer: "Safe Context for Agents.",
  },
} as const;

type HomePageProps = {
  initialLocale: Locale;
  canonicalPath: string;
};

function LuthnWordmark({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <Image unoptimized
      className={`luthn-wordmark ${className}`}
      src="/brand/luthn-wordmark-white.svg"
      alt={decorative ? "" : "Luthn"}
      width={1223}
      height={356}
    />
  );
}

function GitHubIcon({ size = 20 }: { size?: number }) {
  return <Image unoptimized className="github-mark" src="/github-mark.png" alt="" width={size} height={size} />;
}

function QuickStart({ locale }: { locale: Locale }) {
  const [windows, setWindows] = useState(false);
  const [agent, setAgent] = useState(0);
  const c = copy[locale].quickStart;
  const agents = ["Codex", "Claude"];
  return (
    <section className="quick-start-section wrap" id="quick-start" aria-labelledby="quick-start-title">
      <div className="guide-header">
        <div>
          <p className="kicker">{c.eyebrow}</p>
          <h2 id="quick-start-title">{c.title}</h2>
          <p className="summary">{c.description}</p>
        </div>
        <div className="switch" role="group" aria-label={locale === "ko" ? "운영체제" : "Operating system"}>
          <button type="button" aria-pressed={!windows} onClick={() => setWindows(false)}>macOS / Linux</button>
          <button type="button" aria-pressed={windows} onClick={() => setWindows(true)}>{c.windowsLabel}</button>
        </div>
      </div>
      <ol className="steps">
        <li>
          <h3>{windows ? c.windowsTitle : c.installTitle}</h3>
          <div hidden={windows}>
            <Command value={c.installCommand} locale={locale} />
            <p>{c.installNote}</p>
          </div>
          <div hidden={!windows}>
            <Command value={c.windowsCommand} locale={locale} />
            <p>{c.windowsNote}</p>
          </div>
        </li>
        <li>
          <h3>{c.verifyTitle}</h3>
          <div>
            <Command value={c.verifyCommand} locale={locale} />
            <p>{c.verifyNote}</p>
          </div>
        </li>
        <li>
          <h3>{c.extraTitle}</h3>
          <div>
            <div className="switch" role="group" aria-label={locale === "ko" ? "에이전트" : "Agent"}>
              {agents.map((name, i) => (
                <button type="button" key={name} aria-pressed={agent === i} onClick={() => setAgent(i)}>{name}</button>
              ))}
            </div>
            {c.extraCommand.split("\n\n").map((commands, i) => (
              <div hidden={agent !== i} key={agents[i]}>
                {commands.split("\n").map((line) => <Command key={line} value={line} locale={locale} />)}
              </div>
            ))}
            <p>{c.extraNote}</p>
          </div>
        </li>
      </ol>
    </section>
  );
}

export default function HomePage({ initialLocale, canonicalPath }: HomePageProps) {
  const locale = initialLocale;
  const c = copy[locale];
  const pageUrl = canonicalPath === "/" ? siteUrl : `${siteUrl}${canonicalPath}`;
  const seo = localeSeo[locale];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Luthn",
        inLanguage: locale,
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: seo.title,
        description: seo.description,
        inLanguage: locale,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": `${siteUrl}/#software` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#software`,
        name: "Luthn",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "macOS, Linux, Windows",
        description: seo.description,
        featureList: c.principles.map(([title, description]) => `${title}: ${description}`),
        url: siteUrl,
        codeRepository: githubUrl,
        license: "https://www.gnu.org/licenses/agpl-3.0.html",
        provider: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "awes",
        email: "contact@awes.it.kr",
        url: siteUrl,
        sameAs: [githubUrl],
      },
    ],
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const chooseLocale = (nextLocale: Locale) => {
    window.location.assign(nextLocale === "en" ? "/" : "/ko");
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <a className="skip-link" href="#main-content">{locale === "ko" ? "본문으로 건너뛰기" : "Skip to content"}</a>

      <div className={`home-shell locale-${locale}`} lang={locale}>
        <header className="home-header">
          <a className="home-brand" href="#top" aria-label="Luthn home">
            <LuthnWordmark className="home-brand-wordmark" decorative />
          </a>

          <div className="home-header-actions">
            <Sound locale={locale} />
            <div className="language-switcher" aria-label={c.languageLabel} role="group">
              <button className={locale === "en" ? "language-active" : ""} type="button" onClick={() => chooseLocale("en")} aria-pressed={locale === "en"}>EN</button>
              <span aria-hidden="true">/</span>
              <button className={locale === "ko" ? "language-active" : ""} type="button" onClick={() => chooseLocale("ko")} aria-pressed={locale === "ko"}>KR</button>
            </div>
            <a className="github-icon-button" href={githubUrl} target="_blank" rel="noreferrer" aria-label={c.githubLabel} title={c.githubLabel}>
              <GitHubIcon size={20} /><span>GitHub</span><Icon name="arrow" />
            </a>
          </div>
        </header>

        <main id="main-content">
          <section className="home-hero" id="top" aria-labelledby="hero-title">
            <Landscape locale={locale} />
            <div className="hero-copy">
              <h1 id="hero-title" aria-label={c.hero.join(" ")}>
                {c.hero[0]}<br />{c.hero[1]}
              </h1>
              <p>{locale === "ko" ? "승인된 맥락만 공유하고, 민감한 정보는 따로 보관합니다." : c.answerTitle}</p>
              <a className="cta" href="#quick-start">{c.quickStart.heroCta}<Icon name="arrow" /></a>
            </div>
            <a className="explore" href="#memory" aria-label={c.principlesLabel}>
              <Icon name="down" /><span>{locale === "ko" ? "아래로 스크롤" : "Scroll to explore"}</span>
            </a>
          </section>
          <MemoryMap locale={locale} copy={c} />
          <QuickStart locale={locale} />
        </main>
        <footer className="home-footer wrap">
          <LuthnWordmark className="home-footer-wordmark" />
          <p>{c.footer}</p>
          <a className="contact" href="mailto:contact@awes.it.kr">contact@awes.it.kr<Icon name="arrow" /></a>
          <a className="top" href="#top" aria-label={locale === "ko" ? "맨 위로" : "Back to top"}>
            <Icon name="down" />
          </a>
        </footer>
      </div>
    </>
  );
}
