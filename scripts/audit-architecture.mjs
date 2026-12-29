import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const roots = ['src', 'examples/src'];
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const name = path.join(dir, entry.name);
  return entry.isDirectory() ? files(name) : /\.[jt]sx?$/.test(name) ? [name] : [];
});
const sourceFiles = roots.flatMap(files);
const categories = {};
const add = (key, file, source, node, detail) => {
  (categories[key] ??= []).push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, detail });
};
const controls = new Set(['Autocomplete','Button','ButtonBase','Checkbox','FormControl','FormControlLabel','FormGroup','FormHelperText','FormLabel','IconButton','Input','InputAdornment','InputBase','InputLabel','Menu','MenuItem','Radio','RadioGroup','Select','Slider','Switch','TextField','ToggleButton','ToggleButtonGroup','DatePicker','DateTimePicker','TimePicker']);
const textTags = new Set(['p','span','h1','h2','h3','h4','h5','h6','label','strong','em','small']);
const htmlInputs = new Set(['input','textarea','select','button']);
const tableTags = new Set(['table','thead','tbody','tfoot','tr','th','td']);
const formFiles = [];
const docs = [];
for (const file of sourceFiles) {
  const text = fs.readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const imports = new Map();
  let polyForm = false;
  function scan(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const mod = node.moduleSpecifier.text;
      if (mod.startsWith('@mui/icons-material')) add('mui_icon_imports', file, source, node, mod);
      if (mod === '@simplishelf/threadcraft' || mod.startsWith('@simplishelf/threadcraft/')) add('threadcraft_imports', file, source, node, mod);
      if (mod === '@mui/x-data-grid' || mod.startsWith('@mui/x-data-grid/')) add('mui_datagrid_imports', file, source, node, mod);
      const clause = node.importClause;
      if (clause && !clause.isTypeOnly) {
        const spec = mod.split('/').at(-1);
        if (clause.name) imports.set(clause.name.text, {mod, imported: spec});
        if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) for (const el of clause.namedBindings.elements) if (!el.isTypeOnly) imports.set(el.name.text, {mod, imported: (el.propertyName ?? el.name).text});
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      const imp = imports.get(tag);
      if (tag === 'PolyForm' || tag === 'IsolatedPolyFormCard' || tag === 'OpsFormSchemaRenderer') polyForm = true;
      if (htmlInputs.has(tag)) add('native_controls', file, source, node, tag);
      if (textTags.has(tag)) add('native_text_elements', file, source, node, tag);
      if (tableTags.has(tag)) add('native_table_elements', file, source, node, tag);
      if (tag === 'svg') add('inline_svg', file, source, node, tag);
      if (tag === 'dialog') add('native_dialog', file, source, node, tag);
      if (imp?.mod.startsWith('@mui/') && controls.has(imp.imported)) add('mui_controls', file, source, node, `${tag} (${imp.mod})`);
      if (imp?.mod.startsWith('@mui/') && imp.imported === 'Typography') add('mui_typography', file, source, node, `${tag} (${imp.mod})`);
      if (imp?.mod.startsWith('@mui/') && ['Dialog','Modal','Drawer'].includes(imp.imported)) add('mui_overlays', file, source, node, `${tag} (${imp.mod})`);
      if (imp?.mod.startsWith('@mui/x-data-grid') && /DataGrid/.test(imp.imported)) add('direct_mui_datagrids', file, source, node, tag);
    }
    if (ts.isCallExpression(node) && (node.expression.getText(source) === 'Array.from' || node.expression.getText(source) === 'Math.random')) {
      if (file.startsWith('examples/src/')) add('fixture_generation_candidates', file, source, node, node.expression.getText(source));
    }
    if (ts.isObjectLiteralExpression(node)) {
      const props = new Set(node.properties.filter(ts.isPropertyAssignment).map((p) => p.name.getText(source).replace(/['"]/g,'')));
      if (props.has('id') && props.has('name') && (props.has('render') || props.has('code')) && (props.has('category') || props.has('props'))) {
        docs.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, hasProps: props.has('props'), hasDataSchema: props.has('dataSchema'), hasCode: props.has('code'), hasRender: props.has('render'), hasDataPreview: props.has('dataPreview') });
      }
    }
    ts.forEachChild(node, scan);
  }
  scan(source);
  if (file.startsWith('src/components/') && /(?:AddEdit|Form)\w*\.tsx$/.test(file)) formFiles.push({file, polyForm});
}
const featureRoot = 'examples/src/components';
const featureDirs = fs.readdirSync(featureRoot,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name);
const structures = featureDirs.map(name => {
 const dir=path.join(featureRoot,name); const has=(x)=>fs.existsSync(path.join(dir,x));
 const exampleFiles=has('components') ? files(path.join(dir,'components')).filter(f=>/Example\.tsx$/.test(f)) : [];
 const siblingNames=(d)=>has(d)?files(path.join(dir,d)).map(f=>path.basename(f).toLowerCase().replace(/[^a-z0-9]/g,'')):[];
 const dataNames=siblingNames('data'), apiNames=siblingNames('apiDoc');
 const examples=exampleFiles.map(file=>{ const stem=path.basename(file).replace(/Example\.tsx$/,'').toLowerCase().replace(/[^a-z0-9]/g,''); return {file, hasMatchingData:dataNames.some(x=>x.includes(stem+'data')),hasMatchingApi:apiNames.some(x=>x.includes(stem+'api'))}; });
 return {name,hasComponents:has('components'),hasData:has('data'),hasApiDoc:has('apiDoc'),examples};
});
// Compare directly declared interface properties only; inherited types and spread-based docs need manual review.
const apiComparisons = [];
const libraryComponents = sourceFiles.filter(f=>f.startsWith('src/components/') && f.endsWith('.tsx'));
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g,'');
for (const apiFile of sourceFiles.filter(f=>f.includes('/apiDoc/') && /-api\.tsx?$/.test(f))) {
  const stem = norm(path.basename(apiFile).replace(/-api\.tsx?$/, ''));
  const matches = libraryComponents.filter(f=>norm(path.basename(f,'.tsx')) === stem);
  if (matches.length !== 1) continue;
  const componentFile = matches[0];
  const componentName = path.basename(componentFile,'.tsx');
  const componentSource = ts.createSourceFile(componentFile,fs.readFileSync(componentFile,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const declared=[];
  function findInterface(node) {
    if (ts.isInterfaceDeclaration(node) && node.name.text === componentName+'Props') for (const member of node.members) if (ts.isPropertySignature(member) && member.name) declared.push(member.name.getText(componentSource).replace(/['"]/g,''));
    ts.forEachChild(node,findInterface);
  }
  findInterface(componentSource);
  if (!declared.length) continue;
  const apiSource=ts.createSourceFile(apiFile,fs.readFileSync(apiFile,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
  const described=new Set();
  function findProps(node) {
    if (ts.isPropertyAssignment(node) && node.name.getText(apiSource)==='props' && ts.isArrayLiteralExpression(node.initializer)) for (const item of node.initializer.elements) {
      if (!ts.isObjectLiteralExpression(item)) continue;
      const name=item.properties.find(p=>ts.isPropertyAssignment(p) && p.name.getText(apiSource)==='name');
      if (name && ts.isStringLiteral(name.initializer)) for (const part of name.initializer.text.split(/\s*\/\s*/)) described.add(part.trim());
    }
    ts.forEachChild(node,findProps);
  }
  findProps(apiSource);
  if (described.size) apiComparisons.push({apiFile,componentFile,missingDeclaredProps:declared.filter(p=>!described.has(p)),extraDocumentedProps:[...described].filter(p=>!declared.includes(p))});
}
const out={generatedAt:new Date().toISOString(),scope:{roots,sourceFiles:sourceFiles.length,libraryFiles:sourceFiles.filter(x=>x.startsWith('src/')).length,exampleFiles:sourceFiles.filter(x=>x.startsWith('examples/src/')).length},categories,formFiles,staticComponentDocCandidates:docs,apiComparisons,structures};
fs.writeFileSync('docs/audits/opscards-architecture-inventory.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({scope:out.scope,categories:Object.fromEntries(Object.entries(categories).map(([k,v])=>[k,{occurrences:v.length,files:new Set(v.map(x=>x.file)).size}])),forms:{files:formFiles.length,noRecognizedPolyForm:formFiles.filter(x=>!x.polyForm).length},docs:{candidates:docs.length,missingDataPreview:docs.filter(x=>!x.hasDataPreview).length,missingDataSchema:docs.filter(x=>!x.hasDataSchema).length,apiComparisons:apiComparisons.length,withUndocumentedDeclaredProps:apiComparisons.filter(x=>x.missingDeclaredProps.length).length},structures:structures.map(({name,hasComponents,hasData,hasApiDoc,examples})=>({name,hasComponents,hasData,hasApiDoc,examples:examples.length,missingData:examples.filter(x=>!x.hasMatchingData).length,missingApi:examples.filter(x=>!x.hasMatchingApi).length}))},null,2));
