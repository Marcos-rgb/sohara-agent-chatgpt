import { copyFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const source = new URL('../extensions/chatgpt-browser/', import.meta.url);
const output = new URL('../dist-extension/', import.meta.url);
const files = [
  ['background.js', 'esm'],
  ['chatgpt-page.js', 'iife'],
];
await Promise.all([
  copyFile(new URL('manifest.json', source), new URL('manifest.json', output)),
  copyFile(new URL('popup.html', source), new URL('popup.html', output)),
  copyFile(new URL('popup.css', source), new URL('popup.css', output)),
  copyFile(new URL('../LICENSE', import.meta.url), new URL('LICENSE', output)),
  copyFile(new URL('../docs/extensao-chrome.md', import.meta.url), new URL('INSTALACAO.md', output)),
  ...files.map(([file, format]) => build({
    entryPoints: [fileURLToPath(new URL(file, source))],
    outfile: fileURLToPath(new URL(file, output)),
    bundle: true,
    platform: 'browser',
    format,
    target: 'chrome120',
  })),
]);
