import LZString from "lz-string";

export function compressCodeSandboxParameters(parameters: object): string {
  return LZString.compressToBase64(JSON.stringify(parameters))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Creates an interactive online sandbox in CodeSandbox with a full React environment
 * pre-loaded with @simplishelf/opscards and the exact component code.
 */
export function openInCodeSandbox(componentName: string, code: string): void {
  const parameters = {
    files: {
      "package.json": {
        content: {
          name: `opscards-${componentName.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
          version: "1.0.0",
          private: true,
          dependencies: {
            react: "^18.3.1",
            "react-dom": "^18.3.1",
            "@mui/material": "^5.15.0",
            "@mui/icons-material": "^5.15.0",
            "@emotion/react": "^11.11.0",
            "@emotion/styled": "^11.11.0",
            "@simplishelf/opscards": "^0.2.6",
          },
        },
      },
      "src/App.tsx": {
        content: code,
      },
      "src/index.tsx": {
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import '@simplishelf/opscards/style.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <App />
    </div>
  </React.StrictMode>
);`,
      },
      "public/index.html": {
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${componentName} — OpsCards</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body style="margin: 0; background-color: #f8fafc;">
    <div id="root"></div>
  </body>
</html>`,
      },
    },
  };

  const form = document.createElement("form");
  form.method = "POST";
  form.action = "https://codesandbox.io/api/v1/sandboxes/define";
  form.target = "_blank";

  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "parameters";
  input.value = compressCodeSandboxParameters(parameters);

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}

/**
 * Creates an interactive online sandbox in StackBlitz with full React environment.
 */
export function openInStackBlitz(componentName: string, code: string): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "https://stackblitz.com/run?file=src/App.tsx";
  form.target = "_blank";

  const packageJson = {
    name: `opscards-${componentName.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
    version: "1.0.0",
    private: true,
    dependencies: {
      react: "^18.3.1",
      "react-dom": "^18.3.1",
      "@simplishelf/opscards": "^0.2.6",
      "@mui/material": "^5.15.0",
      "@mui/icons-material": "^5.15.0",
      "@emotion/react": "^11.11.0",
      "@emotion/styled": "^11.11.0",
    },
    scripts: {
      start: "react-scripts start",
      build: "react-scripts build",
    },
  };

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${componentName} — OpsCards</title>
  </head>
  <body style="margin: 0; background-color: #f8fafc; font-family: 'DM Sans', sans-serif;">
    <div id="root"></div>
  </body>
</html>`;

  const indexTsx = `import React from 'react';
import ReactDOM from 'react-dom/client';
import '@simplishelf/opscards/style.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto' }}>
      <App />
    </div>
  </React.StrictMode>
);`;

  const files: Record<string, string> = {
    "package.json": JSON.stringify(packageJson, null, 2),
    "public/index.html": indexHtml,
    "src/index.tsx": indexTsx,
    "src/App.tsx": code,
  };

  const templateInput = document.createElement("input");
  templateInput.type = "hidden";
  templateInput.name = "project[template]";
  templateInput.value = "create-react-app";
  form.appendChild(templateInput);

  const titleInput = document.createElement("input");
  titleInput.type = "hidden";
  titleInput.name = "project[title]";
  titleInput.value = `OpsCards: ${componentName}`;
  form.appendChild(titleInput);

  const descInput = document.createElement("input");
  descInput.type = "hidden";
  descInput.name = "project[description]";
  descInput.value = `Interactive live preview of ${componentName} from @simplishelf/opscards`;
  form.appendChild(descInput);

  for (const [path, content] of Object.entries(files)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = `project[files][${path}]`;
    input.value = content;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}

// Default export alias
export const openInSandbox = openInCodeSandbox;
