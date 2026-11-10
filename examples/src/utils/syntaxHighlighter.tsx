import React from "react";

export interface Token {
  type:
    | "keyword"
    | "declaration"
    | "component"
    | "tag"
    | "tag-bracket"
    | "attr-name"
    | "property"
    | "string"
    | "number"
    | "constant"
    | "hook"
    | "function"
    | "type"
    | "comment"
    | "operator"
    | "punctuation"
    | "plain";
  text: string;
}

export function tokenizeTsx(code: string): Token[][] {
  const lines = (code || "").split("\n");
  const result: Token[][] = [];

  let inBlockComment = false;
  let inTemplateString = false;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    const tokens: Token[] = [];
    let i = 0;

    while (i < line.length) {
      // 1. In Block Comment from previous line
      if (inBlockComment) {
        const endIdx = line.indexOf("*/", i);
        if (endIdx === -1) {
          tokens.push({ type: "comment", text: line.slice(i) });
          i = line.length;
        } else {
          tokens.push({ type: "comment", text: line.slice(i, endIdx + 2) });
          i = endIdx + 2;
          inBlockComment = false;
        }
        continue;
      }

      // 2. In Multi-line Template Literal from previous line
      if (inTemplateString) {
        const endIdx = line.indexOf("`", i);
        if (endIdx === -1) {
          tokens.push({ type: "string", text: line.slice(i) });
          i = line.length;
        } else {
          tokens.push({ type: "string", text: line.slice(i, endIdx + 1) });
          i = endIdx + 1;
          inTemplateString = false;
        }
        continue;
      }

      // 3. Start of block comment
      if (line.slice(i, i + 2) === "/*") {
        const endIdx = line.indexOf("*/", i + 2);
        if (endIdx === -1) {
          tokens.push({ type: "comment", text: line.slice(i) });
          i = line.length;
          inBlockComment = true;
        } else {
          tokens.push({ type: "comment", text: line.slice(i, endIdx + 2) });
          i = endIdx + 2;
        }
        continue;
      }

      // 4. Line comment
      if (line.slice(i, i + 2) === "//") {
        tokens.push({ type: "comment", text: line.slice(i) });
        i = line.length;
        continue;
      }

      // 5. Strings
      const ch = line[i];
      if (ch === '"' || ch === "'" || ch === "`") {
        const quote = ch;
        let str = quote;
        let j = i + 1;
        let escaped = false;
        let closed = false;
        while (j < line.length) {
          const c = line[j];
          str += c;
          if (escaped) {
            escaped = false;
          } else if (c === "\\") {
            escaped = true;
          } else if (c === quote) {
            j++;
            closed = true;
            break;
          }
          j++;
        }
        tokens.push({ type: "string", text: str });
        i = j;
        if (!closed && quote === "`") {
          inTemplateString = true;
        }
        continue;
      }

      // 6. Numbers
      const numMatch = line.slice(i).match(/^(\b\d+(\.\d+)?\b)/);
      if (numMatch) {
        tokens.push({ type: "number", text: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }

      // 7. JSX Closing Tag: </Component> or </div>
      const closeTagMatch = line.slice(i).match(/^(<\/)([A-Za-z0-9_.-]+)(>)/);
      if (closeTagMatch) {
        tokens.push({ type: "tag-bracket", text: "</" });
        const isComponent = /^[A-Z]/.test(closeTagMatch[2]);
        tokens.push({ type: isComponent ? "component" : "tag", text: closeTagMatch[2] });
        tokens.push({ type: "tag-bracket", text: ">" });
        i += closeTagMatch[0].length;
        continue;
      }

      // 8. JSX Opening Tag Start: <Component or <div
      const openTagMatch = line.slice(i).match(/^(<)([A-Za-z0-9_.-]+)(\/?>)?/);
      if (openTagMatch) {
        const tagName = openTagMatch[2];
        const isComponent = /^[A-Z]/.test(tagName);
        const htmlTags = new Set([
          "div", "span", "p", "a", "button", "input", "textarea", "select", "option",
          "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "table", "thead",
          "tbody", "tr", "th", "td", "header", "footer", "section", "article", "nav",
          "aside", "main", "img", "svg", "path", "polyline", "line", "rect", "circle",
          "pre", "code", "label", "form", "strong", "em", "b", "i", "hr", "br"
        ]);

        if (isComponent || htmlTags.has(tagName)) {
          tokens.push({ type: "tag-bracket", text: "<" });
          tokens.push({ type: isComponent ? "component" : "tag", text: tagName });
          if (openTagMatch[3]) {
            tokens.push({ type: "tag-bracket", text: openTagMatch[3] });
          }
          i += openTagMatch[0].length;
          continue;
        }
      }

      // 9. Self-closing tag end: />
      if (line.slice(i, i + 2) === "/>") {
        tokens.push({ type: "tag-bracket", text: "/>" });
        i += 2;
        continue;
      }

      // 10. JSX Attribute name: propName=
      const attrMatch = line.slice(i).match(/^([a-zA-Z_][a-zA-Z0-9_-]*)(?==)/);
      if (attrMatch) {
        tokens.push({ type: "attr-name", text: attrMatch[0] });
        i += attrMatch[0].length;
        continue;
      }

      // 11. Object property key: propName:
      const propMatch = line.slice(i).match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*:)/);
      if (propMatch && !["case", "default"].includes(propMatch[0])) {
        tokens.push({ type: "property", text: propMatch[0] });
        i += propMatch[0].length;
        continue;
      }

      // 12. Identifiers, Keywords, Hooks, and Types
      const wordMatch = line.slice(i).match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/);
      if (wordMatch) {
        const word = wordMatch[0];

        const controlKeywords = new Set([
          "import", "from", "export", "default", "return", "as", "type", "interface",
          "extends", "implements", "if", "else", "switch", "case", "break", "continue",
          "try", "catch", "finally", "throw", "async", "await", "yield", "typeof", "instanceof",
          "keyof", "in", "of", "new"
        ]);

        const declKeywords = new Set(["const", "let", "var", "function", "class"]);
        const primitiveTypes = new Set([
          "string", "number", "boolean", "void", "any", "unknown", "never", "symbol",
          "bigint", "Record", "Array", "Promise", "JSX", "Element", "ReactNode"
        ]);
        const constants = new Set(["true", "false", "null", "undefined"]);

        if (controlKeywords.has(word)) {
          tokens.push({ type: "keyword", text: word });
        } else if (declKeywords.has(word)) {
          tokens.push({ type: "declaration", text: word });
        } else if (constants.has(word)) {
          tokens.push({ type: "constant", text: word });
        } else if (primitiveTypes.has(word)) {
          tokens.push({ type: "type", text: word });
        } else if (/^use[A-Z]/.test(word)) {
          tokens.push({ type: "hook", text: word });
        } else if (/^[A-Z][a-zA-Z0-9]*$/.test(word)) {
          tokens.push({ type: "component", text: word });
        } else if (line.slice(i + word.length).trimStart().startsWith("(")) {
          tokens.push({ type: "function", text: word });
        } else {
          tokens.push({ type: "plain", text: word });
        }

        i += word.length;
        continue;
      }

      // 13. Multi-character operators
      const opMatch = line.slice(i).match(/^(===|!==|=>|<=|>=|&&|\|\||\+\+|--|[+\-*\/=<>!&|?^%~])/);
      if (opMatch) {
        tokens.push({ type: "operator", text: opMatch[0] });
        i += opMatch[0].length;
        continue;
      }

      // 14. Punctuation
      const punctMatch = line.slice(i).match(/^([{}()\[\];:.,])/);
      if (punctMatch) {
        tokens.push({ type: "punctuation", text: punctMatch[0] });
        i += 1;
        continue;
      }

      // 15. Fallback whitespace / character
      tokens.push({ type: "plain", text: ch });
      i++;
    }

    result.push(tokens);
  }

  return result;
}

export function renderHighlightedCode(rawCode: string = ""): JSX.Element[] {
  const tokenizedLines = tokenizeTsx(rawCode);

  return tokenizedLines.map((lineTokens, lineIdx) => {
    return (
      <div key={lineIdx} className="code-line">
        <span className="line-number">{lineIdx + 1}</span>
        <span className="line-content">
          {lineTokens.length === 0 ? (
            "\n"
          ) : (
            lineTokens.map((token, tokenIdx) => (
              <span key={tokenIdx} className={`token token-${token.type}`}>
                {token.text}
              </span>
            ))
          )}
        </span>
      </div>
    );
  });
}

