import { useState } from "react";
import type { FeatureMcpGuide } from "../types";

export function FeatureMcpGuidePanel({ guide, moduleName }: Readonly<{ guide: FeatureMcpGuide; moduleName: string }>): JSX.Element {
  const [mode, setMode] = useState<"module" | "all">("module");
  const [copied, setCopied] = useState(false);

  const activeConfig = mode === "module" ? guide.moduleConfigJson : guide.globalConfigJson;
  const activeCommand = mode === "module" ? guide.moduleCommand : guide.globalCommand;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeConfig);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      style={{
        marginTop: 16,
        padding: 16,
        borderRadius: 12,
        backgroundColor: "#f8fbf9",
        border: "1px solid #d5e4dc",
        display: "grid",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "grid", gap: 4, flex: "1 1 320px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <svg width="16" height="16" viewBox="0 0 48 48" fill="none" aria-hidden="true" style={{ borderRadius: 4 }}>
              <rect width="48" height="48" rx="10" fill="#2A1E17" />
              <g stroke="#D97757" strokeWidth="3.2" strokeLinecap="round">
                <line x1="24" y1="11" x2="24" y2="37" />
                <line x1="11" y1="24" x2="37" y2="24" />
                <line x1="14.8" y1="14.8" x2="33.2" y2="33.2" />
                <line x1="33.2" y1="14.8" x2="14.8" y2="33.2" />
                <line x1="19" y1="12" x2="29" y2="36" />
                <line x1="29" y1="12" x2="19" y2="36" />
              </g>
              <circle cx="24" cy="24" r="3.5" fill="#F4A282" />
            </svg>
            <strong style={{ fontSize: 13.5, color: "#122b20" }}>
              MCP Server Connected — {moduleName}
            </strong>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 999,
                backgroundColor: "#e6f4ec",
                color: "#17563d",
                border: "1px solid #b9dac8",
              }}
            >
              AI Ready
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "#425d50" }}>
            {guide.overview}
          </p>
        </div>

        <div
          role="group"
          aria-label="MCP connection scope"
          style={{
            display: "inline-flex",
            padding: 3,
            borderRadius: 10,
            backgroundColor: "#e9f2ed",
            border: "1px solid #d1e2d9",
            gap: 2,
          }}
        >
          <button
            type="button"
            onClick={() => setMode("module")}
            style={{
              border: 0,
              borderRadius: 7,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              backgroundColor: mode === "module" ? "#17563d" : "transparent",
              color: mode === "module" ? "#ffffff" : "#2e4d3f",
            }}
          >
            {moduleName} Only
          </button>
          <button
            type="button"
            onClick={() => setMode("all")}
            style={{
              border: 0,
              borderRadius: 7,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              backgroundColor: mode === "all" ? "#17563d" : "transparent",
              color: mode === "all" ? "#ffffff" : "#2e4d3f",
            }}
          >
            Entire OpsCards
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: 12,
          alignItems: "start",
        }}
      >
        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#2d4c3e", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              {mode === "module" ? `Connect Claude / AI to ${moduleName}` : "Connect Claude / AI to Entire OpsCards"}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              style={{
                border: "1px solid #bfd7ca",
                borderRadius: 6,
                backgroundColor: "#ffffff",
                color: "#17563d",
                fontSize: 11.5,
                fontWeight: 700,
                padding: "3px 9px",
                cursor: "pointer",
              }}
            >
              {copied ? "Copied!" : "Copy JSON"}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: "10px 12px",
              borderRadius: 8,
              backgroundColor: "#10211a",
              color: "#d9f2e6",
              fontSize: 12,
              lineHeight: 1.5,
              overflowX: "auto",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            <code>{activeConfig}</code>
          </pre>
          <span style={{ fontSize: 12, color: "#4d675b" }}>
            Run directly: <code style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontWeight: 600, color: "#173e2c" }}>{activeCommand}</code>
          </span>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: "#2d4c3e", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Exposed MCP Tools
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {guide.tools.map((tool) => (
              <code
                key={tool}
                style={{
                  fontSize: 11.5,
                  padding: "4px 8px",
                  borderRadius: 6,
                  backgroundColor: "#ffffff",
                  border: "1px solid #d4e3db",
                  color: "#174734",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                }}
              >
                {tool}
              </code>
            ))}
          </div>
          <span style={{ fontSize: 12, color: "#52695f", marginTop: 2 }}>
            Works with Claude Desktop, Claude Code, Cursor, Windsurf, and Antigravity via stdio JSON-RPC.
          </span>
        </div>
      </div>
    </div>
  );
}
