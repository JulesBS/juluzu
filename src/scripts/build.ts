import gsap from 'gsap';
import type { Engine } from './engine3d';

// The hero: a product that builds itself from 0 to 1, in about thirteen seconds.
// Eighteen cursors (Jules and a crowd of agents) sketch a 3D editor, move it around,
// apply tokens, fill in components, try states, then assemble a jet engine in real 3D.
//
// Everything is one GSAP timeline, so it can be played, replayed or dragged to any point.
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
	const range = build.querySelector<HTMLInputElement>('[data-build-range]')!;
	const ver = build.querySelector<HTMLElement>('[data-build-ver]')!;
	const phase = build.querySelector<HTMLElement>('[data-build-phase]')!;
	const replay = build.querySelector<HTMLButtonElement>('[data-build-replay]')!;
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- the cast ---------- */
	const cast: { id: string; name: string; color: string; ambient?: [number, number, number] }[] = [
		{ id: 'jules', name: 'Jules', color: '#14151a' },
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
		{ id: 'light', name: 'Lighting', color: '#f59f00' },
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
	[
		'M5 4l5 15 2.5-6.5L19 10z',
		'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
		'M20 12a8 8 0 1 1-2.8-6.1M20 4v5h-5',
		'M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5M9 9h6v6H9z',
		'M4 6h10l6 6-6 6H4zM8 12h.01',
		'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
	].forEach((d, i) => node(`tool${i}`, 'tool', icon(d), '', rail));

	node(
		'stage',
		'stage',
		`<div class="stage-sky"></div><div class="stage-floor"></div>
		<div class="eng-box"><img src="/work/engine-engine.webp" alt="" /><canvas></canvas>
		${[['Fan', 24], ['Compressor', 92], ['Turbine', 30]].map(([t, lead]) => `<span class="eng-tag" data-tag="${String(t).toLowerCase()}" style="--lead:${lead}px"><i></i>${t}</span>`).join('')}</div>`,
		'3D view',
	);
	node('caption', 'caption', '<span class="round">‹</span><p><b>Step 1 of 9</b><u data-typed></u></p><span class="round">›</span>');

	const steps = node('steps', 'steps', null, 'steps');
	steps.insertAdjacentHTML('afterbegin', '<i class="tile-on"></i>');
	const crops = ['50% 50%/150%', '20% 62%/330%', '48% 55%/300%', '74% 60%/320%', '60% 20%/230%', '50% 50%/110%'];
	crops.forEach((cr, i) => {
		const [tp, tz] = cr.split('/');
		node(`tile${i}`, 'tile', `<i class="thumb" style="--tp:${tp};--tz:${tz}"></i><b>${i + 1}</b>`, '', steps);
	});
	node('tileAdd', 'tile n-add', '+', '', steps);

	const panel = node('panel', 'panel', null, 'properties');
	node('phead', 'phead', 'Properties <small>Fan</small>', '', panel);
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
			.map(([n, c, m]) => `<p><i style="--sw:${c}"></i>${n}<b>${m}</b></p>`)
			.join(''),
		'',
		panel,
	);
	node('cta', 'pcta', 'Add a step', '', panel);

	/* ---------- floating things ---------- */
	const add = (html: string) => {
		over.insertAdjacentHTML('beforeend', html);
		return over.lastElementChild as HTMLElement;
	};
	const note1 = add(`<div class="note" style="--cc:${colorOf.jules}"><i>J</i>Steps are a timeline. Put them at the bottom.</div>`);
	const note2 = add(`<div class="note" style="--cc:${colorOf.jules}"><i>J</i>The 3D view needs more room.</div>`);
	const meas1 = add('<div class="meas">24</div>');
	const meas2 = add('<div class="meas">24</div>');
	const pal = add(
		`<div class="pop pop-pal"><small>Accent</small><div><u></u><i style="--sw:rgb(47,107,255)"></i><i style="--sw:rgb(13,159,110)"></i><i style="--sw:rgb(217,59,18)"></i></div></div>`,
	);
	const typePop = add('<div class="pop pop-type"><small>Title</small><b>Hanken Grotesk 700</b></div>');
	const tip = add('<div class="tip">Explode<kbd>E</kbd></div>');
	const toast = add(`<div class="toast"><i>${icon('M5 12.5l4.5 4.5L19 7.5')}</i>v1.0 shipped</div>`);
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
	const st = { b: 0, a: 0, typed: 0, gap: 24 };
	const tl = gsap.timeline({ paused: true, onUpdate: apply });
	const way: Record<string, Way[]> = Object.fromEntries(cast.map((c) => [c.id, []]));
	const at = (c: string, t: number, x: number, y: number, ease?: string) => way[c].push({ t, x, y, ease });

	Object.values(nodes).forEach((n) => gsap.set(n, { '--o': 0, '--k': 0, '--c': 0, '--s': 0, '--g': 0 }));
	gsap.set(art, { '--ak': 0, '--ao': 0, '--rk': 1, '--dark': 0, '--cols': 0, '--accent': 'rgb(120,126,140)' });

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

	/* ---------- the script ---------- */

	// 0.0  A blank canvas, and Jules.
	at('jules', 0.05, 520, 420);
	click('jules', 0.5, 300, 250);
	tl.to(art, { '--ao': 1, duration: 0.4 }, 0.2);

	// 0.7  Sketch. Four boxes, drawn fast and a bit crooked.
	draw('jules', 'stage', L1.stage, 0.7, 0.6, 0.6);
	draw('layout', 'panel', L1.panel, 0.95, 0.55, -0.8);
	draw('jules', 'steps', L1.steps, 1.5, 0.45, 0.4);
	draw('layout', 'title', L1.title, 1.7, 0.35, -1.2);
	tl.to(art, { '--cols': 1, duration: 0.3 }, 2.2);

	// 2.4  Jules disagrees with his own sketch, and it all gets moved.
	show(note1, 2.25, 3.3, 420, 150);
	at('jules', 2.3, 410, 146);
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

	// 4.6  Tokens. Surfaces, corners, colour, type, spacing.
	show(pal, 4.65, 6.1, 520, 300);
	at('tokens', 4.6, 510, 290);
	tl.to(art, { '--ak': 1, duration: 0.5 }, 4.7);
	const sweep = ['logo', 'title', 'rail', 'tabs', 'stage', 'steps', 'caption', 'share', 'panel'];
	sweep.forEach((id, i) => tokens(id, 4.75 + i * 0.07));
	['tool0', 'tool1', 'tool2', 'tool3', 'tool4', 'tool5'].forEach((id, i) => tokens(id, 4.95 + i * 0.05));
	['tile0', 'tile1', 'tile2', 'tile3', 'tile4', 'tile5', 'tileAdd'].forEach((id, i) => tokens(id, 5.05 + i * 0.05));
	['phead', 'row0', 'row1', 'row2', 'row3', 'row4', 'swatch', 'list', 'cta'].forEach((id, i) => tokens(id, 5.1 + i * 0.06));
	visit('tokens', 'stage', 4.95, 0.3, [0.3, 0.3]);
	visit('tokens', 'panel', 5.3, 0.3, [0.5, 0.2]);
	// corners overshoot, then settle
	tl.to(art, { '--rk': 2.3, duration: 0.3, ease: 'power2.out' }, 5.05).to(art, { '--rk': 1, duration: 0.4, ease: 'back.out(2.5)' }, 5.4);
	// three accents tried; the third one stays
	const ring = pal.querySelector<HTMLElement>('u')!;
	[
		['rgb(47,107,255)', 5.15, 0],
		['rgb(13,159,110)', 5.5, 1],
		['rgb(217,59,18)', 5.85, 2],
	].forEach(([col, t, i]) => {
		tl.to(art, { '--accent': col as string, duration: 0.18 }, t as number);
		tl.to(ring, { x: (i as number) * 42, duration: 0.16, ease: 'power2.out' }, t as number);
		at('tokens', t as number, 520 + 29 + (i as number) * 42, 300 + 60);
	});
	visit('tokens', 'logo', 6.0, 0.25);
	// type
	content('title', 5.35);
	show(typePop, 5.45, 6.2, 100, 96);
	visit('type', 'title', 5.5, 0.6);
	tl.to(nodes.title, { '--tw': 700, '--tl': '-0.025em', duration: 0.3 }, 5.7);
	// spacing: 24 becomes 16
	gsap.set(meas1, { x: 108, y: 470 });
	gsap.set(meas2, { x: 1144, y: 470 });
	tl.to([meas1, meas2], { opacity: 1, duration: 0.15 }, 5.75).to([meas1, meas2], { opacity: 0, duration: 0.2 }, 6.5);
	tl.to(st, { gap: 16, duration: 0.4, ease: 'power2.inOut' }, 5.95);
	tl.to(meas1, { x: 104, '--mw': '16px', duration: 0.4, ease: 'power2.inOut' }, 5.95);
	tl.to(meas2, { x: 1148, '--mw': '16px', duration: 0.4, ease: 'power2.inOut' }, 5.95);
	at('spacing', 5.75, 108, 500);
	at('spacing', 6.35, 1148, 500);
	(['rail', 'stage', 'steps', 'panel', 'caption'] as const).forEach((id) => follow(id, L2b[id], 5.95, 0.4));
	sel('stage', 'spacing', 5.9, 6.45);
	tl.set(nodes.stage, { '--g': 1 }, 5.9).set(nodes.stage, { '--g': 0 }, 6.45);
	// dark mode, checked and switched back
	click('theme', 6.4, 1500, 54);
	tl.to(art, { '--dark': 1, duration: 0.25 }, 6.42).to(art, { '--dark': 0, duration: 0.3 }, 7.0);
	at('theme', 6.75, 700, 500);
	click('theme', 6.98, 1500, 54);

	// 6.7  Components. Icons, thumbnails, controls, words.
	['logo', 'tabs', 'share'].forEach((id, i) => content(id, 6.75 + i * 0.1));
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
	}

	// 8.4  One more layout change: the panel gives width back to the 3D view.
	show(note2, 8.35, 9.3, 760, 380);
	at('jules', 8.42, 752, 376);
	move('layout', 'panel', L3.panel, 8.75, 0.55, [0, 0.45]);
	(['stage', 'steps', 'caption'] as const).forEach((id) => follow(id, L3[id], 8.75, 0.55));
	sel('stage', 'jules', 8.75, 9.4);
	const typed = 'Air is pulled in by the fan.';
	tl.to(st, { typed: typed.length, duration: 0.6, ease: 'none' }, 8.85);
	visit('copy', 'caption', 8.85, 0.65, [0.72, 0.5]);

	// 9.2  The engine. Real 3D: parts arrive as blueprint lines, then turn solid.
	tl.to(st, { b: 1, duration: 2.55, ease: 'none' }, 9.25);
	// a seeded wander inside the 3D view for the 3D crowd
	const prng = (seed: number) => () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
		return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
	};
	const rnd = prng(7);
	(['model', 'rig', 'light', 'motion'] as const).forEach((c, k) => {
		for (let t = 9.2 + k * 0.12; t < 11.75; t += 0.38 + rnd() * 0.25) {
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
	view.querySelectorAll<HTMLElement>('.eng-tag').forEach((tag, i) => tl.to(tag, { '--tg': 1, duration: 0.3, ease: 'back.out(2)' }, 11.45 + i * 0.1));

	// 11.6  It runs. Everyone lets go.
	tl.to(st, { a: 1, duration: 1.3, ease: 'power2.in' }, 11.55);
	const SHIP = 12.05;
	click('jules', SHIP - 0.05, 1500, 54);
	tl.to(nodes.share, { scale: 0.92, duration: 0.08 }, SHIP - 0.05).to(nodes.share, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, SHIP + 0.05);
	gsap.set(toast, { y: 26 });
	tl.to(toast, { opacity: 1, y: 0, duration: 0.3, ease: 'back.out(2)' }, SHIP + 0.1).to(toast, { opacity: 0, y: -12, duration: 0.25 }, 12.95);
	gsap.set(shine, { '--sx': '-120%' });
	tl.to(shine, { opacity: 1, duration: 0.1 }, SHIP + 0.1)
		.to(shine, { '--sx': '420%', duration: 0.85, ease: 'power2.inOut' }, SHIP + 0.1)
		.to(shine, { opacity: 0, duration: 0.15 }, SHIP + 0.9);
	const END = 13.2;
	tl.set({}, {}, END);

	/* ---------- cursors: turn the visits into paths, and fill the gaps with wandering ---------- */
	const wander = prng(21);
	// Agents with nothing scripted still look busy: they inspect things that already exist.
	cast.forEach((c) => {
		if (!c.ambient) return;
		const [t0, t1, n] = c.ambient;
		const ids = Object.keys(nodes).filter((id) => id !== 'avatars');
		for (let i = 0; i < n; i++) {
			const t = t0 + ((i + wander() * 0.8) / n) * (t1 - t0);
			const pool = ids.filter((id) => born[id] !== undefined && born[id] < t - 0.2);
			if (!pool.length) continue;
			const id = pool[Math.floor(wander() * pool.length)];
			const r = L3[id] ?? L2b[id] ?? L2[id] ?? rectOf(id);
			at(c.id, t, r[0] + r[2] * (0.2 + wander() * 0.6), r[1] + r[3] * (0.2 + wander() * 0.6));
			sel(id, c.id, t, t + 0.22 + wander() * 0.2);
		}
	});
	const edge = (): [number, number] => {
		const side = Math.floor(wander() * 4);
		const along = wander();
		return side === 0 ? [-80, along * H] : side === 1 ? [W + 60, along * H] : side === 2 ? [along * W, -70] : [along * W, H + 50];
	};
	const joins: number[] = [];
	cast.forEach((c) => {
		const el = curs[c.id];
		const pts = way[c.id].sort((a, b) => a.t - b.t);
		if (!pts.length) return;
		const path: Way[] = [];
		const [ex, ey] = c.id === 'jules' ? [-60, 300] : edge();
		const tIn = Math.max(0, pts[0].t - 0.5);
		path.push({ t: tIn, x: ex, y: ey });
		pts.forEach((p) => {
			const prev = path[path.length - 1];
			const gap = p.t - prev.t;
			if (gap > 0.7 && prev.t > tIn) {
				const n = Math.floor(gap / 0.42) - 1;
				for (let j = 1; j <= n; j++) {
					const f = j / (n + 1);
					path.push({
						t: prev.t + gap * f,
						x: Math.min(W - 30, Math.max(20, prev.x + (p.x - prev.x) * f + (wander() - 0.5) * 460)),
						y: Math.min(H - 40, Math.max(20, prev.y + (p.y - prev.y) * f + (wander() - 0.5) * 340)),
					});
				}
			}
			path.push(p);
		});
		// leave when the work ships (or shortly after the last visit, for those who finish early)
		const lastT = path[path.length - 1].t;
		const tOut = c.id === 'jules' ? SHIP + 0.5 : Math.min(SHIP + 0.1 + wander() * 0.45, Math.max(lastT + 0.9, SHIP - 3));
		for (let t = lastT + 0.45; t < tOut - 0.2; t += 0.45) {
			const prev = path[path.length - 1];
			path.push({
				t,
				x: Math.min(W - 30, Math.max(20, prev.x + (wander() - 0.5) * 420)),
				y: Math.min(H - 40, Math.max(20, prev.y + (wander() - 0.5) * 320)),
			});
		}
		const [ox, oy] = edge();
		path.push({ t: Math.max(tOut, lastT + 0.3), x: ox, y: oy, ease: 'power2.in' });

		gsap.set(el, { x: path[0].x, y: path[0].y });
		tl.to(el, { opacity: 1, duration: 0.12 }, tIn);
		for (let i = 1; i < path.length; i++) {
			const d = path[i].t - path[i - 1].t;
			if (d < 0.02) tl.set(el, { x: path[i].x, y: path[i].y }, path[i].t);
			else tl.to(el, { x: path[i].x, y: path[i].y, duration: d, ease: path[i].ease ?? 'power2.inOut' }, path[i - 1].t);
		}
		tl.to(el, { opacity: 0, duration: 0.15 }, path[path.length - 1].t - 0.1);
		joins.push(tIn);
	});
	joins.sort((a, b) => a - b);
	avatars.querySelectorAll<HTMLElement>('i').forEach((a, i) => {
		tl.to(a, { '--av': 1, duration: 0.3, ease: 'back.out(3)' }, Math.max(4.9, joins[i] ?? 5));
	});
	tl.to(avatars.querySelector('b'), { '--avn': 1, duration: 0.2 }, 5.2);

	/* ---------- what changes every frame ---------- */
	const phases: [number, string][] = [
		[0.7, 'Blank canvas'],
		[2.25, 'Sketch'],
		[4.6, 'Layout'],
		[6.7, 'Tokens'],
		[7.9, 'Components'],
		[9.2, 'States'],
		[11.55, '3D'],
		[SHIP, 'First run'],
		[99, 'Shipped'],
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
	const typedEl = view.querySelector<HTMLElement>('[data-typed]')!;
	const badge = nodes.title.querySelector<HTMLElement>('em')!;
	const canvas = view.querySelector<HTMLCanvasElement>('canvas')!;
	const countEl = avatars.querySelector<HTMLElement>('b')!;
	const labelled = Object.entries(nodes).filter(([, n]) => !n.classList.contains('sub'));
	let engine: Engine | undefined;
	let dragging = false;
	let visible = false;

	function apply() {
		const t = tl.time();
		ver.textContent = `v${versions.find(([end]) => t < end)![1].toFixed(1)}`;
		phase.textContent = phases.find(([end]) => t < end)![1];
		if (!dragging) range.value = String(tl.progress());
		typedEl.textContent = typed.slice(0, Math.round(st.typed));
		badge.textContent = t >= SHIP ? 'v1.0' : 'Draft';
		const g = String(Math.round(st.gap));
		if (meas1.textContent !== g) meas1.textContent = meas2.textContent = g;
		const n = joins.filter((j) => j <= t).length;
		countEl.textContent = n > 6 ? `+${n - 6}` : '';
		labelled.forEach(([, el]) => {
			if (el.style.getPropertyValue('--s') !== '1') return;
			el.querySelector('.sel b')!.textContent = `${Math.round(Number(gsap.getProperty(el, 'width')))} × ${Math.round(Number(gsap.getProperty(el, 'height')))}`;
		});
		if (engine) {
			engine.setBuild(st.b);
			engine.setAlive(calm ? 0 : st.a);
			engine.setRunning(visible && !calm && st.b > 0);
		} else art.style.setProperty('--poster', String(st.b));
		canvas.style.pointerEvents = t >= SHIP ? 'auto' : 'none';
	}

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
			engine.resize(STAGE_W, STAGE_H, scale);
			engine.onFrame((labels) => {
				labels.forEach((l) => {
					const tag = tags.find((el) => el.dataset.tag === l.id);
					if (tag) tag.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`;
				});
			});
			art.style.setProperty('--poster', '0');
			apply();
			// one frame, so the labels are placed even when nothing is moving
			if (calm) {
				engine.setRunning(true);
				requestAnimationFrame(() => engine!.setRunning(false));
			}
		})
		.catch(() => {
			// No WebGL: the still render of the engine stands in.
			canvas.remove();
		});

	range.addEventListener('pointerdown', () => (dragging = true));
	window.addEventListener('pointerup', () => (dragging = false));
	range.addEventListener('input', () => {
		tl.pause().progress(Number(range.value));
	});
	replay.addEventListener('click', () => tl.restart());

	build.setAttribute('data-ready', '');
	if (calm) {
		tl.progress(1);
	} else {
		tl.progress(0);
		let started = false;
		new IntersectionObserver(
			([entry]) => {
				visible = entry.isIntersecting;
				if (visible && !started) {
					started = true;
					tl.play(0);
				}
				apply();
			},
			{ threshold: 0.2 },
		).observe(view);
	}
}
