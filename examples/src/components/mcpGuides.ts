import type { FeatureMcpGuide } from "../types";

export function makeMcpGuide(
  scope: string,
  serverName: string,
  overview: string,
  tools: string[],
): FeatureMcpGuide {
  return {
    scope,
    serverName,
    overview,
    moduleCommand: `npx -y -p @simplishelf/opscards opscards-mcp --scope ${scope}`,
    globalCommand: "npx -y -p @simplishelf/opscards opscards-mcp --scope all",
    moduleConfigJson: JSON.stringify(
      {
        mcpServers: {
          [serverName]: {
            command: "npx",
            args: ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", scope],
          },
        },
      },
      null,
      2,
    ),
    globalConfigJson: JSON.stringify(
      {
        mcpServers: {
          opscards: {
            command: "npx",
            args: ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "all"],
          },
        },
      },
      null,
      2,
    ),
    tools,
  };
}
