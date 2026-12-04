import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

// The presentation player. One number drives everything: `s`, the step position
// (0 = first step, 1.5 = halfway between the second and third). It follows the page's
// scroll position, so scrolling stays native and nothing snaps.

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const app = document.querySelector<HTMLElement>('[data-app]')!;
const stage = document.querySelector<HTMLElement>('[data-stage]')!;
const track = document.querySelector<HTMLElement>('[data-track]')!;
const engine = document.querySelector<HTMLElement>('[data-engine]')!;
const inspector = document.querySelector<HTMLElement>('[data-inspector]')!;
const tokensToggle = document.querySelector<HTMLButtonElement>('[data-tokens-toggle]')!;
const prev = document.querySelector<HTMLButtonElement>('[data-prev]')!;
const next = document.querySelector<HTMLButtonElement>('[data-next]')!;
const nextLabel = document.querySelector<HTMLElement>('[data-next-label]')!;
const count = document.querySelector<HTMLElement>('[data-count]')!;
const captions = [...document.querySelectorAll<HTMLElement>('[data-caption]')];
const gotos = [...document.querySelectorAll<HTMLButtonElement>('[data-goto]')];
const names: string[] = JSON.parse(document.getElementById('step-names')!.textContent!);
const scenes = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => ({
	el,
	from: Number(el.dataset.from),
	to: Number(el.dataset.to),
	shown: !el.hidden,
}));

const N = captions.length;
const SYSTEM_STEP = 4;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const wide = window.matchMedia('(min-width: 861px)');
const state = { s: 0 };
let step = 0;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/* ---------- drawing ---------- */

function render() {
	const s = reduceMotion.matches ? Math.round(state.s) : state.s;

	for (const sc of scenes) {
		const d = s < sc.from ? s - sc.from : s > sc.to ? s - sc.to : 0;
		const show = Math.abs(d) < 0.62;
		if (show !== sc.shown) {
			sc.el.hidden = !show;
			sc.shown = show;
		}
		if (!show) continue;
		sc.el.style.setProperty('--d', d.toFixed(4));
		sc.el.style.setProperty('--p', smooth(0.6, 0.12, Math.abs(d)).toFixed(4));
	}

	// The engine comes apart between steps 1 and 2. The screens gather into one between 3 and 4.
	// The site's own layers lift apart while step 5 is in view.
	stage.style.setProperty('--e', smooth(0.3, 0.95, s).toFixed(4));
	stage.style.setProperty('--v', smooth(2.25, 2.95, s).toFixed(4));
	stage.style.setProperty('--x', smooth(0.7, 0.1, Math.abs(s - SYSTEM_STEP)).toFixed(4));

	const i = clamp(Math.round(state.s), 0, N - 1);
	if (i !== step) setStep(i);
}

function setStep(i: number) {
	step = i;
	app.dataset.step = String(i);
	captions.forEach((c, k) => c.toggleAttribute('data-active', k === i));
	gotos.forEach((b) => {
		if (Number(b.dataset.goto) === i) b.setAttribute('aria-current', 'step');
		else b.removeAttribute('aria-current');
	});
	count.textContent = String(i + 1);
	prev.disabled = i === 0;
	nextLabel.textContent = i === N - 1 ? 'Back to the start' : `Next: ${names[i + 1]}`;

	// The token panel opens by itself on the step that talks about tokens, and closes after,
	// unless the visitor opened or closed it by hand.
	// On a phone it would cover the caption, so there it only opens by hand.
	if (!inspectorPinned && wide.matches) showInspector(i === SYSTEM_STEP);
}

/* ---------- scrolling ---------- */

let lenis: Lenis | undefined;
if (!reduceMotion.matches) {
	// Light smoothing only. lerp 1 is native scroll; the default 0.1 feels like hijacking.
	lenis = new Lenis({ lerp: 0.35 });
	lenis.on('scroll', ScrollTrigger.update);
	gsap.ticker.add((time) => lenis!.raf(time * 1000));
	gsap.ticker.lagSmoothing(0);
}


function goTo(i: number) {
	const target = clamp(i, 0, N - 1);
	const max = document.documentElement.scrollHeight - window.innerHeight;
	const top = (max * target) / (N - 1);
	if (lenis) lenis.scrollTo(top, { duration: 0.9 });
	else window.scrollTo({ top, behavior: 'auto' });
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

/* ---------- the stage: size unit and pointer tilt ---------- */

new ResizeObserver(([entry]) => {
	stage.style.setProperty('--u', `${(entry.contentRect.width / 100).toFixed(3)}px`);
}).observe(engine);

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
	const b = (e.target as HTMLElement).closest?.<HTMLElement>('button.btn');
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
	const apply = () => {
		root.dataset.surface = name;
		document.querySelectorAll<HTMLElement>('[data-surface-to]:not([data-surface-action])').forEach((b) => {
			b.setAttribute('aria-pressed', String(b.dataset.surfaceTo === name));
		});
		readTokens(true);
		ScrollTrigger.refresh();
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
	const title = getComputedStyle(captions[step].querySelector('h1, h2')!);
	const body = getComputedStyle(captions[0].querySelector('p')!);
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

/* ---------- start ---------- */

// Last, once everything above exists: tie the step position to the scroll position.
gsap.to(state, {
	s: N - 1,
	ease: 'none',
	onUpdate: render,
	scrollTrigger: {
		trigger: track,
		start: 'top top',
		end: 'bottom bottom',
		scrub: reduceMotion.matches ? true : 0.5,
	},
});

render();
readTokens(false);
window.addEventListener('resize', () => readTokens(false));
