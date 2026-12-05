import gsap from 'gsap';

// The presentation player. The page is a normal page: each step is a section and the
// browser scrolls it natively. Nothing here moves the page unless a button is pressed.
// This script only watches where each step is on screen, to mark the current step and
// to drive the few scroll-linked pictures (the engine coming apart, the layers lifting).

const root = document.documentElement;
const app = document.querySelector<HTMLElement>('[data-app]')!;
const inspector = document.querySelector<HTMLElement>('[data-inspector]')!;
const tokensToggle = document.querySelector<HTMLButtonElement>('[data-tokens-toggle]')!;
const prev = document.querySelector<HTMLButtonElement>('[data-prev]')!;
const next = document.querySelector<HTMLButtonElement>('[data-next]')!;
const nextLabel = document.querySelector<HTMLElement>('[data-next-label]')!;
const count = document.querySelector<HTMLElement>('[data-count]')!;
const sections = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const gotos = [...document.querySelectorAll<HTMLButtonElement>('[data-goto]')];
const names: string[] = JSON.parse(document.getElementById('step-names')!.textContent!);
const engineVisual = document.querySelector<HTMLElement>('.visual-engine');
const engine = document.querySelector<HTMLElement>('[data-engine]');
const protos = [...document.querySelectorAll<HTMLElement>('[data-proto]')];
const systemVisual = document.querySelector<HTMLElement>('.visual-system')!;

const N = sections.length;
const SYSTEM_STEP = sections.findIndex((el) => el.id === 'system');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const wide = window.matchMedia('(min-width: 861px)');
let step = 0;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/* ---------- where things are on screen ---------- */

// On the Web surface and on phones the window scrolls. On the wide iPhone, Vision Pro and
// Desktop surfaces the app is a frame, and the content scrolls inside it.
function viewport() {
	if (getComputedStyle(app).overflowY === 'auto') {
		const r = app.getBoundingClientRect();
		return { top: r.top, height: r.height };
	}
	return { top: 0, height: window.innerHeight };
}

function update() {
	queued = false;
	const vp = viewport();
	const line = vp.top + vp.height * 0.4;

	let current = 0;
	sections.forEach((el, i) => {
		if (el.getBoundingClientRect().top <= line) current = i;
	});
	// At the very end the last step may be too short to reach the line.
	const last = sections[N - 1].getBoundingClientRect();
	if (last.bottom <= vp.top + vp.height + 2) current = N - 1;
	if (current !== step) setStep(current);

	if (reduceMotion.matches) {
		engineVisual?.style.setProperty('--e', '0');
		systemVisual.style.setProperty('--x', '1');
		return;
	}
	// If the page has the engine, it comes apart as the first step scrolls away.
	const hero = sections[0].getBoundingClientRect();
	const gone = (vp.top - hero.top) / Math.max(1, hero.height);
	engineVisual?.style.setProperty('--e', smooth(0.02, 0.34, gone).toFixed(4));

	// The site's own layers lift apart as they come into view.
	const sys = systemVisual.getBoundingClientRect();
	const seen = (vp.top + vp.height - sys.top) / (vp.height + sys.height);
	systemVisual.style.setProperty('--x', smooth(0.18, 0.5, seen).toFixed(4));
}

let queued = false;
function requestUpdate() {
	if (queued) return;
	queued = true;
	requestAnimationFrame(update);
}
window.addEventListener('scroll', requestUpdate, { passive: true });
app.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);

function setStep(i: number) {
	step = i;
	gotos.forEach((b) => {
		if (!b.closest('.steps')) return;
		if (Number(b.dataset.goto) === i) b.setAttribute('aria-current', 'step');
		else b.removeAttribute('aria-current');
	});
	count.textContent = String(i + 1);
	prev.disabled = i === 0;
	nextLabel.textContent = i === N - 1 ? 'Back to the start' : `Next: ${names[i + 1]}`;

	// The token panel opens by itself on the step that talks about tokens, and closes after,
	// unless the visitor opened or closed it by hand.
	// On a phone it would cover the text, so there it only opens by hand.
	if (!inspectorPinned && wide.matches) showInspector(i === SYSTEM_STEP);
}

/* ---------- buttons and keys: the only things that move the page ---------- */

function goTo(i: number) {
	const target = clamp(i, 0, N - 1);
	sections[target].scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'instant' : 'smooth' });
}

prev.addEventListener('click', () => goTo(step - 1));
next.addEventListener('click', () => goTo(step === N - 1 ? 0 : step + 1));
gotos.forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.goto))));

window.addEventListener('keydown', (e) => {
	if (e.metaKey || e.ctrlKey || e.altKey) return;
	const t = e.target as HTMLElement;
	if (t.closest('input, textarea, select')) return;
	if (e.key === 'ArrowRight') {
		e.preventDefault();
		goTo(step + 1);
	} else if (e.key === 'ArrowLeft') {
		e.preventDefault();
		goTo(step - 1);
	}
});

/* ---------- the pictures: size unit and pointer tilt ---------- */

if (engine && engineVisual) {
	new ResizeObserver(([entry]) => {
		engineVisual.style.setProperty('--u', `${(entry.contentRect.width / 100).toFixed(3)}px`);
	}).observe(engine);
}

// A live prototype is laid out at its own desktop size, then scaled to fit its frame.
if (protos.length) {
	const fit = new ResizeObserver((entries) => {
		for (const entry of entries) {
			const el = entry.target as HTMLElement;
			const base = Number(getComputedStyle(el).getPropertyValue('--pw'));
			el.style.setProperty('--ps', (entry.contentRect.width / base).toFixed(4));
		}
	});
	protos.forEach((el) => fit.observe(el.querySelector('.proto-view')!));
}

if (!reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
	const tiltX = gsap.quickTo(root, '--px', { duration: 0.9, ease: 'power2.out' });
	const tiltY = gsap.quickTo(root, '--py', { duration: 0.9, ease: 'power2.out' });
	window.addEventListener('pointermove', (e) => {
		tiltX((e.clientX / window.innerWidth - 0.5) * 9);
		tiltY((0.5 - e.clientY / window.innerHeight) * 6);
	});
}

// Vision Pro highlight: the glow sits where the pointer is on the control.
document.addEventListener('pointermove', (e) => {
	const b = (e.target as HTMLElement).closest?.<HTMLElement>('.btn');
	if (!b) return;
	const r = b.getBoundingClientRect();
	b.style.setProperty('--hx', `${e.clientX - r.left}px`);
	b.style.setProperty('--hy', `${e.clientY - r.top}px`);
});

/* ---------- surfaces ---------- */

const surfaceNames: Record<string, string> = { web: 'Web', ios: 'iPhone', vision: 'Vision Pro', desktop: 'Desktop' };
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;

function setSurface(name: string) {
	if (root.dataset.surface === name) return;
	const keep = step;
	const apply = () => {
		root.dataset.surface = name;
		document.querySelectorAll<HTMLElement>('[data-surface-to]:not([data-surface-action])').forEach((b) => {
			b.setAttribute('aria-pressed', String(b.dataset.surfaceTo === name));
		});
		readTokens(true);
		// The scrolling element can change with the surface, so put the same step back in view.
		sections[keep].scrollIntoView({ block: 'start', behavior: 'instant' });
		requestUpdate();
	};
	const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
	if (doc.startViewTransition && !reduceMotion.matches) doc.startViewTransition(apply);
	else apply();
}

document.addEventListener('click', (e) => {
	const b = (e.target as HTMLElement).closest<HTMLElement>('[data-surface-to]');
	if (b) setSurface(b.dataset.surfaceTo!);
});

/* ---------- token panel: values are read from the live page ---------- */

let inspectorPinned = false;

function showInspector(show: boolean) {
	inspector.hidden = !show;
	root.toggleAttribute('data-tokens-open', show);
	tokensToggle.setAttribute('aria-expanded', String(show));
	if (show) readTokens(false);
}

tokensToggle.addEventListener('click', () => {
	inspectorPinned = true;
	showInspector(Boolean(inspector.hidden));
});

function toHex(color: string) {
	const m = color.match(/[\d.]+/g);
	if (!m) return color;
	const [r, g, b, a = '1'] = m;
	const hex = [r, g, b].map((v) => Math.round(Number(v)).toString(16).padStart(2, '0')).join('');
	const alpha = Number(a) < 1 ? ` ${Math.round(Number(a) * 100)}%` : '';
	return `#${hex.toUpperCase()}${alpha}`;
}

function resolveColor(value: string) {
	const probe = document.createElement('i');
	probe.style.color = value;
	probe.style.display = 'none';
	document.body.append(probe);
	const out = getComputedStyle(probe).color;
	probe.remove();
	return out;
}

const px = (v: string) => {
	const n = parseFloat(v);
	return n >= 500 ? 'Full' : `${Math.round(n * 10) / 10}px`;
};

function readTokens(flash: boolean) {
	const cs = getComputedStyle(root);
	const title = getComputedStyle(sections[step].querySelector('h1, h2')!);
	const body = getComputedStyle(sections[0].querySelector('.text p')!);
	const control = getComputedStyle(next);
	const family = title.fontFamily.split(',')[0].replace(/["']/g, '').replace(' Variable', '');
	const values: Record<string, string> = {
		background: resolveColor(cs.getPropertyValue('--env-color')),
		text: resolveColor(cs.getPropertyValue('--ink')),
		accent: resolveColor(cs.getPropertyValue('--tint')),
		material: cs.getPropertyValue('--material').replace(/["']/g, '').trim(),
		titleFont: family === 'system-ui' ? 'System' : family,
		titleSize: `${px(title.fontSize)}, ${title.fontWeight}`,
		bodySize: px(body.fontSize),
		panelRadius: px(getComputedStyle(inspector).borderTopLeftRadius || '0'),
		controlRadius: px(control.borderTopLeftRadius),
		controlHeight: px(control.minHeight),
	};
	// The panel's own radius is squared off when it is docked on Desktop, so read the token itself.
	const probe = document.createElement('i');
	probe.style.cssText = 'display:none;border-radius:var(--panel-radius)';
	document.body.append(probe);
	values.panelRadius = px(getComputedStyle(probe).borderTopLeftRadius);
	probe.remove();

	inspector.querySelector('[data-surface-name]')!.textContent = surfaceNames[root.dataset.surface!];
	themeColor.content = toHex(values.background).slice(0, 7);

	inspector.querySelectorAll<HTMLElement>('[data-token]').forEach((row) => {
		const raw = values[row.dataset.token!];
		const text = row.dataset.kind === 'color' ? toHex(raw) : raw;
		const span = row.querySelector('span')!;
		const changed = span.textContent !== text;
		span.textContent = text;
		const dot = row.querySelector<HTMLElement>('i');
		if (dot) dot.style.background = raw;
		row.removeAttribute('data-changed');
		if (flash && changed) {
			void row.offsetWidth; // restart the highlight
			row.setAttribute('data-changed', '');
		}
	});
}

/* ---------- the hero: a screen that builds itself from 0 to 1 ---------- */

const build = document.querySelector<HTMLElement>('[data-build]');
if (build) {
	const range = build.querySelector<HTMLInputElement>('[data-build-range]')!;
	const ver = build.querySelector<HTMLElement>('[data-build-ver]')!;
	const phase = build.querySelector<HTMLElement>('[data-build-phase]')!;
	const replay = build.querySelector<HTMLButtonElement>('[data-build-replay]')!;
	const phases: [number, string][] = [
		[0.03, 'Blank canvas'],
		[0.27, 'Sketch'],
		[0.47, 'Tokens'],
		[0.7, 'Components'],
		[0.98, 'First build'],
		[2, 'Shipped'],
	];
	const at = { t: 0 };
	let tween: gsap.core.Tween | undefined;

	const show = (t: number) => {
		build.style.setProperty('--t', t.toFixed(4));
		ver.textContent = `v${(Math.floor(t * 10 + 0.001) / 10).toFixed(1)}`;
		phase.textContent = phases.find(([end]) => t < end)![1];
	};
	const play = () => {
		tween?.kill();
		at.t = 0;
		show(0);
		range.value = '0';
		tween = gsap.to(at, {
			t: 1,
			duration: 7.5,
			delay: 0.6,
			ease: 'none',
			onUpdate: () => {
				show(at.t);
				range.value = String(at.t);
			},
		});
	};
	// Dragging the control takes over from the playback.
	range.addEventListener('input', () => {
		tween?.kill();
		at.t = Number(range.value);
		show(at.t);
	});
	replay.addEventListener('click', play);

	if (reduceMotion.matches) show(1);
	else play();
}

/* ---------- start ---------- */

update();
readTokens(false);
window.addEventListener('resize', () => readTokens(false));
