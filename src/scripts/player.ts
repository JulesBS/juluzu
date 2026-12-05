import gsap from 'gsap';
import type { AnimationItem, LottiePlayer } from 'lottie-web';

// The presentation player. The page is a normal page: each step is a section and the
// browser scrolls it natively. Nothing here moves the page unless a button is pressed.
// This script only watches where each step is on screen, to mark the current step and
// to drive the few scroll-linked pictures (the engine coming apart, the layers lifting).

const root = document.documentElement;
const app = document.querySelector<HTMLElement>('[data-app]')!;
const prev = document.querySelector<HTMLButtonElement>('[data-prev]')!;
const next = document.querySelector<HTMLButtonElement>('[data-next]')!;
const nextLabel = document.querySelector<HTMLElement>('[data-next-label]')!;
const counts = [...document.querySelectorAll<HTMLElement>('[data-count]')];
const menu = document.querySelector<HTMLDialogElement>('[data-menu]')!;
const sections = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const gotos = [...document.querySelectorAll<HTMLButtonElement>('[data-goto]')];
const names: string[] = JSON.parse(document.getElementById('step-names')!.textContent!);
const engineVisual = document.querySelector<HTMLElement>('.visual-engine');
const engine = document.querySelector<HTMLElement>('[data-engine]');
const protos = [...document.querySelectorAll<HTMLElement>('[data-proto]')];
const systemVisual = document.querySelector<HTMLElement>('.visual-system')!;

const N = sections.length;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
		if (!b.closest('.steps, .menu')) return;
		if (Number(b.dataset.goto) === i) b.setAttribute('aria-current', 'step');
		else b.removeAttribute('aria-current');
	});
	counts.forEach((c) => (c.textContent = String(i + 1)));
	prev.disabled = i === 0;
	nextLabel.textContent = i === N - 1 ? 'Back to the start' : `Next: ${names[i + 1]}`;
}

/* ---------- buttons and keys: the only things that move the page ---------- */

function goTo(i: number) {
	const target = clamp(i, 0, N - 1);
	if (menu.open) menu.close();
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

/* ---------- the menu on a phone: a sheet with every step, the surfaces and the contact links ---------- */

document.querySelector('[data-menu-open]')!.addEventListener('click', () => menu.showModal());
menu.addEventListener('click', (e) => {
	const t = e.target as HTMLElement;
	// A tap on the dimmed page behind the menu lands on the dialog itself.
	if (t === menu || t.closest('[data-menu-close], a')) menu.close();
});

/* ---------- the real tokens: switching mode recolours the specimen and rewrites the values ---------- */

const tokenPanel = document.querySelector<HTMLElement>('[data-tokens]');
if (tokenPanel) {
	type Token = { name: string; values: { hex: string; from: string }[] };
	const tokens: Token[] = JSON.parse(document.getElementById('token-modes')!.textContent!);
	const buttons = [...tokenPanel.querySelectorAll<HTMLButtonElement>('[data-mode-to]')];
	const setMode = (mode: number) => {
		buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.modeTo) === mode)));
		for (const t of tokens) {
			const v = t.values[mode];
			tokenPanel.style.setProperty(`--tk-${t.name.replace('color-', '')}`, v.hex);
			const row = tokenPanel.querySelector(`[data-token="${t.name}"]`);
			if (!row) continue;
			row.querySelector('[data-hex]')!.textContent = v.hex;
			row.querySelector('[data-from]')!.textContent = v.from;
		}
	};
	buttons.forEach((b) => b.addEventListener('click', () => setMode(Number(b.dataset.modeTo))));
}

/* ---------- the Vision Pro gestures: the app's own animations, played while on screen ---------- */

const gestures = [...document.querySelectorAll<HTMLElement>('[data-gesture]')];
if (gestures.length) {
	let player: Promise<LottiePlayer> | undefined;
	const anims = new Map<Element, AnimationItem>();
	const onScreen = new Set<Element>();
	const sync = (el: Element) => {
		const a = anims.get(el);
		if (!a) return;
		// With reduced motion each gesture rests on a frame from the middle of its movement.
		if (reduceMotion.matches) a.goToAndStop(45, true);
		else if (onScreen.has(el)) a.play();
		else a.pause();
	};
	const watch = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const el = entry.target as HTMLElement;
				if (entry.isIntersecting) onScreen.add(el);
				else onScreen.delete(el);
				if (entry.isIntersecting && !anims.has(el) && !el.dataset.loading) {
					el.dataset.loading = '';
					player ??= import('lottie-web/build/player/lottie_light').then((m) => m.default);
					player.then((lottie) => {
						const a = lottie.loadAnimation({
							container: el,
							renderer: 'svg',
							loop: true,
							autoplay: false,
							path: el.dataset.gesture!,
						});
						anims.set(el, a);
						a.addEventListener('DOMLoaded', () => sync(el));
					});
				}
				sync(el);
			}
		},
		{ rootMargin: '150px' },
	);
	gestures.forEach((el) => watch.observe(el));
}

/* ---------- the pictures: size unit and pointer tilt ---------- */

if (engine && engineVisual) {
	new ResizeObserver(([entry]) => {
		engineVisual.style.setProperty('--u', `${(entry.contentRect.width / 100).toFixed(3)}px`);
	}).observe(engine);
}

// A live prototype is laid out at its own desktop size, then scaled to fit its frame.
// It is heavy (a 3D scene each), so a phone keeps the still poster; a wide screen loads the
// live one over it when it comes near the screen.
if (protos.length) {
	if (window.matchMedia('(min-width: 861px) and (pointer: fine)').matches) {
		const load = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					const frame = entry.target.querySelector<HTMLIFrameElement>('iframe[data-src]');
					if (frame) frame.src = frame.dataset.src!;
					load.unobserve(entry.target);
				}
			},
			{ rootMargin: '400px' },
		);
		protos.forEach((el) => load.observe(el));
	}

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

const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;

function setSurface(name: string) {
	if (menu.open) menu.close();
	if (root.dataset.surface === name) return;
	const keep = step;
	const apply = () => {
		root.dataset.surface = name;
		document.querySelectorAll<HTMLElement>('[data-surface-to]:not([data-surface-action])').forEach((b) => {
			b.setAttribute('aria-pressed', String(b.dataset.surfaceTo === name));
		});
		setThemeColor();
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

/* ---------- the browser's own chrome takes the surface's background colour ---------- */

function setThemeColor() {
	const probe = document.createElement('i');
	probe.style.cssText = 'display:none;color:var(--env-color)';
	document.body.append(probe);
	const m = getComputedStyle(probe).color.match(/[\d.]+/g);
	probe.remove();
	if (!m) return;
	themeColor.content = `#${m
		.slice(0, 3)
		.map((v) => Math.round(Number(v)).toString(16).padStart(2, '0'))
		.join('')}`;
}

/* ---------- start ---------- */

update();
setThemeColor();
