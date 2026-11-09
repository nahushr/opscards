import React, { useEffect, useMemo, useRef, useState } from "react";
import { Platform, Text, View } from "react-native";
import { HtmlRenderer } from "../Content/HtmlRenderer";

export type WebsiteProjectFile = {
  path: string;
  content: string;
  contentEncoding?: "UTF-8" | "BASE64";
  contentType?: string;
};

export type WebsiteProject = {
  folders?: string[];
  files: WebsiteProjectFile[];
};

export type WebsiteProjectNavigationTarget =
  | "home"
  | "catalog"
  | "cart"
  | "favourites"
  | "addresses"
  | "payment-book"
  | "orders"
  | "checkout"
  | "review"
  | "payment"
  | "product";

export type WebsiteProjectRendererProps = {
  project?: WebsiteProject | null;
  fallbackHtml?: string;
  themeColor?: string;
  themeMode?: "system" | "light" | "dark";
  onNavigate?: (
    target: WebsiteProjectNavigationTarget,
    productId?: number,
  ) => void;
};

const INDEX_PATH = "index.html";
const FRAME_MESSAGE_TYPE = "simplishelf-website-project-navigation";
const ROUTE_TARGETS = new Set<WebsiteProjectNavigationTarget>([
  "home",
  "catalog",
  "cart",
  "favourites",
  "addresses",
  "payment-book",
  "orders",
  "checkout",
  "review",
  "payment",
  "product",
]);
const ROUTE_PATHS: Record<WebsiteProjectNavigationTarget, string[]> = {
  home: ["/", "/home", "/index.html"],
  catalog: ["/products", "/catalog", "/shop"],
  cart: ["/cart"],
  favourites: ["/favourites", "/favorites"],
  addresses: ["/addresses"],
  "payment-book": ["/payment-book", "/payments"],
  orders: ["/orders"],
  checkout: ["/checkout"],
  review: ["/review"],
  payment: ["/payment"],
  product: [],
};

const normalizeProjectPath = (path: string): string =>
  path
    .replace(/\\/g, "/")
    .split("/")
    .filter((part) => part && part !== ".")
    .join("/");

const resolveProjectPath = (
  reference: string,
  fromPath: string,
): string | null => {
  const value = reference.trim();
  if (
    !value ||
    value.startsWith("#") ||
    /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)
  ) {
    return null;
  }
  const suffixIndex = value.search(/[?#]/);
  const sourcePath = (suffixIndex < 0 ? value : value.slice(0, suffixIndex))
    .replace(/\\/g, "/")
    .replace(/^\//, "");
  let decodedPath = sourcePath;
  try {
    decodedPath = decodeURIComponent(sourcePath);
  } catch {
    return null;
  }
  const segments = value.startsWith("/")
    ? []
    : normalizeProjectPath(fromPath).split("/").slice(0, -1);
  for (const segment of decodedPath.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") {
      if (segments.length === 0) return null;
      segments.pop();
      continue;
    }
    segments.push(segment);
  }
  return segments.join("/");
};

const getContent = (file: WebsiteProjectFile): string => {
  if (file.contentEncoding !== "BASE64") return file.content;
  const binary = globalThis.atob(file.content);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const getDataUrl = (file: WebsiteProjectFile): string => {
  const contentType = file.contentType || "application/octet-stream";
  if (file.contentEncoding === "BASE64") {
    return `data:${contentType};base64,${file.content}`;
  }
  return `data:${contentType};charset=utf-8,${encodeURIComponent(file.content)}`;
};

const getThemeColor = (value?: string): string =>
  value && /^#[0-9a-f]{6}$/i.test(value) ? value : "#127c78";

const rewriteCssAssets = (
  css: string,
  cssPath: string,
  files: Map<string, WebsiteProjectFile>,
): string =>
  css.replace(/url\(\s*(['"]?)([^)'\"]+)\1\s*\)/gi, (match, _quote, source) => {
    const assetPath = resolveProjectPath(String(source), cssPath);
    const asset = assetPath ? files.get(assetPath) : undefined;
    return asset ? `url("${getDataUrl(asset)}")` : match;
  });

const inlineStylesheet = (
  cssPath: string,
  files: Map<string, WebsiteProjectFile>,
  visited = new Set<string>(),
): string => {
  if (visited.has(cssPath)) return "";
  visited.add(cssPath);
  const cssFile = files.get(cssPath);
  if (!cssFile) return "";
  let css = getContent(cssFile);
  css = css.replace(
    /@import\s+(?:url\()?\s*(['"])([^'"]+)\1\s*\)?\s*([^;]*);/gi,
    (match, _quote, source, media) => {
      const importedPath = resolveProjectPath(String(source), cssPath);
      const importedFile = importedPath ? files.get(importedPath) : undefined;
      if (!importedPath || !importedFile) return match;
      const importedCss = inlineStylesheet(importedPath, files, new Set(visited));
      const mediaQuery = String(media).trim();
      return mediaQuery ? `@media ${mediaQuery}{${importedCss}}` : importedCss;
    },
  );
  return rewriteCssAssets(css, cssPath, files);
};

const buildWebsiteProjectDocument = (
  project: WebsiteProject,
  entryPath: string,
  themeColor: string,
  themeMode: "system" | "light" | "dark",
): string => {
  const files = new Map(
    project.files.map((file) => [normalizeProjectPath(file.path), file]),
  );
  const entry = files.get(normalizeProjectPath(entryPath));
  if (!entry) {
    return "<!doctype html><html><body><main><h1>This website page is unavailable.</h1></main></body></html>";
  }

  let html = getContent(entry);
  if (!/<html\b/i.test(html)) {
    html = `<!doctype html><html><head></head><body>${html}</body></html>`;
  }

  const htmlPaths = [...files.keys()].filter((path) => /\.html?$/i.test(path));
  html = html.replace(
    /<link\b(?=[^>]*\brel\s*=\s*(?:"stylesheet"|'stylesheet'|stylesheet))([^>]*?)\bhref\s*=\s*(["'])(.*?)\2([^>]*)>/gi,
    (tag, before, _quote, href, after) => {
      const cssPath = resolveProjectPath(String(href), entryPath);
      const cssFile = cssPath ? files.get(cssPath) : undefined;
      if (!cssPath || !cssFile) return tag;
      const attributes = `${String(before)}${String(after)}`.replace(
        /\s+rel\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
        "",
      );
      return `<style${attributes}>${inlineStylesheet(cssPath, files).replace(/<\/style/gi, "<\\/style")}</style>`;
    },
  );

  html = html.replace(
    /<script\b([^>]*?)\bsrc\s*=\s*(["'])(.*?)\2([^>]*)>\s*<\/script>/gi,
    (tag, before, _quote, src, after) => {
      const scriptPath = resolveProjectPath(String(src), entryPath);
      const scriptFile = scriptPath ? files.get(scriptPath) : undefined;
      if (!scriptFile || scriptFile.contentEncoding === "BASE64") return tag;
      return `<script${String(before)}${String(after)}>${scriptFile.content.replace(/<\/script/gi, "<\\/script")}</script>`;
    },
  );

  html = html.replace(
    /\b(src|poster|href)\s*=\s*(["'])(.*?)\2/gi,
    (attribute, name, quote, source) => {
      const sourcePath = String(source);
      const assetPath = resolveProjectPath(sourcePath, entryPath);
      const asset = assetPath ? files.get(assetPath) : undefined;
      if (!asset || /\.html?$/i.test(assetPath || "")) return attribute;
      return `${name}=${quote}${getDataUrl(asset)}${quote}`;
    },
  );

  const normalizedThemeMode = themeMode === "dark" ? "dark" : "light";
  const themeStyles =
    `<meta name="color-scheme" content="${normalizedThemeMode}">` +
    `<style>:root{--storefront-accent:${themeColor};--storefront-theme-color:${themeColor};color-scheme:${normalizedThemeMode};}</style>`;
  if (/<head\b[^>]*>/i.test(html)) {
    html = html.replace(/<head\b[^>]*>/i, (head) => `${head}${themeStyles}`);
  } else {
    html = html.replace(/<html\b[^>]*>/i, (root) => `${root}<head>${themeStyles}</head>`);
  }

  const navigationScript = `<script>(()=>{const messageType=${JSON.stringify(FRAME_MESSAGE_TYPE)};const entry=${JSON.stringify(normalizeProjectPath(entryPath)).replace(/</g, "\\u003c")};const pages=${JSON.stringify(htmlPaths).replace(/</g, "\\u003c")};const routePaths=${JSON.stringify(ROUTE_PATHS)};document.addEventListener('click',(event)=>{const link=event.target&&event.target.closest?event.target.closest('a[href]'):null;if(!link||link.target==='_blank')return;const href=link.getAttribute('href')||'';if(!href||href.charAt(0)==='#'||/^(?:[a-z]+:|\\/\\/)/i.test(href))return;let url;try{url=new URL(href,'https://website-project.invalid/'+entry)}catch{return}if(url.origin!=='https://website-project.invalid')return;const pathname=url.pathname.replace(/\\/+$/,'')||'/';for(const target of Object.keys(routePaths)){if(routePaths[target].includes(pathname.toLowerCase())){event.preventDefault();parent.postMessage({type:messageType,target:target},'*');return}}const productMatch=pathname.match(/^\\/product\\/(\\d+)$/i);if(productMatch){event.preventDefault();parent.postMessage({type:messageType,target:'product',productId:Number(productMatch[1])},'*');return}const page=decodeURIComponent(url.pathname.substring(1))||'index.html';if(pages.indexOf(page)>=0){event.preventDefault();parent.postMessage({type:messageType,path:page},'*')}})})()</script>`;
  html = html.includes("</body>")
    ? html.replace(/<\/body>/i, `${navigationScript}</body>`)
    : `${html}${navigationScript}`;
  return html;
};

const WebsiteProjectRenderer = ({
  project,
  fallbackHtml,
  themeColor,
  themeMode = "light",
  onNavigate,
}: WebsiteProjectRendererProps): React.JSX.Element => {
  const fallbackProject = useMemo<WebsiteProject | null>(
    () =>
      fallbackHtml?.trim()
        ? {
            files: [
              {
                path: INDEX_PATH,
                content: fallbackHtml,
                contentEncoding: "UTF-8",
                contentType: "text/html",
              },
            ],
          }
        : null,
    [fallbackHtml],
  );
  const activeProject = useMemo(() => {
    const hasIndex = project?.files.some(
      (file) => normalizeProjectPath(file.path) === INDEX_PATH,
    );
    return hasIndex ? project : fallbackProject;
  }, [fallbackProject, project]);
  const htmlPaths = useMemo(
    () =>
      activeProject?.files
        .map((file) => normalizeProjectPath(file.path))
        .filter((path) => /\.html?$/i.test(path)) ?? [],
    [activeProject],
  );
  const [entryPath, setEntryPath] = useState(INDEX_PATH);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const accent = getThemeColor(themeColor);
  const documentSource = useMemo(
    () =>
      activeProject
        ? buildWebsiteProjectDocument(
            activeProject,
            entryPath,
            accent,
            themeMode,
          )
        : "",
    [accent, activeProject, entryPath, themeMode],
  );

  useEffect(() => {
    setEntryPath(INDEX_PATH);
  }, [activeProject]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const handleNavigation = (event: MessageEvent): void => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const message = event.data as {
        type?: string;
        target?: WebsiteProjectNavigationTarget;
        productId?: number;
        path?: string;
      };
      if (message?.type !== FRAME_MESSAGE_TYPE) return;
      if (message.target && ROUTE_TARGETS.has(message.target)) {
        onNavigate?.(message.target, message.productId);
        return;
      }
      if (message.path && htmlPaths.includes(normalizeProjectPath(message.path))) {
        setEntryPath(normalizeProjectPath(message.path));
      }
    };
    window.addEventListener("message", handleNavigation);
    return () => window.removeEventListener("message", handleNavigation);
  }, [htmlPaths, onNavigate]);

  if (Platform.OS !== "web") {
    const indexFile = activeProject?.files.find(
      (file) => normalizeProjectPath(file.path) === INDEX_PATH,
    );
    return <HtmlRenderer html={indexFile ? getContent(indexFile) : fallbackHtml} />;
  }

  if (!activeProject) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>This storefront does not have a homepage file.</Text>
      </View>
    );
  }

  return React.createElement("iframe", {
    ref: frameRef,
    title: "Storefront homepage",
    srcDoc: documentSource,
    sandbox: "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox",
    referrerPolicy: "no-referrer",
    style: {
      backgroundColor: themeMode === "dark" ? "#0f172a" : "#ffffff",
      border: 0,
      display: "block",
      height: "100vh",
      width: "100%",
    },
  });
};

export default WebsiteProjectRenderer;
