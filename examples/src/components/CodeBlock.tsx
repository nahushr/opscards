import { useState } from "react";

export interface CodeBlockProps {
  code?: string;
  language?: string;
}

export function CodeBlock({ code = "", language = "tsx" }: CodeBlockProps): JSX.Element {
  const [copied, setCopied] = useState(false);
  const safeCode = typeof code === "string" ? code : "// No example code available";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = safeCode;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Simple syntax tokenizer for TSX to highlight imports, keywords, strings, tags
  const renderHighlightedCode = (rawCode: string) => {
    const text = typeof rawCode === "string" ? rawCode : "";
    return text.split("\n").map((line, idx) => {
      return (
        <div key={idx} className="code-line">
          <span className="line-number">{idx + 1}</span>
          <span className="line-content">{line}</span>
        </div>
      );
    });
  };

  return (
    <div className="code-block-container">
      <div className="code-block-header">
        <span className="code-language-tag">{language}</span>
        <button
          type="button"
          className={`copy-code-btn ${copied ? "copied" : ""}`}
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="8" y="8" width="10" height="10" rx="2" />
                <path d="M4 12V4a2 2 0 012-2h8" />
              </svg>
              <span>Copy React Code</span>
            </>
          )}
        </button>
      </div>
      <pre className="code-block-pre">
        <code>{renderHighlightedCode(safeCode)}</code>
      </pre>
    </div>
  );
}
