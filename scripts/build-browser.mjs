// Build the browser script-tag bundle: a self-contained IIFE that exposes the SDK as a
// `window.VoiceML` global. It is written under dist/browser/ (which the npm tarball already
// ships via the `files` allowlist) so jsDelivr and unpkg serve it automatically, e.g.
//   <script src="https://cdn.jsdelivr.net/npm/@voicetel.com/voiceml@0.9.16/dist/browser/voiceml.global.min.js"></script>
// The SDK is pure web-platform code (fetch, URL, TextEncoder, AbortController — no node:
// imports), so a single esbuild IIFE is the whole story; no polyfills or shims are needed.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const entry = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const version = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version;

const banner = `/*! @voicetel.com/voiceml v${version} | https://voicetel.com | exposed as the global \`VoiceML\` */`;

const shared = {
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  globalName: 'VoiceML',
  platform: 'browser',
  target: ['es2022'],
  banner: { js: banner },
  legalComments: 'none',
  sourcemap: false,
  logLevel: 'info',
};

await Promise.all([
  build({
    ...shared,
    outfile: fileURLToPath(new URL('../dist/browser/voiceml.global.js', import.meta.url)),
    minify: false,
  }),
  build({
    ...shared,
    outfile: fileURLToPath(new URL('../dist/browser/voiceml.global.min.js', import.meta.url)),
    minify: true,
  }),
]);
