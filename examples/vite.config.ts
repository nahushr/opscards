import { defineConfig, loadEnv, type Plugin } from "vite";
import { readFile } from "node:fs/promises";
import type { Plugin as EsbuildPlugin } from "esbuild";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

type QaResponse = {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
};

async function readJsonBody(request: unknown): Promise<Record<string, unknown>> {
  let body = "";
  for await (const chunk of request as AsyncIterable<Uint8Array | string>) {
    body += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
  }
  const parsed: unknown = JSON.parse(body || "{}");
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Expected a JSON object.");
  }
  return parsed as Record<string, unknown>;
}

function respondJson(response: QaResponse, status: number, payload: Record<string, unknown>): void {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store, private");
  response.end(JSON.stringify(payload));
}

const patchEmptyMuiChartGroupStyles = (source: string): string =>
  source.replace(
    /((?:const|export const)\s+(?:PieArcPlotRoot|PieArcLabelPlotRoot|ScatterPlotRoot)\s*=\s*styled\('g',\s*\{[\s\S]*?\}\))\(\);/g,
    "$1({});",
  );

const isMuiChartsSource = (id: string): boolean =>
  /[\\/]node_modules[\\/]@mui[\\/]x-charts[\\/]/.test(id);

const muiChartsStyleCompatibility: Plugin = {
  name: "opscards-mui-charts-empty-svg-group-styles",
  enforce: "pre",
  transform(source, id) {
    if (!isMuiChartsSource(id)) return null;
    const patched = patchEmptyMuiChartGroupStyles(source);
    return patched === source ? null : { code: patched, map: null };
  },
};

const muiChartsOptimizeDepsCompatibility: EsbuildPlugin = {
  name: "opscards-mui-charts-empty-svg-group-styles",
  setup(build) {
    build.onLoad(
      { filter: /[\\/]@mui[\\/]x-charts[\\/].*\.m?js$/ },
      async ({ path }) => {
        const source = await readFile(path, "utf8");
        const patched = patchEmptyMuiChartGroupStyles(source);
        return patched === source ? undefined : { contents: patched, loader: "js" };
      },
    );
  },
};

export default defineConfig(({ mode }) => {
  const exampleRoot = decodeURIComponent(new URL(".", import.meta.url).pathname);
  const qaCredentials = loadEnv(mode, exampleRoot, "OPSCARDS_QA_");
  const localPaymentQaConfig: Plugin = {
    name: "opscards-local-payment-qa-config",
    apply: "serve" as const,
    configureServer(server) {
      const testProviderCredentials = (provider: "paypal" | "razorpay", request: unknown, response: QaResponse) => {
        const qaRequest = request as {
          method?: string;
          socket?: { remoteAddress?: string };
        };
        const remoteAddress = qaRequest.socket?.remoteAddress ?? "";
        const isLoopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);
        if (!isLoopback) {
          respondJson(response, 403, { message: "QA checks are available only from this machine." });
          return;
        }
        if (qaRequest.method !== "POST") {
          response.setHeader("Allow", "POST");
          respondJson(response, 405, { message: "Use POST to test QA credentials." });
          return;
        }

        void (async () => {
          try {
            const body = await readJsonBody(request);
            if (provider === "paypal") {
              const clientId = typeof body.clientId === "string" ? body.clientId.trim() : "";
              const clientSecret = typeof body.clientSecret === "string" ? body.clientSecret : "";
              const baseUrl = typeof body.apiBaseUrl === "string" && body.apiBaseUrl.trim()
                ? body.apiBaseUrl.trim().replace(/\/+$/, "")
                : "https://api-m.sandbox.paypal.com";
              let endpoint: URL;
              try {
                endpoint = new URL(baseUrl);
              } catch {
                respondJson(response, 400, { message: "Enter a valid PayPal sandbox API URL." });
                return;
              }
              if (!clientId || !clientSecret) {
                respondJson(response, 400, { message: "PayPal client ID and secret are required." });
                return;
              }
              if (body.environment !== "sandbox" || endpoint.protocol !== "https:" || !endpoint.hostname.includes("sandbox") || !endpoint.hostname.endsWith("paypal.com")) {
                respondJson(response, 400, { message: "The local QA check accepts PayPal sandbox URLs only." });
                return;
              }

              const providerResponse = await fetch(`${baseUrl}/v1/oauth2/token`, {
                method: "POST",
                headers: {
                  Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
                  "Content-Type": "application/x-www-form-urlencoded",
                },
                body: "grant_type=client_credentials",
              });
              if (!providerResponse.ok) {
                respondJson(response, 401, { message: "PayPal sandbox rejected these client credentials." });
                return;
              }
              respondJson(response, 200, { message: "PayPal sandbox credentials verified." });
              return;
            }

            const keyId = typeof body.keyId === "string" ? body.keyId.trim() : "";
            const keySecret = typeof body.keySecret === "string" ? body.keySecret : "";
            if (!keyId || !keySecret) {
              respondJson(response, 400, { message: "Razorpay key ID and key secret are required." });
              return;
            }
            if (body.environment !== "test") {
              respondJson(response, 400, { message: "The local QA check accepts Razorpay test keys only." });
              return;
            }

            const providerResponse = await fetch("https://api.razorpay.com/v1/payments?count=1", {
              headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
            });
            if (!providerResponse.ok) {
              respondJson(response, 401, { message: "Razorpay rejected these test credentials." });
              return;
            }
            respondJson(response, 200, { message: "Razorpay test credentials verified." });
          } catch {
            respondJson(response, 502, { message: `Could not reach ${provider === "paypal" ? "PayPal sandbox" : "Razorpay"} from the local QA server.` });
          }
        })();
      };

      server.middlewares.use("/__qa/payment-gateway-config", (request, response) => {
        const qaRequest = request as typeof request & {
          method?: string;
          socket?: { remoteAddress?: string };
        };
        const remoteAddress = qaRequest.socket?.remoteAddress ?? "";
        const isLoopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);
        if (!isLoopback) {
          response.statusCode = 403;
          response.end();
          return;
        }
        if (qaRequest.method !== "GET") {
          response.statusCode = 405;
          response.setHeader("Allow", "GET");
          response.end();
          return;
        }

        response.statusCode = 200;
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Cache-Control", "no-store, private");
        response.end(JSON.stringify({
          googlePay: {
            merchantId: "TEST",
            gateway: "example",
            gatewayMerchantId: "exampleGatewayMerchantId",
            environment: "TEST",
            countryCode: "US",
            currencyCode: "USD",
          },
          paypal: {
            clientId: qaCredentials.OPSCARDS_QA_PAYPAL_CLIENT_ID ?? "",
            clientSecret: qaCredentials.OPSCARDS_QA_PAYPAL_CLIENT_SECRET ?? "",
            webhookId: "",
            environment: "sandbox",
            apiBaseUrl: qaCredentials.OPSCARDS_QA_PAYPAL_API_BASE_URL ?? "https://api-m.sandbox.paypal.com",
          },
          razorpay: {
            keyId: qaCredentials.OPSCARDS_QA_RAZORPAY_KEY_ID ?? "",
            keySecret: qaCredentials.OPSCARDS_QA_RAZORPAY_KEY_SECRET ?? "",
            merchantId: qaCredentials.OPSCARDS_QA_RAZORPAY_MERCHANT_ID ?? "",
            webhookSecret: "",
            environment: "test",
          },
        }));
      });
      server.middlewares.use("/__qa/payment-gateway-test/paypal", (request, response) => {
        testProviderCredentials("paypal", request, response);
      });
      server.middlewares.use("/__qa/payment-gateway-test/razorpay", (request, response) => {
        testProviderCredentials("razorpay", request, response);
      });
    },
  };

  const shippoEstimateProxy = {
    "/__figural": {
      target: "https://api.figural.com",
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/__figural/, ""),
    },
    "/__shippo_estimates": {
      target: "https://api.goshippo.com",
      changeOrigin: true,
      rewrite: () => "/v2/estimates",
    },
  };

  return {
    plugins: [muiChartsStyleCompatibility, react(), tailwindcss(), localPaymentQaConfig],
    server: { proxy: shippoEstimateProxy },
    preview: { proxy: shippoEstimateProxy },
    base: "/",
    optimizeDeps: {
      esbuildOptions: {
        plugins: [muiChartsOptimizeDepsCompatibility],
      },
      include: [
        "@emotion/react",
        "@emotion/styled",
        "@mui/material",
        "@mui/material/styles",
        "@mui/material/Popper",
        "@mui/icons-material",
        "@mui/x-charts",
        "@mui/x-data-grid",
      ],
    },
    resolve: {
      dedupe: ["react", "react-dom", "@mui/material", "@emotion/react", "@emotion/styled", "@mui/x-data-grid"],
      alias: {
        "@simplishelf/opscards/style.css": decodeURIComponent(new URL("../dist/style.css", import.meta.url).pathname),
        "@simplishelf/opscards/polyform-ui": decodeURIComponent(new URL("../dist/polyform-ui.js", import.meta.url).pathname),
        "@simplishelf/opscards": decodeURIComponent(new URL("../src/index.ts", import.meta.url).pathname),
        "react-native": decodeURIComponent(new URL("./src/utils/reactNativeShim.tsx", import.meta.url).pathname),
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  };
});
