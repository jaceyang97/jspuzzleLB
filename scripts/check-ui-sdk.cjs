const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const ts = require('typescript');

const frontend = ['src', 'api'];
for (const directory of frontend) {
  for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.[cm]?[jt]sx?$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const source = readFileSync(path, 'utf8');
    const imports = ts.preProcessFile(source, true, true).importedFiles;
    for (const { fileName, pos } of imports) {
      if (
        fileName === '@ui-sdk/react' ||
        /^@ui-sdk\/(?:core|react)\/(?:internal|dist)(?:\/|$)/.test(fileName)
      ) {
        const line = source.slice(0, pos).split('\n').length;
        console.error(`${path}:${line}: Import ${fileName} through a public UI SDK entry point.`);
        process.exitCode = 1;
      }
    }
  }
}

const entryStyles = readFileSync('src/index.css', 'utf8');
const firstRule = entryStyles.replace(/^(?:\s|\/\*[\s\S]*?\*\/)+/, '');
if (!/^@layer\s+ui-sdk\s*;/.test(firstRule)) {
  console.error('src/index.css: Declare the ui-sdk cascade layer before the other rules.');
  process.exitCode = 1;
}
