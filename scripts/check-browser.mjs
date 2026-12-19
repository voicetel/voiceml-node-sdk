// Verify the browser script-tag bundles actually work as a <script> include. Each bundle is
// loaded into a fresh `vm` context seeded with the standard browser globals, then checked to
// confirm the `VoiceML` global exposes `Client`, that a request through a stub fetch
// round-trips (URL, auth header, response decoding), that the webhook signature matches a
// known value, and that VERSION is consistent with package.json. Run `npm run build:browser`
// first. By default both the unminified and minified bundles are checked.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url);
const version = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version;
const targets =
  process.argv.slice(2).length > 0
    ? process.argv.slice(2)
    : ['dist/browser/voiceml.global.js', 'dist/browser/voiceml.global.min.js'];

for (const rel of targets) {
  const code = readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
  const sandbox = {
    console,
    fetch,
    Response,
    Request,
    Headers,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    AbortController,
    atob,
    btoa,
    setTimeout,
    clearTimeout,
    calls: [],
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: rel });

  if (typeof sandbox.VoiceML !== 'object' || sandbox.VoiceML === null) {
    throw new Error(`${rel}: did not expose a VoiceML global`);
  }
  if (typeof sandbox.VoiceML.Client !== 'function') {
    throw new Error(`${rel}: VoiceML global has no Client constructor`);
  }

  const reported = await vm.runInContext(
    `(async () => {
      const sdk = VoiceML;
      const stub = async (url, init) => {
        calls.push({ url: String(url), auth: init.headers.Authorization });
        return new Response(JSON.stringify({ calls: [], page: 0, page_size: 50, next_page_uri: null }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      };
      const client = new sdk.Client({ accountSid: 'AC' + '0'.repeat(32), apiKey: 'smoke-key', fetch: stub });
      const list = await client.calls.list({ PageSize: 50 });
      if (!Array.isArray(list.calls)) throw new Error('calls.list did not decode');
      if (calls.length !== 1) throw new Error('expected one request, got ' + calls.length);
      if (!calls[0].url.startsWith('https://voiceml.voicetel.com/2010-04-01/Accounts/AC')) throw new Error('unexpected URL ' + calls[0].url);
      if (!calls[0].auth.startsWith('Basic ')) throw new Error('missing auth header');
      if (sdk.computeSignature('test-api-key-0123456789', 'https://example.com/hook', [['To', '+14155550101'], ['Event', 'answered'], ['Event', 'initiated']]) !== 'jCnpBgyg45aZYwUie5fmq4EYUic=') throw new Error('signature mismatch');
      if (JSON.stringify(client).includes('smoke-key')) throw new Error('API key leaked');
      return sdk.VERSION;
    })()`,
    sandbox,
    { filename: `check-browser.js (${rel})` },
  );

  if (reported !== version) {
    throw new Error(`${rel}: bundle VERSION ${reported} != package.json ${version}`);
  }
  console.log(`${rel}: ok (VoiceML.Client + list round-trip + signature + VERSION ${reported})`);
}
