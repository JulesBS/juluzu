import gsap from 'gsap';
import type { Engine } from './engine3d';

// The hero: a product that builds itself from 0 to 1, in about thirteen seconds.
// Eighteen cursors (Jules and a crowd of agents) sketch a 3D editor, move it around,
// apply tokens, fill in components, try states, then assemble a jet engine in real 3D.
//
// Everything is one GSAP timeline. It plays once when it comes on screen; a Replay button
// appears when it has finished. (A slider to drag through it was removed: it drew the eye.)
// Sizes are in artboard pixels (1600 x 1000); build.css scales the artboard to fit.

type R = [number, number, number, number]; // x, y, width, height
type Way = { t: number; x: number; y: number; ease?: string };

const W = 1600;
const H = 1000;
const STAGE_W = 1076;
const STAGE_H = 744;

const root = document.querySelector<HTMLElement>('[data-build]');
if (root) init(root);

function init(build: HTMLElement) {
	const view = build.querySelector<HTMLElement>('[data-build-view]')!;
	const stage = view.parentElement!;
	const ver = build.querySelector<HTMLElement>('[data-build-ver]')!;
	const phase = build.querySelector<HTMLElement>('[data-build-phase]')!;
	const replay = build.querySelector<HTMLButtonElement>('[data-build-replay]')!;
	// The build itself plays for everyone, reduced motion or not (Jules's call, see DECISIONS.md).
	// Reduced motion only stills the engine's idle sway, which never ends.
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- the cast ---------- */
	const cast: { id: string; name: string; color: string; ambient?: [number, number, number] }[] = [
		{ id: 'jules', name: 'Jules', color: '#14151a' },
		{ id: 'research', name: 'Research', color: '#9c6ade' },
		{ id: 'flow', name: 'Flows', color: '#12a594' },
		{ id: 'layout', name: 'Layout', color: '#2f6bff' },
		{ id: 'structure', name: 'Structure', color: '#7a5cff', ambient: [2.9, 6.2, 5] },
		{ id: 'grid', name: 'Grid', color: '#0aa5c2', ambient: [3.6, 6.4, 4] },
		{ id: 'tokens', name: 'Tokens', color: '#e0457b' },
		{ id: 'type', name: 'Type', color: '#f08c00', ambient: [5.2, 8.6, 4] },
		{ id: 'spacing', name: 'Spacing', color: '#e03131', ambient: [5.5, 9, 4] },
		{ id: 'theme', name: 'Dark mode', color: '#495057' },
		{ id: 'components', name: 'Components', color: '#0d9f6e' },
		{ id: 'icons', name: 'Icons', color: '#1098ad' },
		{ id: 'forms', name: 'Forms', color: '#ae3ec9' },
		{ id: 'states', name: 'States', color: '#f76707' },
		{ id: 'qa', name: 'QA', color: '#2b8a3e', ambient: [7.2, 11.8, 9] },
		{ id: 'copy', name: 'Copy', color: '#5c7cfa' },
		{ id: 'a11y', name: 'Contrast', color: '#087f5b', ambient: [6.6, 11.4, 7] },
		{ id: 'model', name: '3D', color: '#d6336c' },
		{ id: 'rig', name: 'Rigging', color: '#1c7ed6' },
		{ id: 'light', name: 'Materials', color: '#f59f00' },
		{ id: 'motion', name: 'Motion', color: '#37b24d' },
	];
	const colorOf = Object.fromEntries(cast.map((c) => [c.id, c.color]));

	/* ---------- the artboard ---------- */
	view.insertAdjacentHTML(
		'afterbegin',
		`<div class="build-scaler"><div class="art"><div class="cols">${'<i></i>'.repeat(12)}</div></div><div class="over"></div></div>`,
	);
	const scaler = view.querySelector<HTMLElement>('.build-scaler')!;
	const art = view.querySelector<HTMLElement>('.art')!;
	const over = view.querySelector<HTMLElement>('.over')!;

	const nodes: Record<string, HTMLElement> = {};
	const extras = '<i class="sel"><b></b></i><i class="gx"></i><i class="gx"></i><i class="gy"></i><i class="gy"></i>';
	function node(id: string, cls: string, body: string | null, wire = '', parent: HTMLElement = art) {
		const n = document.createElement('div');
		n.className = `n n-${cls}${parent === art ? '' : ' sub'}`;
		n.innerHTML = (wire ? `<div class="n-wire">${wire}</div>` : '') + (body === null ? '' : `<div class="n-body">${body}</div>`) + extras;
		parent.append(n);
		nodes[id] = n;
		return n;
	}
	const icon = (d: string) =>
		`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

	node('logo', 'logo', icon('M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5'));
	node('title', 'title', '<span>Jet engine</span><em>Draft</em>', 'title');
	node('tabs', 'tabs', '<i class="pill"></i><span>Build</span><span>Present</span><span>Share</span>');
	const avatars = node('avatars', 'avatars', null);
	avatars.innerHTML = cast
		.slice(0, 6)
		.map((c) => `<i style="--ac:${c.color}">${c.name[0]}</i>`)
		.join('') + '<b></b>';
	node('share', 'share', 'Publish');

	const rail = node('rail', 'rail', null, 'tools');
	rail.insertAdjacentHTML('afterbegin', '<i class="rail-on"></i>');
	// The left bar opens into the token panel during the Tokens step. Light and dark values for each colour.
	const TOKEN_COLOURS: [string, string, string, string][] = [
		['Canvas', '--a-bg', '#ECEEF4', '#111216'],
		['Surface', '--a-card', '#FFFFFF', '#1C1E24'],
		['Ink', '--a-ink', '#14151A', '#F3F4F6'],
		['Muted', '--a-ink2', '#6A7180', '#9BA1AD'],
		['Line', '--a-line', '#DDE1E9', '#30333C'],
		['Accent', '--accent', '#787E8C', '#787E8C'],
	];
	const TOOL_ICONS = [
		'M5 4l5 15 2.5-6.5L19 10z',
		'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
		'M20 12a8 8 0 1 1-2.8-6.1M20 4v5h-5',
		'M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5M9 9h6v6H9z',
		'M4 6h10l6 6-6 6H4zM8 12h.01',
		'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
	];
	// Everything on the sheet has a fixed place (in the sheet's own pixels), so the cursors know where to go.
	const SHEET_AT: [number, number] = [24, 104];
	const picks: { el: string; x: number; y: number }[] = [];
	const put = (cls: string, x: number, y: number, w: number, h: number, html: string, pick = true) => {
		if (pick) picks.push({ el: `[data-pick="${picks.length}"]`, x: SHEET_AT[0] + x + w / 2, y: SHEET_AT[1] + y + h / 2 });
		return `<div class="ti ${cls}" ${pick ? `data-pick="${picks.length - 1}"` : ''} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${html}</div>`;
	};
	const head = (x: number, y: number, text: string) => `<h5 class="ti" style="left:${x}px;top:${y}px"><span>${text}</span></h5>`;
	rail.insertAdjacentHTML(
		'beforeend',
		`<div class="tokp"><div class="sheet">
			<h4 class="ti" style="left:36px;top:26px"><span>Tokens</span></h4>
			<em class="ti tok-mode" style="left:930px;top:36px"><u>Light</u><i></i></em>
			${head(36, 104, 'Colour')}
			${TOKEN_COLOURS.map(([name, v, hex], i) => put('sw', 36 + (i % 3) * 170, 134 + Math.floor(i / 3) * 168, 150, 148, `<i style="background:var(${v})"></i><span>${name}</span><b>${hex}</b>`)).join('')}
			${head(580, 104, 'Type')}
			${put('spec spec-display', 580, 134, 492, 92, '<span>Header title</span><b>64 / 750</b>')}
			${put('spec spec-title', 580, 236, 492, 66, '<span>Heading 1</span><b data-tok-title>40 / 400</b>')}
			${put('spec spec-h2', 580, 312, 492, 52, '<span>Heading 2</span><b>28 / 650</b>')}
			${put('spec spec-body', 580, 374, 492, 44, '<span>Body text</span><b>20 / 500</b>')}
			${put('spec spec-label', 580, 428, 492, 34, '<span>Label</span><b>16 / 600</b>')}
			${head(36, 492, 'Icons')}
			${TOOL_ICONS.map((d, i) => put('ic', 36 + i * 80, 522, 64, 64, icon(d), i % 2 === 0)).join('')}
			${head(580, 492, 'Space')}
			${put('gapd', 580, 522, 220, 64, '<i></i><i></i><i></i><b data-tok-gap>24</b>')}
			${head(840, 492, 'Radius')}
			${put('radd', 840, 522, 232, 64, '<i></i><i></i><i></i><i></i>')}
			${head(36, 622, 'Built from them')}
			${['Default', 'Hover', 'Pressed', 'Disabled'].map((label, i) => put(`pill pill-${i}`, 36 + i * 166, 652, 150, 52, `<span>${label}</span>`)).join('')}
			${put('made', 720, 652, 352, 52, '<span class="ctl-toggle" style="--tog:1"></span><span class="ctl-slider" style="--val:0.6"></span>', false)}
		</div></div>`,
	);
	const tokp = rail.querySelector<HTMLElement>('.tokp')!;
	// where each kind of thing starts in `picks`
	const P_SPEC = 6;
	const P_ICON = P_SPEC + 5;
	const P_GAP = P_ICON + 3;
	const P_RAD = P_GAP + 1;
	const P_PILL = P_RAD + 1;
	// WCAG contrast between two colours, so the badges shown in dark mode are true for these values.
	const luminance = (hex: string) => {
		const [r, g, b] = [1, 3, 5].map((i) => {
			const v = parseInt(hex.slice(i, i + 2), 16) / 255;
			return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const contrast = (a: string, b: string) => {
		const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
		return ((hi + 0.05) / (lo + 0.05)).toFixed(1);
	};
	const specs = [...tokp.querySelectorAll<HTMLElement>('.spec')];
	specs.forEach((sp, i) => {
		// the label style is set in the muted colour, the others in ink; all on the dark surface
		const ratio = contrast(TOKEN_COLOURS[i === 4 ? 3 : 2][3], TOKEN_COLOURS[1][3]);
		sp.insertAdjacentHTML('beforeend', `<em class="cr">${ratio}:1 AA</em>`);
	});
	TOOL_ICONS.forEach((d, i) => node(`tool${i}`, 'tool', icon(d), '', rail));

	node(
		'stage',
		'stage',
		`<div class="stage-sky"></div><div class="stage-floor"></div>
		<div class="eng-box"><img src="/work/engine-engine.webp" alt="" /><canvas></canvas>
		${[['Fan', 24], ['Compressor', 92], ['Turbine', 30]].map(([t, lead]) => `<span class="eng-tag" data-tag="${String(t).toLowerCase()}" style="--lead:${lead}px"><i></i><u>${t}</u></span>`).join('')}</div>`,
		'3D view',
	);
	node('caption', 'caption', '<span class="round" data-go="-1">‹</span><p><b data-step-n>Step 1 of 6</b><u data-typed></u></p><span class="round" data-go="1">›</span>');

	const steps = node('steps', 'steps', null, 'steps');
	steps.insertAdjacentHTML('afterbegin', '<i class="tile-on"></i>');
	const crops = ['50% 50%/150%', '20% 62%/330%', '48% 55%/300%', '74% 60%/320%', '60% 20%/230%', '50% 50%/110%'];
	crops.forEach((cr, i) => {
		const [tp, tz] = cr.split('/');
		node(`tile${i}`, 'tile', `<i class="thumb" style="--tp:${tp};--tz:${tz}"></i><b>${i + 1}</b>`, '', steps);
	});
	node('tileAdd', 'tile n-add', '+', '', steps);

	const panel = node('panel', 'panel', null, 'properties');
	node('phead', 'phead', '<span>Properties</span><small>Fan</small>', '', panel);
	const field = (a: string, b: string, c: string) => `<span class="ctl-field"><i>${a}</i><i>${b}</i><i>${c}</i></span>`;
	[
		['Position', field('0.0', '1.2', '0.0')],
		['Rotation', field('0°', '24°', '0°')],
		['Explode', '<span class="ctl-slider"></span>'],
		['Air flow', '<span class="ctl-toggle"></span>'],
		['Labels', '<span class="ctl-toggle"></span>'],
	].forEach(([label, ctl], i) => node(`row${i}`, 'prow', `<span>${label}</span>${ctl}`, '', panel));
	node(
		'swatch',
		'pswatch',
		['#b4bac3', '#f3f4f6', '#c19350', '#2b2e35', '#cf7f3c'].map((c) => `<i style="--sw:${c}"></i>`).join(''),
		'',
		panel,
	);
	node(
		'list',
		'plist',
		[
			['Fan', '#b4bac3', '22 blades'],
			['Compressor', '#868c96', '8 stages'],
			['Combustor', '#ff6a2a', '14 nozzles'],
			['Turbine', '#c19350', '3 stages'],
		]
			.map(([n, c, m]) => `<p><i style="--sw:${c}"></i><span>${n}</span><b>${m}</b></p>`)
			.join(''),
		'',
		panel,
	);
	node('cta', 'pcta', 'Add a step', '', panel);
	// In dark mode the panel shows what the switch really does: the same names, new values.
	const CODE: [string, string, string?][] = [
		["[data-theme='dark'] {", ''],
		['  --canvas: ', '#111216;', '#111216'],
		['  --surface: ', '#1c1e24;', '#1c1e24'],
		['  --ink: ', '#f3f4f6;', '#f3f4f6'],
		['  --muted: ', '#9ba1ad;', '#9ba1ad'],
		['  --line: ', '#30333c;', '#30333c'],
		['  --accent: ', '#d93b12;', '#d93b12'],
		['}', ''],
		['', ''],
		['.button {', ''],
		['  background: ', 'var(--ink);'],
		['  color: ', 'var(--surface);'],
		['}', ''],
	];

	panel.insertAdjacentHTML(
		'beforeend',
		`<div class="codep"><h4>theme.css</h4><pre>${CODE.map(([k, v, chip]) => `<p><span class="ck">${k}</span>${chip ? `<i style="background:${chip}"></i>` : ''}<span class="cv">${v}</span></p>`).join('')}</pre></div>`,
	);
	const codep = panel.querySelector<HTMLElement>('.codep')!;

	/* ---------- floating things ---------- */
	const add = (html: string) => {
		over.insertAdjacentHTML('beforeend', html);
		return over.lastElementChild as HTMLElement;
	};
	// Research: what people said, on sticky notes. Then the flow those notes point to.
	const stickies = [
		['Sales reps are not 3D artists', '#ffe066', 'People'],
		['They demo on a phone, on site', '#ffe066', 'People'],
		['Engineers only trust the real CAD', '#ffe066', 'People'],
		['A demo has two minutes', '#ffa8a8', 'Pain'],
		['Keyframes scare everyone', '#ffa8a8', 'Pain'],
		['CAD files are enormous', '#ffa8a8', 'Pain'],
		['Steps, like slides', '#8ce99a', 'Need'],
		['Share with a link', '#8ce99a', 'Need'],
		['Same on every device', '#8ce99a', 'Need'],
	].map(([text, color, group]) => ({ el: add(`<div class="sticky" style="--sw:${color}">${text}</div>`), group }));
	const heads = ['People', 'Pain', 'Need'].map((h) => add(`<div class="sticky-h">${h}</div>`));
	const circle = add('<i class="circle"></i>');
	// The user flow: steps, decisions and what happens on each branch.
	// `at` is when it appears, counted from the start of the intro.
	const FLOW_NODES: { kind: 'step' | 'ask' | 'end'; label: string; x: number; y: number; at: number; by: string }[] = [
		{ kind: 'step', label: 'Open the app', x: 60, y: 214, at: 2.2, by: 'flow' },
		{ kind: 'ask', label: 'Has a 3D model?', x: 350, y: 188, at: 2.38, by: 'jules' },
		{ kind: 'step', label: 'Import the CAD file', x: 590, y: 124, at: 2.58, by: 'flow' },
		{ kind: 'step', label: 'Pick one from the library', x: 590, y: 304, at: 2.64, by: 'flow' },
		{ kind: 'ask', label: 'Too heavy?', x: 880, y: 98, at: 2.8, by: 'jules' },
		{ kind: 'step', label: 'Optimise it', x: 1130, y: 40, at: 2.96, by: 'flow' },
		{ kind: 'step', label: 'Build the steps', x: 1130, y: 214, at: 3.04, by: 'flow' },
		{ kind: 'step', label: 'Label the parts', x: 1130, y: 384, at: 3.2, by: 'flow' },
		{ kind: 'ask', label: 'Live, or later?', x: 1155, y: 528, at: 3.36, by: 'jules' },
		{ kind: 'step', label: 'Present it live', x: 820, y: 554, at: 3.52, by: 'flow' },
		{ kind: 'step', label: 'Share a link', x: 1130, y: 744, at: 3.58, by: 'flow' },
		{ kind: 'end', label: 'Opens with no install', x: 820, y: 752, at: 3.74, by: 'flow' },
		{ kind: 'end', label: 'Phone', x: 560, y: 500, at: 3.72, by: 'jules' },
		{ kind: 'end', label: 'Headset', x: 560, y: 564, at: 3.78, by: 'jules' },
		{ kind: 'end', label: 'Desktop', x: 560, y: 628, at: 3.84, by: 'jules' },
	];
	const FLOW_LINKS: { d: string; at: number; label?: [string, number, number] }[] = [
		{ d: 'M290,250 H346', at: 2.3 },
		{ d: 'M440,188 V160 H586', at: 2.5, label: ['yes', 452, 176] },
		{ d: 'M440,312 V340 H586', at: 2.5, label: ['no', 452, 334] },
		{ d: 'M820,160 H876', at: 2.74 },
		{ d: 'M970,98 V76 H1126', at: 2.9, label: ['yes', 982, 90] },
		{ d: 'M1060,160 H1100 V240 H1126', at: 2.9, label: ['no', 1066, 150] },
		{ d: 'M1245,112 V210', at: 3.02 },
		{ d: 'M820,340 H1100 V262 H1126', at: 2.98 },
		{ d: 'M1245,286 V380', at: 3.14 },
		{ d: 'M1245,456 V524', at: 3.3 },
		{ d: 'M1155,590 H1054', at: 3.46, label: ['live', 1088, 580] },
		{ d: 'M1245,652 V740', at: 3.46, label: ['later', 1257, 704] },
		{ d: 'M1130,780 H1054', at: 3.68 },
		{ d: 'M820,590 H770 V526 H734', at: 3.66 },
		{ d: 'M820,590 H734', at: 3.66 },
		{ d: 'M820,590 H770 V654 H734', at: 3.66 },
	];
	const flowEl = add(
		`<div class="flow"><svg viewBox="0 0 1600 1000"><defs><marker id="flow-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>${FLOW_LINKS.map(
			(l) => `<path d="${l.d}" pathLength="1" marker-end="url(#flow-tip)"/>`,
		).join('')}</svg>${FLOW_LINKS.map((l) => (l.label ? `<em style="left:${l.label[1]}px;top:${l.label[2]}px">${l.label[0]}</em>` : '')).join('')}${FLOW_NODES.map(
			(n) => `<div class="flow-${n.kind}" style="left:${n.x}px;top:${n.y}px"><span>${n.label}</span></div>`,
		).join('')}</div>`,
	);
	const flowPaths = [...flowEl.querySelectorAll<SVGPathElement>('svg > path')];
	const flowLabels = [...flowEl.querySelectorAll<HTMLElement>('em')];
	const flowNodes = [...flowEl.querySelectorAll<HTMLElement>(':scope > div')];
	const tray = add(
		`<div class="pop pop-tray"><small>Component library</small><div>${['Button', 'Toggle', 'Slider', 'Field', 'Tabs', 'Tile', 'Icon', 'Tooltip'].map((c) => `<i>${c}</i>`).join('')}</div></div>`,
	);
	const variants = add(
		'<div class="pop pop-var"><small>Button states</small><div><i>Default</i><i data-v="hover">Hover</i><i data-v="pressed">Pressed</i><i data-v="off">Disabled</i></div></div>',
	);
	const marquee = add('<i class="marquee"></i>');
	const meas2 = add('<div class="meas">24</div>');
	const tip = add('<div class="tip">Explode<kbd>E</kbd></div>');
	const toast = add(`<div class="toast"><i>${icon('M5 12.5l4.5 4.5L19 7.5')}</i><span>v1.0 shipped</span></div>`);
	const shine = add('<div class="shine"></div>');
	const curs: Record<string, HTMLElement> = {};
	cast.forEach((c) => {
		curs[c.id] = add(
			`<div class="cur${c.id === 'jules' ? ' cur-lead' : ''}" style="--cc:${c.color}"><svg viewBox="0 0 24 24"><path d="M4 2.5l15.5 7.6-6.6 2.2-2.4 6.9z" fill="${c.color}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><span>${c.name}</span></div>`,
		);
	});

	/* ---------- layouts ---------- */
	// The sketch: steps on top, properties on the left. Wrong, and that is the point.
	const L1: Record<string, R> = {
		title: [52, 46, 290, 52],
		steps: [48, 118, 1500, 98],
		panel: [50, 240, 410, 712],
		stage: [486, 236, 1064, 720],
	};
	// Rearranged, on a 24-pixel rhythm.
	const L2: Record<string, R> = {
		logo: [40, 34, 40, 40],
		title: [96, 34, 240, 40],
		tabs: [650, 32, 300, 44],
		avatars: [1150, 34, 270, 40],
		share: [1440, 32, 120, 44],
		rail: [24, 108, 72, 868],
		stage: [120, 108, 1012, 732],
		steps: [120, 864, 1012, 112],
		panel: [1156, 108, 420, 868],
		caption: [306, 756, 640, 60],
	};
	// Tightened to 16.
	const L2b: Record<string, R> = {
		rail: [24, 104, 72, 872],
		stage: [112, 104, 1028, 744],
		steps: [112, 864, 1028, 112],
		panel: [1156, 104, 420, 872],
		caption: [306, 764, 640, 60],
	};
	// Final: the panel gives width back to the 3D view.
	const L3: Record<string, R> = {
		stage: [112, 104, STAGE_W, STAGE_H],
		steps: [112, 864, STAGE_W, 112],
		panel: [1204, 104, 372, 872],
		caption: [330, 764, 640, 60],
	};

	const cur: Record<string, R> = {};
	const born: Record<string, number> = {};
	// Where a piece inside a container sits, worked out from the container's rectangle.
	function rectOf(id: string): R {
		if (cur[id]) return cur[id];
		const num = Number(id.replace(/\D/g, ''));
		if (id.startsWith('tool')) {
			const r = cur.rail;
			return [r[0] + 12, r[1] + 12 + num * 62, 48, 48];
		}
		if (id.startsWith('tile')) {
			const r = cur.steps;
			return id === 'tileAdd' ? [r[0] + 14 + 6 * 148, r[1] + 12, 56, r[3] - 24] : [r[0] + 14 + num * 148, r[1] + 12, 138, r[3] - 24];
		}
		const p = cur.panel;
		const x = p[0] + 20;
		const w = p[2] - 40;
		if (id === 'phead') return [x, p[1] + 20, w, 36];
		if (id.startsWith('row')) return [x, p[1] + 68 + num * 66, w, 54];
		if (id === 'swatch') return [x, p[1] + 398, w, 56];
		if (id === 'cta') return [x, p[1] + p[3] - 72, w, 52];
		return [x, p[1] + 466, w, p[3] - 466 - 84]; // list
	}

	/* ---------- the timeline and its vocabulary ---------- */
	const st = { b: 0, tex: 0, a: 0, typed: 0, gap: 24 };
	// Research and the user flow come first, in their own timeline; `tl` is the build itself.
	// Times in this file are counted from the first sketch, so the intro runs at negative times.
	const D = 4.5;
	const intro = gsap.timeline({ paused: true });
	const tl = gsap.timeline({ paused: true });
	const master = gsap.timeline({ paused: true, onUpdate: apply });
	// In dark mode the build holds still so the token values can be read. TF and TR are times in the
	// build (`tl`): it stops at TF for HOLD seconds, then plays TF to TR slowly over SLOW seconds
	// (the switch back to light and the panel closing), then carries on at normal speed.
	const TF = 6.62;
	const TR = 6.75;
	const HOLD = 1.9;
	const SLOW = 0.7;
	const dark = gsap.timeline({ paused: true }); // what happens during the hold
	const SWITCH: [number, number] = [24 + 1040, 104 + 50];
	const buildTime = (x: number) => (x <= TF ? x : x <= TF + HOLD ? TF : x <= TF + HOLD + SLOW ? TF + ((x - TF - HOLD) / SLOW) * (TR - TF) : x - HOLD - SLOW + (TR - TF));
	const way: Record<string, Way[]> = Object.fromEntries(cast.map((c) => [c.id, []]));
	const at = (c: string, t: number, x: number, y: number, ease?: string) => way[c].push({ t, x, y, ease });

	Object.values(nodes).forEach((n) => gsap.set(n, { '--o': 0, '--k': 0, '--c': 0, '--s': 0, '--g': 0 }));
	gsap.set(art, { '--ak': 0, '--ao': 0, '--rk': 1, '--dark': 0, '--cols': 0, '--accent': 'rgb(120,126,140)' });

	// Words are typed, never dropped in whole. Each entry is typed from its start time, a letter at a time.
	const LETTER = 0.032;
	const words: { el: Element; text: string; t0: number; n: number; held: boolean; per: number; flash: boolean }[] = [];
	// `held` entries are typed during the dark-mode hold, on its clock.
	// `flash` entries get one element per character, so each can flash as it arrives (see .nc in build.css).
	const type = (el: Element | null, t0: number, held = false, per = LETTER, flash = false) => {
		if (!el) return;
		words.push({ el, text: el.textContent ?? '', t0, n: -1, held, per, flash });
		if (flash) el.textContent = '';
	};

	const sel = (id: string, c: string, t0: number, t1: number) => {
		tl.set(nodes[id], { '--sc': colorOf[c], '--s': 1 }, t0).set(nodes[id], { '--s': 0 }, t1);
	};
	// Drag out a new box from its top-left corner.
	function draw(c: string, id: string, r: R, t: number, d = 0.5, rot = 0) {
		const n = nodes[id];
		tl.set(n, { x: r[0], y: r[1], width: 0, height: 0, rotation: rot, '--o': 1 }, t);
		tl.to(n, { width: r[2], height: r[3], duration: d, ease: 'power2.out' }, t);
		sel(id, c, t, t + d + 0.25);
		at(c, t, r[0], r[1]);
		at(c, t + d, r[0] + r[2], r[1] + r[3], 'power2.out');
		cur[id] = r;
		born[id] = t;
	}
	// Pick a box up and put it somewhere else, with guides showing.
	function move(c: string, id: string, to: R, t: number, d = 0.6, grab: [number, number] = [0.5, 0.5]) {
		const from = cur[id];
		const n = nodes[id];
		at(c, t, from[0] + from[2] * grab[0], from[1] + from[3] * grab[1]);
		tl.to(n, { x: to[0], y: to[1], width: to[2], height: to[3], rotation: 0, duration: d, ease: 'power3.inOut' }, t);
		at(c, t + d, to[0] + to[2] * grab[0], to[1] + to[3] * grab[1], 'power3.inOut');
		sel(id, c, t - 0.08, t + d + 0.2);
		tl.set(n, { '--g': 1 }, t).set(n, { '--g': 0 }, t + d + 0.14);
		cur[id] = to;
	}
	// Move without a cursor (things that follow a neighbour).
	const follow = (id: string, to: R, t: number, d = 0.6) => {
		tl.to(nodes[id], { x: to[0], y: to[1], width: to[2], height: to[3], rotation: 0, duration: d, ease: 'power3.inOut' }, t);
		cur[id] = to;
	};
	// A piece inside a container pops into existence as a sketch box.
	const pop = (id: string, t: number) => {
		tl.set(nodes[id], { '--o': 1 }, t).fromTo(nodes[id], { scale: 0.5 }, { scale: 1, duration: 0.28, ease: 'back.out(2.4)' }, t);
		born[id] = t;
	};
	const tokens = (id: string, t: number, d = 0.32) => tl.to(nodes[id], { '--k': 1, duration: d, ease: 'power1.out' }, t);
	const content = (id: string, t: number, d = 0.26) => tl.to(nodes[id], { '--c': 1, duration: d, ease: 'power1.out' }, t);
	// A cursor visits a piece and selects it for a moment.
	const visit = (c: string, id: string, t: number, d = 0.34, where: [number, number] = [0.5, 0.5]) => {
		const r = rectOf(id);
		at(c, t, r[0] + r[2] * where[0], r[1] + r[3] * where[1]);
		sel(id, c, t, t + d);
	};
	const click = (c: string, t: number, x: number, y: number) => {
		const r = add(`<i class="ripple" style="--cc:${colorOf[c]}"></i>`);
		gsap.set(r, { x, y, scale: 0.2 });
		tl.set(r, { opacity: 0.9 }, t).to(r, { scale: 1.5, opacity: 0, duration: 0.45, ease: 'power2.out' }, t);
		tl.to(curs[c], { scale: 0.82, duration: 0.08, yoyo: true, repeat: 1 }, t - 0.04);
		at(c, t, x, y);
	};
	const show = (el: HTMLElement, t0: number, t1: number, x: number, y: number) => {
		gsap.set(el, { x, y, scale: 0.7 });
		tl.to(el, { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(2)' }, t0).to(el, { opacity: 0, scale: 0.9, duration: 0.18 }, t1);
	};

	// A random number source that gives the same numbers every time, so the chaos is repeatable.
	const prng = (seed: number) => () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
		return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
	};

	/* ---------- the script ---------- */

	// -3.6  Research. What people said goes on the wall, then gets sorted.
	const scatter = prng(3);
	const cols: Record<string, number> = { People: 250, Pain: 690, Need: 1130 };
	const rows: Record<string, number> = { People: 0, Pain: 0, Need: 0 };
	// They go up loosely: one to a patch of wall, but thrown wide enough that neighbours can touch or
	// overlap a corner. None ends up hidden under another. The order mixes the themes up.
	const patch = [4, 0, 7, 2, 5, 8, 1, 6, 3];
	stickies.forEach((n, i) => {
		const x0 = 70 + (patch[i] % 3) * 440 + scatter() * 330;
		const y0 = 110 + Math.floor(patch[i] / 3) * 215 + scatter() * 165;
		const r0 = (scatter() - 0.5) * 22;
		const t = 0.15 + i * 0.1;
		gsap.set(n.el, { x: x0, y: y0, rotation: r0, scale: 0.4 });
		intro.to(n.el, { opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(2.2)' }, t);
		type(n.el, t - D + 0.1);
		at(i % 2 ? 'jules' : 'research', t - D, x0 + 110, y0 + 60);
		const y1 = 286 + rows[n.group]++ * 172;
		intro.to(n.el, { x: cols[n.group], y: y1, rotation: (scatter() - 0.5) * 3, duration: 0.5, ease: 'power3.inOut' }, 1.25 + i * 0.03);
		if (i % 3 === 0) at('research', 1.3 + i * 0.05 - D, cols[n.group] + 100, y1 + 50);
		intro.to(n.el, { opacity: 0, scale: 0.7, duration: 0.2 }, 2.1 + i * 0.02);
	});
	heads.forEach((h, i) => {
		gsap.set(h, { x: [250, 690, 1130][i], y: 236 });
		intro.to(h, { opacity: 1, duration: 0.2 }, 1.3 + i * 0.08).to(h, { opacity: 0, duration: 0.2 }, 2.1);
		type(h, 1.3 + i * 0.08 - D);
	});
	// Jules circles the one that decides the product.
	gsap.set(circle, { x: 1118, y: 274 });
	intro.to(circle, { opacity: 1, duration: 0.01 }, 1.78).fromTo(circle, { '--draw': 0 }, { '--draw': 1, duration: 0.32, ease: 'power2.inOut' }, 1.78).to(circle, { opacity: 0, duration: 0.15 }, 2.1);
	at('jules', 1.78 - D, 1130, 300);
	at('jules', 2.08 - D, 1330, 400, 'power2.inOut');

	// The flow those notes point to. Not a straight line: three decisions, and what happens on each side.
	FLOW_NODES.forEach((n, i) => {
		const el = flowNodes[i];
		intro.fromTo(el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2)' }, n.at);
		type(el.querySelector('span'), n.at - D + 0.06);
		at(n.by, n.at - D, n.x + 150, n.y + 60);
	});
	let labelAt = 0;
	FLOW_LINKS.forEach((l, i) => {
		intro.set(flowPaths[i], { opacity: 1 }, l.at).fromTo(flowPaths[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.16, ease: 'power1.inOut' }, l.at);
		if (l.label) intro.to(flowLabels[labelAt++], { opacity: 1, duration: 0.15 }, l.at + 0.08);
	});
	// It makes way for the first sketch.
	tl.to(flowEl, { opacity: 0, scale: 0.94, duration: 0.3, ease: 'power2.in' }, 0.05);
	gsap.set(flowEl, { transformOrigin: '50% 50%' });

	// 0.0  A blank canvas, and Jules.
	at('jules', 0.25, 520, 420);
	click('jules', 0.55, 300, 250);
	tl.to(art, { '--ao': 1, duration: 0.4 }, 0.2);

	// 0.7  Sketch. Four boxes, drawn fast and a bit crooked.
	draw('jules', 'stage', L1.stage, 0.7, 0.6, 0.6);
	draw('layout', 'panel', L1.panel, 0.95, 0.55, -0.8);
	draw('jules', 'steps', L1.steps, 1.5, 0.45, 0.4);
	draw('layout', 'title', L1.title, 1.7, 0.35, -1.2);
	tl.to(art, { '--cols': 1, duration: 0.3 }, 2.2);

	// 2.4  Jules disagrees with his own sketch, and it all gets moved.
	at('jules', 2.3, 700, 180);
	move('jules', 'steps', L2.steps, 2.85, 0.7);
	move('layout', 'panel', L2.panel, 2.7, 0.75);
	move('structure', 'stage', L2.stage, 3.05, 0.65);
	move('layout', 'title', L2.title, 3.5, 0.4);
	draw('structure', 'rail', L2.rail, 3.75, 0.4);
	draw('grid', 'logo', L2.logo, 3.7, 0.22);
	draw('jules', 'tabs', L2.tabs, 3.85, 0.35);
	draw('grid', 'share', L2.share, 4.05, 0.28);
	draw('layout', 'caption', L2.caption, 4.15, 0.38);
	tl.set(nodes.avatars, { x: L2.avatars[0], y: L2.avatars[1], width: L2.avatars[2], height: L2.avatars[3], '--o': 1 }, 0);
	cur.avatars = L2.avatars;
	// ...and the small pieces appear inside them.
	for (let i = 0; i < 6; i++) pop(`tool${i}`, 4.1 + i * 0.06);
	for (let i = 0; i < 6; i++) pop(`tile${i}`, 4.0 + i * 0.07);
	pop('tileAdd', 4.45);
	['phead', 'row0', 'row1', 'row2', 'row3', 'row4', 'swatch', 'list', 'cta'].forEach((id, i) => pop(id, 3.9 + i * 0.08));
	visit('grid', 'tile2', 4.25, 0.25);
	visit('structure', 'row1', 4.3, 0.25);
	visit('grid', 'tool3', 4.5, 0.25);
	tl.to(art, { '--cols': 0, duration: 0.3 }, 4.6);

	// 4.5  Tokens. The left bar opens into a full sheet of tokens, over the 3D view.
	const SHEET: R = [24, 108, 1108, 868];
	const SHEET_TIGHT: R = [24, 104, 1116, 872];
	const tis = [...tokp.querySelectorAll<HTMLElement>('.ti')];
	const pick = (i: number) => tokp.querySelector<HTMLElement>(picks[i].el)!;
	tl.set(rail, { zIndex: 6 }, 4.5);
	move('tokens', 'rail', SHEET, 4.5, 0.45, [1, 0.2]);
	tl.to(rail, { '--tk': 1, duration: 0.3 }, 4.62);
	// what is on it arrives piece by piece, and its words are typed
	tis.forEach((item, i) => {
		tl.to(item, { '--ti': 1, duration: 0.22, ease: 'power2.out' }, 4.78 + i * 0.045);
		item.querySelectorAll<HTMLElement>('span, b').forEach((w) => {
			const live = w.matches('.sw b, [data-tok-title], [data-tok-gap]');
			if (!live && w.textContent) type(w, 4.8 + i * 0.045);
		});
	});
	// the interface underneath is filled from the same tokens
	tl.to(art, { '--ak': 1, duration: 0.5 }, 4.7);
	const sweep = ['logo', 'title', 'rail', 'tabs', 'stage', 'steps', 'caption', 'share', 'panel'];
	sweep.forEach((id, i) => tokens(id, 4.75 + i * 0.07));
	['tool0', 'tool1', 'tool2', 'tool3', 'tool4', 'tool5'].forEach((id, i) => tokens(id, 4.95 + i * 0.05));
	['tile0', 'tile1', 'tile2', 'tile3', 'tile4', 'tile5', 'tileAdd'].forEach((id, i) => tokens(id, 5.05 + i * 0.05));
	['phead', 'row0', 'row1', 'row2', 'row3', 'row4', 'swatch', 'list', 'cta'].forEach((id, i) => tokens(id, 5.1 + i * 0.06));
	// a cursor on the sheet selects what it is working on
	const work = (c: string, i: number, t: number, d = 0.3) => {
		at(c, t, picks[i].x, picks[i].y);
		tl.set(pick(i), { '--sc': colorOf[c], '--s': 1 }, t).set(pick(i), { '--s': 0 }, t + d);
	};
	// corners overshoot, then settle
	tl.to(art, { '--rk': 2.3, duration: 0.3, ease: 'power2.out' }, 5.05).to(art, { '--rk': 1, duration: 0.4, ease: 'back.out(2.5)' }, 5.4);
	// three accents tried on the Accent swatch; the third one stays
	[
		['rgb(47,107,255)', 5.15],
		['rgb(13,159,110)', 5.5],
		['rgb(217,59,18)', 5.85],
	].forEach(([col, t]) => {
		tl.to(art, { '--accent': col as string, duration: 0.18 }, t as number);
		click('tokens', t as number, picks[5].x, picks[5].y - 20);
	});
	tl.set(pick(5), { '--sc': colorOf.tokens, '--s': 1 }, 5.1).set(pick(5), { '--s': 0 }, 6.05);
	// type: the title gets its weight
	content('title', 5.35);
	type(nodes.title.querySelector('span'), 5.35);
	work('type', P_SPEC + 1, 5.5, 0.6);
	tl.to([nodes.title, rail], { '--tw': 700, '--tl': '-0.025em', duration: 0.3 }, 5.7);
	work('type', P_SPEC, 6.15, 0.25);
	// spacing: 24 becomes 16, on the sheet and in the interface
	gsap.set(meas2, { x: 1144, y: 470 });
	tl.to(meas2, { opacity: 1, duration: 0.15 }, 5.75).to(meas2, { opacity: 0, duration: 0.2 }, 6.25);
	tl.to(st, { gap: 16, duration: 0.4, ease: 'power2.inOut' }, 5.95);
	tl.to(meas2, { x: 1148, '--mw': '16px', duration: 0.4, ease: 'power2.inOut' }, 5.95);
	work('spacing', P_GAP, 5.75, 0.6);
	at('spacing', 6.4, 1148, 500);
	follow('rail', SHEET_TIGHT, 5.95, 0.4);
	(['stage', 'steps', 'panel', 'caption'] as const).forEach((id) => follow(id, L2b[id], 5.95, 0.4));
	work('grid', P_RAD, 5.9, 0.3);
	work('structure', P_ICON, 5.3, 0.3);
	work('layout', P_PILL, 5.6, 0.3);
	work('layout', P_PILL + 2, 6.1, 0.3);

	// 6.3  Dark mode. The switch is on the sheet; the whole interface follows, and the panel on the
	// right shows the CSS behind it. The timeline holds here (see HOLD) while the values change,
	// then switches back and the sheet closes into the tool rail.
	click('theme', 6.3, ...SWITCH);
	at('a11y', 6.45, 900, 380);
	at('components', 6.5, 420, 640);
	tl.to(art, { '--dark': 1, duration: 0.25 }, 6.32);
	tl.to(panel, { '--cd': 1, duration: 0.2 }, 6.36);
	tl.to(art, { '--dark': 0, duration: 0.05 }, TF + 0.01);
	tl.to(panel, { '--cd': 0, duration: 0.04 }, TF + 0.02);
	tl.to(rail, { '--tk': 0, duration: 0.04 }, TF + 0.055);
	follow('rail', L2b.rail, TF + 0.06, TR - TF - 0.06);
	tl.set(rail, { zIndex: 0 }, TR);

	// 6.7  Components. Pieces fly out of the library and land where they belong.
	show(tray, 6.78, 8.1, 150, 250);
	const fly = (id: string, t: number, slot: number) => {
		const g = add('<i class="ghost"></i>');
		const r = rectOf(id);
		const sx = 150 + 16 + (slot % 2) * 112 + 50;
		const sy = 250 + 46 + Math.floor(slot / 2) * 50 + 20;
		gsap.set(g, { x: sx, y: sy, width: 100, height: 40 });
		tl.set(g, { opacity: 1 }, t - 0.24)
			.to(g, { x: r[0], y: r[1], width: r[2], height: r[3], duration: 0.24, ease: 'power3.in' }, t - 0.24)
			.to(g, { opacity: 0, duration: 0.12 }, t);
	};
	(
		[
			['tabs', 6.85, 4],
			['share', 6.95, 0],
			['tool1', 7.04, 6],
			['tool4', 7.31, 6],
			['tile0', 7.15, 5],
			['tile3', 7.42, 5],
			['row0', 7.39, 3],
			['row2', 7.57, 2],
			['row3', 7.66, 1],
			['cta', 8.02, 0],
			['caption', 7.95, 7],
		] as [string, number, number][]
	).forEach(([id, t, slot]) => fly(id, t, slot));
	['logo', 'tabs', 'share'].forEach((id, i) => content(id, 6.75 + i * 0.1));
	nodes.tabs.querySelectorAll('span').forEach((sp, i) => type(sp, 6.85 + i * 0.12));
	type(nodes.share.querySelector('.n-body'), 6.95);
	visit('components', 'tabs', 6.8, 0.3);
	visit('components', 'share', 7.0, 0.25);
	for (let i = 0; i < 6; i++) {
		content(`tool${i}`, 6.95 + i * 0.09);
		visit('icons', `tool${i}`, 6.93 + i * 0.09, 0.12);
	}
	tl.set(nodes.tool0, { '--on': 1 }, 7.0);
	for (let i = 0; i < 6; i++) {
		content(`tile${i}`, 7.15 + i * 0.09);
		visit('components', `tile${i}`, 7.13 + i * 0.09, 0.12);
	}
	content('tileAdd', 7.7);
	tl.to(steps, { '--c': 1, duration: 0.2 }, 7.25);
	['phead', 'row0', 'row1', 'row2', 'row3', 'row4', 'swatch', 'list', 'cta'].forEach((id, i) => {
		content(id, 7.3 + i * 0.09);
		visit('forms', id, 7.28 + i * 0.09, 0.12, [0.7, 0.5]);
		if (id === 'list') nodes.list.querySelectorAll('p span').forEach((sp, k) => type(sp, 7.32 + i * 0.09 + k * 0.1));
		else if (id === 'cta') type(nodes.cta.querySelector('.n-body'), 7.32 + i * 0.09);
		else if (id !== 'swatch') type(nodes[id].querySelector('.n-body > span'), 7.32 + i * 0.09);
	});
	content('caption', 7.95);
	visit('copy', 'caption', 7.9, 0.4);

	// 7.9  States. Everything that can be pressed gets pressed.
	gsap.set(nodes.row4, { '--tog': 1 });
	{
		const r = rectOf('row3');
		click('states', 7.95, r[0] + r[2] - 39, r[1] + 27);
		tl.to(nodes.row3, { '--tog': 1, duration: 0.2, ease: 'power2.out' }, 7.97);
		const s = rectOf('row2');
		const x0 = s[0] + s[2] - 164;
		at('states', 8.12, x0 + 30, s[1] + 27);
		tl.to(nodes.row2, { '--val': 0.66, duration: 0.42, ease: 'power2.inOut' }, 8.12);
		at('states', 8.54, x0 + 99, s[1] + 27, 'power2.inOut');
		sel('row2', 'states', 8.1, 8.6);
	}
	click('jules', 8.2, 800, 54);
	tl.to(nodes.tabs, { '--tab': 1, duration: 0.25, ease: 'power3.out' }, 8.22).to(nodes.tabs, { '--tab': 0, duration: 0.25, ease: 'power3.out' }, 8.75);
	click('jules', 8.72, 700, 54);
	{
		const r = rectOf('tool3');
		click('qa', 8.3, r[0] + 24, r[1] + 24);
		tl.to(rail, { '--tool': 3, duration: 0.22, ease: 'power3.out' }, 8.32).to(rail, { '--tool': 0, duration: 0.22, ease: 'power3.out' }, 8.9);
		tl.set(nodes.tool0, { '--on': 0 }, 8.36).set(nodes.tool3, { '--on': 1 }, 8.36).set(nodes.tool3, { '--on': 0 }, 8.94).set(nodes.tool0, { '--on': 1 }, 8.94);
		show(tip, 8.38, 8.86, r[0] + 62, r[1] + 8);
		const r0 = rectOf('tool0');
		click('qa', 8.88, r0[0] + 24, r0[1] + 24);
	}
	{
		const r = rectOf('tile2');
		click('components', 8.45, r[0] + 70, r[1] + 44);
		tl.to(steps, { '--tile': 2, duration: 0.25, ease: 'power3.out' }, 8.47).to(steps, { '--tile': 0, duration: 0.25, ease: 'power3.out' }, 9.0);
	}
	{
		const r = rectOf('cta');
		click('forms', 8.6, r[0] + r[2] / 2, r[1] + 26);
		tl.to(nodes.cta, { scale: 0.93, duration: 0.09 }, 8.6).to(nodes.cta, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, 8.7);
		show(variants, 8.5, 9.15, r[0] - 150, r[1] - 150);
	}
	{
		// QA drags a selection across every step at once.
		const r = L3.steps;
		gsap.set(marquee, { x: r[0] + 4, y: r[1] + 2, width: 0, height: 0 });
		tl.set(marquee, { opacity: 1 }, 9.45)
			.to(marquee, { width: 920, height: 106, duration: 0.3, ease: 'power2.out' }, 9.45)
			.to(marquee, { opacity: 0, duration: 0.15 }, 9.95);
		at('qa', 9.45, r[0] + 4, r[1] + 2);
		at('qa', 9.75, r[0] + 924, r[1] + 108, 'power2.out');
		for (let i = 0; i < 6; i++) sel(`tile${i}`, 'qa', 9.5 + i * 0.04, 9.95);
	}

	tl.to(nodes.row2, { '--val': 0, duration: 0.3, ease: 'power2.inOut' }, 9.0);

	// 8.4  One more layout change: the panel gives width back to the 3D view.
	at('jules', 8.42, 1120, 420);
	move('layout', 'panel', L3.panel, 8.75, 0.55, [0, 0.45]);
	(['stage', 'steps', 'caption'] as const).forEach((id) => follow(id, L3[id], 8.75, 0.55));
	sel('stage', 'jules', 8.75, 9.4);
	const typed = 'Air is pulled in by the fan.';
	tl.to(st, { typed: typed.length, duration: typed.length * LETTER, ease: 'none' }, 8.85);
	visit('copy', 'caption', 8.85, 0.65, [0.72, 0.5]);

	// 9.2  The engine. Real 3D: the parts arrive as a CAD drawing, white with inked edges.
	tl.to(st, { b: 1, duration: 2.1, ease: 'none' }, 9.25);
	// 11.35  Materials. A sweep from intake to exhaust turns the drawing into metal, paint and shadow.
	const MATS = 11.35;
	tl.to(st, { tex: 1, duration: 1.0, ease: 'power1.inOut' }, MATS);
	click('light', MATS - 0.02, 300, 420);
	at('light', MATS + 1.0, 1080, 400, 'power1.inOut');
	// a seeded wander inside the 3D view for the 3D crowd
	const rnd = prng(7);
	(['model', 'rig', 'light', 'motion'] as const).forEach((c, k) => {
		for (let t = 9.2 + k * 0.12; t < (c === 'light' ? 11.1 : 12.2); t += 0.38 + rnd() * 0.25) {
			at(c, t, 220 + rnd() * 860, 180 + rnd() * 520);
		}
	});
	sel('stage', 'model', 9.2, 9.7);
	visit('jules', 'stage', 9.7, 0.01, [0.55, 0.5]);
	at('jules', 10.6, 640, 620);
	for (let i = 0; i < 6; i++) {
		tl.to(nodes[`tile${i}`], { '--img': 1, duration: 0.3 }, 10.7 + i * 0.12);
		visit('motion', `tile${i}`, 10.68 + i * 0.12, 0.14);
	}
	view.querySelectorAll<HTMLElement>('.eng-tag').forEach((tag, i) => {
		tl.to(tag, { '--tg': 1, duration: 0.3, ease: 'back.out(2)' }, 12.15 + i * 0.1);
		type(tag.querySelector('u'), 12.2 + i * 0.1);
	});

	// 12.3  It runs. Everyone lets go.
	tl.to(st, { a: 1, duration: 1.3, ease: 'power2.in' }, 12.25);
	const SHIP = 12.75;
	click('jules', SHIP - 0.05, 1500, 54);
	tl.to(nodes.share, { scale: 0.92, duration: 0.08 }, SHIP - 0.05).to(nodes.share, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, SHIP + 0.05);
	gsap.set(toast, { y: 26 });
	type(toast.querySelector('span'), SHIP + 0.2);
	tl.to(toast, { opacity: 1, y: 0, duration: 0.3, ease: 'back.out(2)' }, SHIP + 0.1).to(toast, { opacity: 0, y: -12, duration: 0.25 }, SHIP + 0.9);
	gsap.set(shine, { '--sx': '-120%' });
	tl.to(shine, { opacity: 1, duration: 0.1 }, SHIP + 0.1)
		.to(shine, { '--sx': '420%', duration: 0.85, ease: 'power2.inOut' }, SHIP + 0.1)
		.to(shine, { opacity: 0, duration: 0.15 }, SHIP + 0.9);
	const burst = prng(11);
	for (let i = 0; i < 34; i++) {
		const c = cast[1 + (i % (cast.length - 1))].color;
		const dot = add(`<i class="confetti" style="--sw:${c}"></i>`);
		const a = Math.PI * (0.1 + burst() * 0.8);
		const far = 160 + burst() * 420;
		gsap.set(dot, { x: 1500, y: 54, rotation: burst() * 360 });
		tl.set(dot, { opacity: 1 }, SHIP)
			.to(dot, { x: 1500 - Math.cos(a) * far * 1.5, duration: 1.0, ease: 'power2.out' }, SHIP)
			.to(dot, { y: 54 + Math.sin(a) * far, rotation: '+=220', duration: 1.0, ease: 'power1.in' }, SHIP)
			.to(dot, { opacity: 0, duration: 0.25 }, SHIP + 0.8);
	}
	tl.call(() => engine?.pulse(), [], SHIP);
	const END = 14.7;
	tl.set({}, {}, END);

	/* ---------- cursors: turn the visits into paths, and fill the gaps with wandering ---------- */
	const wander = prng(21);
	// A cursor never stops on nothing. Given a moment in the build, this returns something that is on
	// screen then (a piece of the interface, or an item on the token sheet), a point on it, and a way
	// to mark it as selected. While things are being dragged about there is nothing safe to point at.
	const TOP = ['logo', 'title', 'tabs', 'share', 'rail', 'stage', 'steps', 'panel', 'caption'];
	const SMALL = ['tool0', 'tool1', 'tool2', 'tool3', 'tool4', 'tool5', 'tile0', 'tile1', 'tile2', 'tile3', 'tile4', 'tile5', 'row0', 'row1', 'row2', 'row3', 'row4', 'swatch', 'list', 'cta'];
	function something(t: number): { x: number; y: number; mark: (c: string, d: number) => void } | null {
		if (t > 4.9 && t < TF - 0.25) {
			const i = Math.floor(wander() * picks.length);
			return {
				x: picks[i].x + (wander() - 0.5) * 50,
				y: picks[i].y + (wander() - 0.5) * 24,
				mark: (c, d) => tl.set(pick(i), { '--sc': colorOf[c], '--s': 1 }, t).set(pick(i), { '--s': 0 }, t + d),
			};
		}
		const layout = t < 2.6 ? L1 : t > 3.95 && t < 4.45 ? L2 : t > TR + 0.05 && t < 8.7 ? L2b : t > 9.35 ? { ...L2b, ...L3 } : null;
		if (!layout) return null;
		// The 3D view and the properties panel are big empty boxes until the engine is in: pointing into
		// the middle of one looks like pointing at nothing. Until then, go for their smaller parts.
		const big = (id: string) => (id === 'stage' || id === 'panel') && t > 2.6 && t < 9.6;
		const ids = [...TOP.filter((id) => layout[id] && !big(id)), ...(t > TR ? SMALL : [])].filter((id) => born[id] !== undefined && born[id] < t - 0.2);
		if (!ids.length) return null;
		const id = ids[Math.floor(wander() * ids.length)];
		const r = layout[id] ?? rectOf(id);
		return {
			x: r[0] + r[2] * (0.2 + wander() * 0.6),
			y: r[1] + r[3] * (0.2 + wander() * 0.6),
			mark: (c, d) => sel(id, c, t, t + d),
		};
	}
	// Agents with nothing scripted inspect what is there.
	cast.forEach((c) => {
		if (!c.ambient) return;
		const [t0, t1, n] = c.ambient;
		for (let i = 0; i < n; i++) {
			const t = t0 + ((i + wander() * 0.8) / n) * (t1 - t0);
			const on = something(t);
			if (!on) continue;
			at(c.id, t, on.x, on.y);
			on.mark(c.id, 0.3 + wander() * 0.2);
		}
	});
	const edge = (): [number, number] => {
		const side = Math.floor(wander() * 4);
		const along = wander();
		return side === 0 ? [-80, along * H] : side === 1 ? [W + 60, along * H] : side === 2 ? [along * W, -70] : [along * W, H + 50];
	};
	const joins: number[] = [];
	const moves = gsap.timeline({ paused: true });
	const parked: Record<string, [number, number]> = {};
	// In dark mode four cursors have a job, and each waits where its job starts.
	const ROLE_SPOT: Record<string, [number, number]> = {
		theme: SWITCH,
		a11y: [picks[P_SPEC].x + 120, picks[P_SPEC].y + 20],
		components: [picks[P_PILL].x, picks[P_PILL].y + 8],
		jules: [1300, 200],
	};
	cast.forEach((c) => {
		const el = curs[c.id];
		const pts = way[c.id].sort((a, b) => a.t - b.t);
		if (!pts.length) return;
		const path: Way[] = [];
		const [ex, ey] = c.id === 'jules' ? [-60, 420] : edge();
		const tIn = Math.max(-D, pts[0].t - 0.5);
		path.push({ t: tIn, x: ex, y: ey });
		pts.forEach((p) => {
			const prev = path[path.length - 1];
			const gap = p.t - prev.t;
			if (gap > 0.9 && prev.t > tIn) {
				// a long gap between two jobs: look at something on the way, rather than drift
				const n = Math.floor(gap / 0.6) - 1;
				for (let j = 1; j <= n; j++) {
					const t = prev.t + (gap * j) / (n + 1);
					const on = something(t);
					if (!on) continue;
					path.push({ t, x: on.x, y: on.y });
					on.mark(c.id, 0.34);
				}
			}
			path.push(p);
		});
		// leave when the work ships (or shortly after the last visit, for those who finish early)
		const lastT = path[path.length - 1].t;
		const tOut = c.id === 'jules' ? SHIP + 0.5 : c.id === 'research' || c.id === 'flow' ? lastT + 0.5 : Math.min(SHIP + 0.1 + wander() * 0.45, Math.max(lastT + 0.9, SHIP - 3));
		// with its own work done, it checks things over until it is time to go
		for (let t = lastT + 0.6; t < tOut - 0.3; t += 0.6) {
			const on = something(t);
			if (!on) continue;
			path.push({ t, x: on.x, y: on.y });
			on.mark(c.id, 0.34);
		}
		const [ox, oy] = edge();
		path.push({ t: Math.max(tOut, lastT + 0.3), x: ox, y: oy, ease: 'power2.in' });

		// Through the dark-mode hold, each cursor that is on screen is parked at one spot.
		// The hold's own timeline moves it around from there and brings it back.
		if (path[0].t < TF - 0.1 && path[path.length - 1].t > TR + 0.1) {
			// those without a job in dark mode end up on something on the sheet, and fade out there
			const last = something(TF - 0.4);
			const spot: [number, number] = ROLE_SPOT[c.id] ?? (last ? [last.x, last.y] : [800, 500]);
			const kept = path.filter((q) => q.t < TF - 0.02 || q.t > TR + 0.02);
			kept.push({ t: TF, x: spot[0], y: spot[1] }, { t: TR, x: spot[0], y: spot[1] });
			kept.sort((a, b) => a.t - b.t);
			path.length = 0;
			path.push(...kept);
			parked[c.id] = spot;
		}

		gsap.set(el, { x: path[0].x, y: path[0].y });
		// it fades in as it comes, so it is never seen sitting at the edge
		moves.to(el, { opacity: 1, duration: 0.3, ease: 'power1.in' }, tIn + D);
		for (let i = 1; i < path.length; i++) {
			const d = path[i].t - path[i - 1].t;
			if (d < 0.02) moves.set(el, { x: path[i].x, y: path[i].y }, path[i].t + D);
			else moves.to(el, { x: path[i].x, y: path[i].y, duration: d, ease: path[i].ease ?? 'power2.inOut' }, path[i - 1].t + D);
		}
		moves.to(el, { opacity: 0, duration: 0.15 }, path[path.length - 1].t - 0.1 + D);
		joins.push(tIn);
	});
	joins.sort((a, b) => a - b);
	avatars.querySelectorAll<HTMLElement>('i').forEach((a, i) => {
		tl.to(a, { '--av': 1, duration: 0.3, ease: 'back.out(3)' }, Math.max(4.9, joins[i] ?? 5));
	});
	tl.to(avatars.querySelector('b'), { '--avn': 1, duration: 0.2 }, 5.2);

	/* ---------- the hold in dark mode ----------
	   Short, and every cursor on screen is doing something you can see:
	     Dark mode  flips each colour to its dark value
	     Contrast   checks every text style against the dark surface
	     Components presses the buttons that are built from the tokens
	     Jules      reads the CSS as it is written
	   Everyone else steps out and comes back when the build resumes. */
	const tokSw = [...tokp.querySelectorAll<HTMLElement>('.sw')];
	const flipAt = (i: number) => 0.22 + i * 0.12;
	const END_HOLD = HOLD + SLOW;
	// `moves` owns each cursor's x, y and opacity. The hold never touches those: it shifts the cursor
	// by an offset from its parking spot (--hx, --hy) and hides it with --out. Rewinding then cannot
	// leave a cursor where the other timeline did not put it.
	Object.values(curs).forEach((el) => gsap.set(el, { '--hx': '0px', '--hy': '0px', '--out': 0 }));
	const go = (c: string, x: number, y: number, t: number, d = 0.14) =>
		dark.to(curs[c], { '--hx': `${x - ROLE_SPOT[c][0]}px`, '--hy': `${y - ROLE_SPOT[c][1]}px`, duration: d, ease: 'power2.inOut' }, t);
	const choose = (c: string, i: number, t: number, d = 0.2) => dark.set(pick(i), { '--sc': colorOf[c], '--s': 1 }, t).set(pick(i), { '--s': 0 }, t + d);

	// Dark mode: each colour changes value in turn, with a flash
	tokSw.slice(0, 5).forEach((sw, i) => {
		dark.fromTo(sw, { '--fl': 1 }, { '--fl': 0, duration: 0.7, ease: 'power1.out' }, flipAt(i));
		go('theme', picks[i].x, picks[i].y + 14, flipAt(i) - 0.1, 0.11);
		choose('theme', i, flipAt(i), 0.13);
	});
	go('theme', SWITCH[0], SWITCH[1], HOLD - 0.4, 0.35);
	{
		const r = add(`<i class="ripple" style="--cc:${colorOf.theme}"></i>`);
		gsap.set(r, { x: SWITCH[0], y: SWITCH[1], scale: 0.2 });
		dark.set(r, { opacity: 0.9 }, HOLD - 0.03).to(r, { scale: 1.5, opacity: 0, duration: 0.45, ease: 'power2.out' }, HOLD - 0.03);
	}

	// Contrast: a ratio appears beside each text style as it is checked
	specs.forEach((sp, i) => {
		const t = 0.38 + i * 0.22;
		go('a11y', picks[P_SPEC + i].x + 120, picks[P_SPEC + i].y + 16, t - 0.14);
		choose('a11y', P_SPEC + i, t, 0.2);
		dark.to(sp.querySelector('.cr'), { '--cr': 1, duration: 0.18, ease: 'back.out(2.5)' }, t + 0.08);
	});
	go('a11y', ROLE_SPOT.a11y[0], ROLE_SPOT.a11y[1], END_HOLD - 0.4, 0.4);

	// Components: the buttons are pressed, the toggle flipped
	[0, 1, 2].forEach((k) => {
		const t = 0.5 + k * 0.3;
		go('components', picks[P_PILL + k].x, picks[P_PILL + k].y + 8, t - 0.14);
		choose('components', P_PILL + k, t, 0.2);
		dark.to(pick(P_PILL + k), { scale: 0.92, duration: 0.07, yoyo: true, repeat: 1 }, t);
	});
	{
		const toggle = tokp.querySelector<HTMLElement>('.made .ctl-toggle')!;
		go('components', SHEET_AT[0] + 745, SHEET_AT[1] + 682, 1.32, 0.16);
		dark.to(toggle, { '--tog': 0, duration: 0.14 }, 1.5).to(toggle, { '--tog': 1, duration: 0.14 }, 1.72);
	}
	go('components', ROLE_SPOT.components[0], ROLE_SPOT.components[1], END_HOLD - 0.4, 0.4);

	// The CSS behind the switch is typed in the panel on the right; Jules follows it down the page
	const codeLines = [...codep.querySelectorAll<HTMLElement>('p')];
	codeLines.forEach((line, i) => {
		const t0 = 0.14 + i * 0.105;
		const key = line.querySelector('.ck')!;
		const keyLength = (key.textContent ?? '').length;
		type(key, t0, true, 0.009, true);
		type(line.querySelector('.cv'), t0 + keyLength * 0.009, true, 0.009, true);
		const chip = line.querySelector('i');
		if (chip) dark.fromTo(chip, { scale: 0 }, { scale: 1, duration: 0.18, ease: 'back.out(3)' }, t0 + 0.1);
	});
	dark.to(curs.jules, { '--hx': `${1500 - ROLE_SPOT.jules[0]}px`, '--hy': `${codeLines.length * 41}px`, duration: codeLines.length * 0.105, ease: 'none' }, 0.2);
	go('jules', ROLE_SPOT.jules[0], ROLE_SPOT.jules[1], END_HOLD - 0.4, 0.4);

	// Everyone else steps out, and is back on their spot when the build resumes
	Object.keys(parked).forEach((id) => {
		if (ROLE_SPOT[id]) return;
		dark.to(curs[id], { '--out': 1, duration: 0.18 }, 0).to(curs[id], { '--out': 0, duration: 0.2 }, END_HOLD - 0.25);
	});
	dark.set({}, {}, HOLD + SLOW);

	// `tl`, `moves` and `dark` are not children of the master: apply() sets their time from the
	// master's, in that order. That is how the build can hold and then run slowly for a moment, and
	// the order matters: `dark` takes over the cursors from wherever `moves` has just put them.
	master.add(intro.paused(false), 0);
	master.set({}, {}, D + END + HOLD + SLOW - (TR - TF));

	/* ---------- what changes every frame ---------- */
	const phases: [number, string][] = [
		[-1.5, 'Research'],
		[0.1, 'User flow'],
		[0.7, 'Blank canvas'],
		[2.25, 'Sketch'],
		[4.6, 'Layout'],
		[6.7, 'Tokens'],
		[7.9, 'Components'],
		[9.2, 'States'],
		[MATS, '3D'],
		[12.35, 'Materials'],
		[SHIP, 'First run'],
		[99, 'Shipped. Try it.'],
	];
	const versions: [number, number][] = [
		[0.7, 0],
		[2.25, 0.1],
		[3.6, 0.2],
		[4.6, 0.3],
		[5.7, 0.4],
		[6.7, 0.5],
		[7.9, 0.6],
		[8.6, 0.7],
		[9.2, 0.8],
		[SHIP, 0.9],
		[99, 1],
	];
	const tokHex = tokSw.map((r) => r.querySelector<HTMLElement>('b')!);
	const tokTitle = tokp.querySelector<HTMLElement>('[data-tok-title]')!;
	const tokGap = tokp.querySelector<HTMLElement>('[data-tok-gap]')!;
	const tokMode = tokp.querySelector<HTMLElement>('.tok-mode u')!;
	const typedEl = view.querySelector<HTMLElement>('[data-typed]')!;
	const stepEl = view.querySelector<HTMLElement>('[data-step-n]')!;
	const badge = nodes.title.querySelector<HTMLElement>('em')!;
	const canvas = view.querySelector<HTMLCanvasElement>('canvas')!;
	const countEl = avatars.querySelector<HTMLElement>('b')!;
	const labelled = Object.entries(nodes).filter(([, n]) => !n.classList.contains('sub'));
	let engine: Engine | undefined;
	// When the camera starts to pull back and how long it takes (build time, like the script),
	// and how long the push in lasts (master time).
	const CAM_OUT = 7.75;
	const CAM_FOR = 2.6;
	const CAM_DRIFT = D + CAM_OUT + HOLD + SLOW;
	let visible = false;

	function apply() {
		const x = master.time() - D;
		const holding = x > TF && x < TF + HOLD + SLOW;
		const t = x < 0 ? x : buildTime(x);
		tl.time(Math.max(0, t));
		moves.time(Math.max(0, (holding ? TF : t) + D));
		const dk = Math.min(HOLD + SLOW, Math.max(0, x - TF));
		dark.time(dk);
		// The camera: close on the work while it is being made, then back to show the whole product
		// as the engine goes in. `--drift` is a slow push in, so the close-up never sits still.
		const pull = Math.min(1, Math.max(0, (t - CAM_OUT) / CAM_FOR));
		const cam = (1 - pull * pull * (3 - 2 * pull)).toFixed(4);
		view.style.setProperty('--cam', cam);
		// The stage fades its edges by the same amount, so the close-up never leaves the frame.
		stage.style.setProperty('--cam', cam);
		view.style.setProperty('--drift', Math.min(1, Math.max(0, master.time() / CAM_DRIFT)).toFixed(4));
		ver.textContent = `v${versions.find(([end]) => t < end)![1].toFixed(1)}`;
		phase.textContent = holding && x < TF + HOLD ? 'Dark mode' : phases.find(([end]) => t < end)![1];
		setLive(master.progress() >= 1);
		if (!live.on) typedEl.textContent = typed.slice(0, Math.round(st.typed));
		badge.textContent = t >= SHIP ? 'v1.0' : 'Draft';
		for (const w of words) {
			const n = Math.min(w.text.length, Math.max(0, Math.round(((w.held ? dk : t) - w.t0) / w.per)));
			if (n === w.n) continue;
			w.n = n;
			if (!w.flash) {
				w.el.textContent = w.text.slice(0, n);
				continue;
			}
			while (w.el.childElementCount > n) w.el.lastElementChild!.remove();
			for (let i = w.el.childElementCount; i < n; i++) {
				const ch = document.createElement('span');
				ch.className = 'nc';
				ch.textContent = w.text[i];
				w.el.append(ch);
			}
		}
		// the token panel shows the values the interface is using right now
		tokHex.forEach((b, i) => {
			let v = TOKEN_COLOURS[i][2];
			if (i === 5) v = t < 5.15 ? '#787E8C' : t < 5.5 ? '#2F6BFF' : t < 5.85 ? '#0D9F6E' : '#D93B12';
			else if (dk >= flipAt(i) && t < TF + 0.03) v = TOKEN_COLOURS[i][3];
			if (b.textContent !== v) b.textContent = v;
		});
		tokTitle.textContent = t < 5.85 ? '40 / 400' : '40 / 700';
		tokGap.textContent = String(Math.round(st.gap));
		tokp.style.setProperty('--gapv', `${st.gap.toFixed(1)}px`);
		tokMode.textContent = t >= 6.34 && t < TF + 0.03 ? 'Dark' : 'Light';
		const g = String(Math.round(st.gap));
		if (meas2.textContent !== g) meas2.textContent = g;
		const n = joins.filter((j) => j <= t).length;
		countEl.textContent = n > 6 ? `+${n - 6}` : '';
		labelled.forEach(([, el]) => {
			if (el.style.getPropertyValue('--s') !== '1') return;
			el.querySelector('.sel b')!.textContent = `${Math.round(Number(gsap.getProperty(el, 'width')))} × ${Math.round(Number(gsap.getProperty(el, 'height')))}`;
		});
		if (engine) {
			engine.setBuild(st.b);
			engine.setTexture(st.tex);
			engine.setAlive(st.a);
			engine.setRunning(visible && st.b > 0);
		} else art.style.setProperty('--poster', String(st.b));
		canvas.style.pointerEvents = t >= SHIP ? 'auto' : 'none';
	}

	/* ---------- once it has shipped, it works ---------- */
	// The six steps of the presentation the product was built to give.
	const STEPS = [
		{ cap: 'Air is pulled in by the fan.', explode: 0, yaw: 0, pitch: 0 },
		{ cap: 'Most of it goes around the core. That is the thrust.', explode: 0, yaw: 0.5, pitch: -0.04 },
		{ cap: 'The rest is squeezed by eight compressor stages.', explode: 0.42, yaw: -0.2, pitch: 0.08 },
		{ cap: 'Fuel burns in the combustor.', explode: 0.6, yaw: -0.55, pitch: 0.06 },
		{ cap: 'The hot gas spins the turbine, which drives the fan.', explode: 0.6, yaw: -1.0, pitch: 0.04 },
		{ cap: 'Every part, taken apart.', explode: 1, yaw: -0.1, pitch: 0.16 },
	];
	const live = { on: false, step: 0, explode: 0, air: true, labels: true };
	const swatches = [...nodes.swatch.querySelectorAll<HTMLElement>('i')];

	function showLive() {
		steps.style.setProperty('--tile', String(live.step));
		nodes.row2.style.setProperty('--val', live.explode.toFixed(3));
		nodes.row3.style.setProperty('--tog', live.air ? '1' : '0');
		nodes.row4.style.setProperty('--tog', live.labels ? '1' : '0');
		art.style.setProperty('--lb', live.labels && live.explode < 0.2 ? '1' : '0');
		stepEl.textContent = `Step ${live.step + 1} of ${STEPS.length}`;
		typedEl.textContent = STEPS[live.step].cap;
		engine?.setExplode(live.explode);
		engine?.setAir(live.air);
	}
	function goStep(i: number) {
		live.step = (i + STEPS.length) % STEPS.length;
		live.explode = STEPS[live.step].explode;
		engine?.setView(STEPS[live.step].yaw, STEPS[live.step].pitch);
		showLive();
	}
	function setLive(on: boolean) {
		if (on === live.on) return;
		live.on = on;
		build.toggleAttribute('data-live', on);
		if (on) return;
		// Back in the timeline: put everything the visitor changed back the way the timeline expects it.
		Object.assign(live, { step: 0, explode: 0, air: true, labels: true });
		art.style.removeProperty('--lb');
		stepEl.textContent = `Step 1 of ${STEPS.length}`;
		swatches.forEach((sw, i) => sw.toggleAttribute('data-on', i === 1));
		engine?.setExplode(0);
		engine?.setView(0, 0);
		engine?.setAir(true);
		engine?.setPaint('#f3f4f6');
	}
	swatches.forEach((sw, i) => sw.toggleAttribute('data-on', i === 1));

	art.addEventListener('click', (e) => {
		if (!live.on) return;
		const el = e.target as HTMLElement;
		const tile = el.closest<HTMLElement>('.n-tile');
		if (tile) {
			const i = [...steps.querySelectorAll('.n-tile')].indexOf(tile);
			return goStep(i < STEPS.length ? i : live.step + 1);
		}
		const go = el.closest<HTMLElement>('[data-go]');
		if (go) return goStep(live.step + Number(go.dataset.go));
		if (el.closest('.n-pcta')) return goStep(live.step + 1);
		const sw = el.closest<HTMLElement>('.n-pswatch i');
		if (sw) {
			swatches.forEach((x) => x.toggleAttribute('data-on', x === sw));
			return engine?.setPaint(getComputedStyle(sw).getPropertyValue('--sw').trim());
		}
		if (el.closest('.n-prow') === nodes.row3) live.air = !live.air;
		else if (el.closest('.n-prow') === nodes.row4) live.labels = !live.labels;
		else return;
		showLive();
	});
	// The Explode slider really pulls the engine apart.
	const slider = nodes.row2.querySelector<HTMLElement>('.ctl-slider')!;
	const slide = (e: PointerEvent) => {
		const r = slider.getBoundingClientRect();
		live.explode = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
		showLive();
	};
	nodes.row2.addEventListener('pointerdown', (e) => {
		if (!live.on) return;
		nodes.row2.setPointerCapture(e.pointerId);
		slide(e);
		const stop = () => {
			nodes.row2.removeEventListener('pointermove', slide);
			nodes.row2.removeEventListener('pointerup', stop);
			nodes.row2.removeEventListener('pointercancel', stop);
		};
		nodes.row2.addEventListener('pointermove', slide);
		nodes.row2.addEventListener('pointerup', stop);
		nodes.row2.addEventListener('pointercancel', stop);
	});

	/* ---------- size, 3D, controls ---------- */
	const tags = [...view.querySelectorAll<HTMLElement>('.eng-tag')];
	let scale = 0.5;
	new ResizeObserver(([entry]) => {
		scale = entry.contentRect.width / W;
		scaler.style.setProperty('--bs', scale.toFixed(4));
		engine?.resize(STAGE_W, STAGE_H, scale);
	}).observe(view);

	import('./engine3d')
		.then(({ createEngine }) => {
			engine = createEngine(canvas);
			engine.setCalm(calm);
			engine.resize(STAGE_W, STAGE_H, scale);
			engine.onFrame((labels) => {
				labels.forEach((l) => {
					const tag = tags.find((el) => el.dataset.tag === l.id);
					if (tag) tag.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`;
				});
			});
			art.style.setProperty('--poster', '0');
			apply();
		})
		.catch(() => {
			// No WebGL: the still render of the engine stands in.
			canvas.remove();
		});

	replay.addEventListener('click', () => master.restart());

	build.setAttribute('data-ready', '');
	master.progress(0);
	let started = false;
	new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			if (visible && !started) {
				started = true;
				master.play(0);
			}
			apply();
		},
		{ threshold: 0.2 },
	).observe(view);
}
