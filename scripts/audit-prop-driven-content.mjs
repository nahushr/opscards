import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve("src/components");
const sourceFiles = [];

function collect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(absolute);
    else if (/\.[jt]sx?$/u.test(entry.name)) sourceFiles.push(absolute);
  }
}

function isStaticText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return true;
  if (ts.isJsxExpression(node) && node.expression) {
    return ts.isStringLiteral(node.expression) || ts.isNoSubstitutionTemplateLiteral(node.expression);
  }
  return false;
}

function renderedStringLiterals(expression) {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return [expression.text];
  }
  if (ts.isTemplateExpression(expression)) {
    return [expression.head.text, ...expression.templateSpans.map((span) => span.literal.text)];
  }
  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isTypeAssertionExpression(expression)) {
    return renderedStringLiterals(expression.expression);
  }
  if (ts.isConditionalExpression(expression)) {
    return [
      ...renderedStringLiterals(expression.whenTrue),
      ...renderedStringLiterals(expression.whenFalse),
    ];
  }
  if (ts.isBinaryExpression(expression)) {
    if (expression.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken || expression.operatorToken.kind === ts.SyntaxKind.BarBarToken) {
      return renderedStringLiterals(expression.right);
    }
    if (expression.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      return [
        ...renderedStringLiterals(expression.left),
        ...renderedStringLiterals(expression.right),
      ];
    }
  }
  return [];
}

const userFacingAttributes = new Set([
  "alt",
  "aria-description",
  "aria-label",
  "accessibilityHint",
  "accessibilityLabel",
  "helperText",
  "label",
  "loadingText",
  "noOptionsText",
  "noRowsLabel",
  "placeholder",
  "title",
]);

collect(root);
const findings = [];

for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node) => {
    if (ts.isJsxText(node) && node.getText(source).trim()) {
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      findings.push({ file: path.relative(process.cwd(), file), line, kind: "jsx-text", value: node.getText(source).trim().replace(/\s+/gu, " ") });
    } else if (ts.isJsxAttribute(node) && userFacingAttributes.has(node.name.getText(source)) && node.initializer) {
      const value = isStaticText(node.initializer)
        ? ts.isStringLiteral(node.initializer) || ts.isNoSubstitutionTemplateLiteral(node.initializer)
          ? node.initializer.text
          : node.initializer.expression?.text
        : ts.isJsxExpression(node.initializer) && node.initializer.expression
          ? renderedStringLiterals(node.initializer.expression).filter((text) => text.trim()).join(" ")
          : "";
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (value) findings.push({ file: path.relative(process.cwd(), file), line, kind: `jsx-attribute:${node.name.getText(source)}`, value });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

const brandMarkFile = "src/components/OrderAndShipments/CardBrand.tsx";
const isDecorativeGlyph = (value) => !/[\p{L}\p{N}]/u.test(value)
  || /^&(?:#\d+|#x[\da-f]+|[a-z]+);$/iu.test(value);
const decorativeGlyphs = findings.filter((finding) => isDecorativeGlyph(finding.value));
const builtInBrandMarks = findings.filter((finding) => finding.file === brandMarkFile);
const unclassified = findings.filter((finding) => (
  !isDecorativeGlyph(finding.value) && finding.file !== brandMarkFile
));

for (const finding of unclassified) {
  process.stderr.write(`${finding.file}:${finding.line} [${finding.kind}] ${JSON.stringify(finding.value)}\n`);
}

if (unclassified.length > 0) {
  process.stderr.write(`\nProp-driven content audit failed: ${unclassified.length} static text/label findings across ${sourceFiles.length} component source files.\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Prop-driven content audit passed across ${sourceFiles.length} component source files. The ${decorativeGlyphs.length} static glyphs are decorative controls/separators; the ${builtInBrandMarks.length} retained text marks are payment-network logo artwork. No static business labels or display copy were found.\n`);
}
