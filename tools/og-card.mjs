// Makes public/og.jpg, the picture a pasted link shows (1200 by 630): the headline beside the
// finished hero build. Run it again when the headline or the look of the build changes.
//
//   1. Start the dev server (npm run dev, http://localhost:4321).
//   2. node tools/og-card.mjs
//
// Needs Google Chrome in /Applications and the Homebrew Node (it uses Node's own WebSocket).
// It opens the home page in a hidden Chrome, waits for the build to finish (in a hidden Chrome
// that takes 20 to 30 seconds, longer than in a real window), takes a picture of it, lays the
// card out as a small HTML page and takes a picture of that.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.SITE || 'http://localhost:4321/';
const font = join(root, 'node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2');
const work = mkdtempSync(join(tmpdir(), 'og-card-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The words on the card. Keep them the same as the page's headline and description.
const card = (picture) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:HG;src:url("file://${font}") format("woff2");font-weight:100 900}
*{box-sizing:border-box}html,body{margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:HG,system-ui;color:#131014;background:#fff;position:relative}
.env{position:absolute;inset:0;background:radial-gradient(60% 70% at 88% 12%,#ffe9dc 0,transparent 70%),radial-gradient(55% 70% at 70% 100%,#ece8ff 0,transparent 70%)}
.t{position:absolute;left:64px;top:64px;width:500px;height:502px;display:flex;flex-direction:column}
.n{font-weight:650;font-size:26px;letter-spacing:-0.01em}
h1{margin:auto 0 0;font-weight:650;font-size:63px;line-height:1.02;letter-spacing:-0.035em}
p{margin:26px 0 0;font-size:27px;line-height:1.3;color:rgb(19 16 20 / .66);font-weight:450}
img{position:absolute;left:590px;top:118px;width:760px;border-radius:18px;box-shadow:0 30px 70px -20px rgb(40 30 80 / .35),0 0 0 1px rgb(19 16 20 / .08)}
</style></head><body><div class="env"></div>
<div class="t"><div class="n">Jules Bertron</div><h1>I take products<br>from zero to one.</h1><p>Design lead. Nine years on one 3D product, on seven platforms.</p></div>
<img src="file://${picture}">
</body></html>`;

const chrome = spawn(
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	['--headless=new', '--remote-debugging-port=9341', `--user-data-dir=${join(work, 'profile')}`, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'],
	{ stdio: 'ignore' },
);
try {
	let targets;
	for (let i = 0; i < 40 && !targets; i++) {
		try {
			targets = await (await fetch('http://127.0.0.1:9341/json')).json();
		} catch {
			await sleep(250);
		}
	}
	const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
	await new Promise((r) => (ws.onopen = r));
	let id = 0;
	const waiting = new Map();
	ws.onmessage = (e) => {
		const m = JSON.parse(e.data);
		if (m.id && waiting.has(m.id)) {
			waiting.get(m.id)(m.result);
			waiting.delete(m.id);
		}
	};
	const send = (method, params = {}) =>
		new Promise((r) => {
			const n = ++id;
			waiting.set(n, r);
			ws.send(JSON.stringify({ id: n, method, params }));
		});
	const ask = async (expression) => (await send('Runtime.evaluate', { returnByValue: true, expression, awaitPromise: true })).result.value;
	await send('Page.enable');

	// 1. The finished build, at twice the size so it stays sharp on the card.
	await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
	await send('Page.navigate', { url: SITE });
	let done = false;
	for (let i = 0; i < 120 && !done; i++) {
		done = await ask(`document.querySelector('[data-build]')?.hasAttribute('data-live')`);
		if (!done) await sleep(500);
	}
	if (!done) throw new Error(`The hero build did not finish at ${SITE}. Is the dev server running?`);
	await sleep(1500);
	const box = await ask(`(() => { const b = document.querySelector('[data-build-view]').getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; })()`);
	const build = await send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } });
	const picture = join(work, 'build.png');
	writeFileSync(picture, Buffer.from(build.data, 'base64'));

	// 2. The card itself.
	const page = join(work, 'card.html');
	writeFileSync(page, card(picture));
	await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
	await send('Page.navigate', { url: `file://${page}` });
	await sleep(1200);
	await ask('document.fonts.ready.then(() => 1)');
	const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
	writeFileSync(join(root, 'public/og.jpg'), Buffer.from(shot.data, 'base64'));
	console.log('Wrote public/og.jpg');
	ws.close();
} finally {
	chrome.kill();
}
