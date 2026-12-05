// Reads the colour variables out of a saved Figma file (.fig) and writes the few the site
// shows to src/data/foundations.json. Needs nothing from Figma: a .fig is a zip whose
// canvas.fig holds the document in Figma's "kiwi" binary format.
//
//   npm install --no-save kiwi-schema
//   node tools/fig-tokens.mjs "/path/to/Foundations _ Design System.fig" src/data/foundations.json
//
// Run with the Homebrew Node (zstd support needs Node 22.15 or newer).
import fs from 'node:fs';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import * as kiwi from 'kiwi-schema';

const [, , figPath, outPath] = process.argv;
const buf = execFileSync('unzip', ['-p', figPath, 'canvas.fig'], { maxBuffer: 1 << 30 });
// "fig-kiwi", a version, then length-prefixed chunks: the schema, then the document.
const chunks = [];
for (let off = 12; off < buf.length; ) {
	const len = buf.readUInt32LE(off);
	chunks.push(buf.subarray(off + 4, off + 4 + len));
	off += 4 + len;
}
const unpack = (c) => (c[0] === 0x28 && c[1] === 0xb5 ? zlib.zstdDecompressSync(c) : zlib.inflateRawSync(c));
const schema = kiwi.compileSchema(kiwi.decodeBinarySchema(unpack(chunks[0])));
const nodes = schema.decodeMessage(unpack(chunks[1])).nodeChanges;

const id = (g) => g && `${g.sessionID}:${g.localID}`;
const byId = new Map(nodes.map((n) => [id(n.guid), n]));
const set = nodes.find((n) => n.type === 'VARIABLE_SET' && n.name.includes('Colors'));
const modes = set.variableSetModes.map((m) => ({ id: id(m.id), name: m.name }));
const vars = nodes.filter((n) => n.type === 'VARIABLE' && id(n.variableSetID?.guid) === id(set.guid));
const hex = (c) =>
	'#' +
	[c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase() +
	(c.a < 0.995 ? Math.round(c.a * 255).toString(16).padStart(2, '0').toUpperCase() : '');
// A variable holds a colour or points at another variable. Follow the chain to the colour.
function resolve(v, mode, depth = 0) {
	const entries = v.variableDataValues?.entries || [];
	const d = (entries.find((e) => id(e.modeID) === mode) || entries[0])?.variableData?.value;
	if (d?.colorValue) return { hex: hex(d.colorValue), from: '' };
	const target = d?.alias && byId.get(id(d.alias.guid));
	if (!target || depth > 5) return { hex: '?', from: '' };
	return { hex: resolve(target, mode, depth + 1).hex, from: target.name.split('/').pop() };
}

const shown = ['brand-primary', 'surface-default', 'surface-subtle', 'text-default', 'text-subtle', 'text-button', 'border-default', 'success-primary', 'success-secondary'];
const tokens = shown.map((short) => {
	const v = vars.find((x) => x.name.endsWith(`/color-${short}`));
	return { name: `color-${short}`, values: modes.map((m) => resolve(v, m.id)) };
});
const ramps = ['Royal Blue', 'Midnight', 'Gray', 'Ember'].map((name) => ({
	name,
	steps: vars
		.filter((v) => v.name.startsWith(`Core/${name}/`))
		.map((v) => [Number(v.name.split('-').pop()), resolve(v, modes[0].id).hex])
		.sort((a, b) => a[0] - b[0]),
}));
const core = vars.filter((v) => v.name.startsWith('Core/')).length;
const out = { modes: modes.map((m) => m.name), tokens, ramps, counts: { colours: vars.length, semantic: vars.length - core, core } };
fs.writeFileSync(outPath, JSON.stringify(out, null, '\t') + '\n');
console.log(`${vars.length} colour variables, ${modes.length} modes -> ${outPath}`);
