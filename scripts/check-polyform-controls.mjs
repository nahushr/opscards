import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import ts from "typescript";

const root = process.cwd();
const scanRoots = ["src", "examples/src"];
const nativeControls = new Set(["input", "textarea", "select", "button"]);
const materialControlNames = new Set([
  "Autocomplete",
  "Button",
  "ButtonBase",
  "Checkbox",
  "FormControl",
  "FormControlLabel",
  "FormGroup",
  "FormHelperText",
  "FormLabel",
  "IconButton",
  "Input",
  "InputAdornment",
  "InputBase",
  "InputLabel",
  "LoadingButton",
  "Menu",
  "MenuItem",
  "MenuList",
  "Radio",
  "RadioGroup",
  "Select",
  "Slider",
  "Switch",
  "TextField",
  "ToggleButton",
  "ToggleButtonGroup",
  "DatePicker",
  "DateTimePicker",
  "DesktopDatePicker",
  "MobileDatePicker",
  "TimePicker",
]);
const materialControlPackages = [
  "@mui/material",
  "@mui/base",
  "@mui/lab",
  "@mui/x-date-pickers",
];

const isMaterialControlModule = (moduleName) => materialControlPackages.some(
  (packageName) => moduleName === packageName || moduleName.startsWith(`${packageName}/`),
);

const filesUnder = (directory) => {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(entryPath);
    return /\.[jt]sx?$/.test(entry.name) ? [entryPath] : [];
  });
};

const violations = [];
for (const relativeRoot of scanRoots) {
  for (const filePath of filesUnder(path.join(root, relativeRoot))) {
    const sourceText = fs.readFileSync(filePath, "utf8");
    const source = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true, filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const relativePath = path.relative(root, filePath);
    const materialNamespaces = new Set();

    const inspect = (node) => {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName) && nativeControls.has(node.tagName.text.toLowerCase())) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        violations.push(`${relativePath}:${line + 1}: native <${node.tagName.text}> must use a PolyForm control`);
      }

      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const moduleName = node.moduleSpecifier.text;
        if (isMaterialControlModule(moduleName) && node.importClause && !node.importClause.isTypeOnly) {
          const bindings = node.importClause?.namedBindings;
          if (bindings && ts.isNamedImports(bindings)) {
            for (const element of bindings.elements) {
              if (element.isTypeOnly) continue;
              const importedName = (element.propertyName ?? element.name).text;
              if (materialControlNames.has(importedName)) {
                const { line } = source.getLineAndCharacterOfPosition(element.getStart(source));
                violations.push(`${relativePath}:${line + 1}: import ${importedName} from ${moduleName}; use its PolyForm export`);
              }
            }
          } else if (bindings && ts.isNamespaceImport(bindings)) {
            materialNamespaces.add(bindings.name.text);
          }
          const defaultControlName = path.basename(moduleName).replace(/\\.(m?js|tsx?)$/, "");
          if (node.importClause?.name && materialControlNames.has(defaultControlName)) {
            const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
            violations.push(`${relativePath}:${line + 1}: import ${defaultControlName} from ${moduleName}; use its PolyForm export`);
          }
        }
      }

      if (ts.isPropertyAccessExpression(node)
        && ts.isIdentifier(node.expression)
        && materialNamespaces.has(node.expression.text)
        && materialControlNames.has(node.name.text)) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        violations.push(`${relativePath}:${line + 1}: use of ${node.expression.text}.${node.name.text} must use its PolyForm export`);
      }

      ts.forEachChild(node, inspect);
    };

    inspect(source);
  }
}

// MUI's DataGrid renders its own input controls through slots, so intrinsic-tag
// and import checks alone would miss a regression back to MUI defaults.
const dataGridSlotsPath = path.join(root, "src/components/Tables/SuperDataGrid.tsx");
if (fs.existsSync(dataGridSlotsPath)) {
  const sourceText = fs.readFileSync(dataGridSlotsPath, "utf8");
  const source = ts.createSourceFile(dataGridSlotsPath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const requiredSlots = new Map([
    ["baseAutocomplete", "PolyFormGridAutocomplete"],
    ["baseCheckbox", "AppCheckbox"],
    ["baseMenuItem", "AppMenuItem"],
    ["baseTextField", "AppTextField"],
    ["baseSwitch", "AppSwitch"],
    ["baseButton", "AppButton"],
    ["baseIconButton", "AppIconButton"],
    ["baseToggleButton", "AppToggleButton"],
    ["basePagination", "AppPagination"],
    ["baseInput", "AppInputBase"],
    ["baseTextarea", "AppInputBase"],
    ["baseSelect", "AppSelect"],
  ]);
  const foundSlots = new Map();
  const findSlots = (node) => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && ts.isIdentifier(node.initializer)) {
      if (requiredSlots.has(node.name.text)) foundSlots.set(node.name.text, node.initializer.text);
    }
    ts.forEachChild(node, findSlots);
  };
  findSlots(source);
  for (const [slot, expectedControl] of requiredSlots) {
    if (foundSlots.get(slot) !== expectedControl) {
      violations.push(`src/components/Tables/SuperDataGrid.tsx: DataGrid slot ${slot} must use ${expectedControl} from PolyForm`);
    }
  }
}

if (violations.length > 0) {
  console.error("PolyForm control audit failed:\n" + violations.map((violation) => `- ${violation}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("PolyForm control audit passed: OpsCards and its examples contain no native form controls or direct MUI form-control imports.");
}
