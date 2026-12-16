import { useEffect, useRef, useState } from "react";
import type { Locale } from "./site-config";
import { Icon } from "./icons";

export function Command({ value, locale }: { value: string; locale: Locale }) {
  const [result, setResult] = useState("");
  const command = useRef<HTMLElement>(null);
  const ko = locale === "ko";
  const success = ko ? "복사됨" : "Copied";
  const label = ko ? "명령어 복사" : "Copy command";

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(""), 2400);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult(success);
    } catch {
      if (command.current) window.getSelection()?.selectAllChildren(command.current);
      setResult(ko ? "선택한 명령어를 복사하세요" : "Copy the selected text");
    }
  }

  return (
    <div className="command">
      <pre><code ref={command}>{value}</code></pre>
      <button type="button" aria-label={label} title={label} onClick={copy}>
        <Icon name={result === success ? "done" : "copy"} />
      </button>
      <span role="status">{result}</span>
    </div>
  );
}
