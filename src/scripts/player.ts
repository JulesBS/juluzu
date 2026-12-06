import gsap from 'gsap';
import './gestures';

// The presentation player. The page is a normal page: each step is a section and the
// browser scrolls it natively. Nothing here moves the page unless a button is pressed.
// This script only watches where each step is on screen, to mark the current step and
// to drive the few scroll-linked pictures (the engine coming apart, the layers lifting).

const root = document.documentElement;
const app = document.querySelector<HTMLElement>('[data-app]')!;
const prev = document.querySelector<HTMLButtonElement>('[data-prev]')!;
const next = document.querySelector<HTMLButtonElement>('[data-next]')!;
const nextLabel = document.querySelector<HTMLElement>('[data-next-label]')!;
const nextMail = document.querySelector<HTMLElement>('[data-next-mail]');
const counts = [...document.querySelectorAll<HTMLElement>('[data-count]')];
const menu = document.querySelector<HTMLDialogElement>('[data-menu]')!;
const sections = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const gotos = [...document.querySelectorAll<HTMLButtonElement>('[data-goto]')];
const names: string[] = JSON.parse(document.getElementById('step-names')!.textContent!);
const engineVisual = document.querySelector<HTMLElement>('.visual-engine');
const engine = document.querySelector<HTMLElement>('[data-engine]');
const protos = [...document.querySelectorAll<HTMLElement>('[data-proto]')];
const systemVisual = document.querySelector<HTMLElement>('.visual-system');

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
	// On a phone the first screen is left clean: the bottom bar comes in with the first scroll.
	document.documentElement.toggleAttribute('data-top', window.scrollY < 24);

	if (reduceMotion.matches) {
		engineVisual?.style.setProperty('--e', '0');
		systemVisual?.style.setProperty('--x', '1');
		return;
	}
	// If the page has the engine, it comes apart as the first step scrolls away.
	const hero = sections[0].getBoundingClientRect();
	const gone = (vp.top - hero.top) / Math.max(1, hero.height);
	engineVisual?.style.setProperty('--e', smooth(0.02, 0.34, gone).toFixed(4));

	// If the page has the site's own layers, they lift apart as they come into view.
	if (systemVisual) {
		const sys = systemVisual.getBoundingClientRect();
		const seen = (vp.top + vp.height - sys.top) / (vp.height + sys.height);
		systemVisual.style.setProperty('--x', smooth(0.18, 0.5, seen).toFixed(4));
	}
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
	// On the last step the Next button gives its place to "Email me" (CSS, from data-last).
	const last = i === N - 1;
	if (!last) nextLabel.textContent = `Next: ${names[i + 1]}`;
	const hadFocus = document.activeElement === next;
	root.toggleAttribute('data-last', last);
	if (last && hadFocus) nextMail?.focus();
}

/* ---------- buttons and keys: the only things that move the page ---------- */

// `land` also moves the keyboard's place to the step, so the next Tab goes into its content.
// Previous and Next keep the focus, so they can be pressed again.
function goTo(i: number, land = false) {
	const target = clamp(i, 0, N - 1);
	if (menu.open) menu.close();
	sections[target].scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'instant' : 'smooth' });
	if (land) sections[target].focus({ preventScroll: true });
}

prev.addEventListener('click', () => goTo(step - 1));
next.addEventListener('click', () => goTo(step + 1));
gotos.forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.goto), true)));

window.addEventListener('keydown', (e) => {
	// Shift with an arrow selects text, and in the open menu the arrows belong to the menu.
	if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || menu.open) return;
	const t = e.target as HTMLElement;
	if (t.closest('input, textarea, select, [contenteditable]')) return;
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

/* ---------- the mistakes on a narrow screen: each story folds under its title ---------- */

// The CSS only folds them once this has run (data-folds), so without the script all is shown.
const mistakes = document.querySelector<HTMLElement>('[data-mistakes]');
if (mistakes) {
	mistakes.toggleAttribute('data-folds', true);
	mistakes.addEventListener('click', (e) => {
		const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.mistake-more');
		if (!b) return;
		const open = b.closest('li')!.toggleAttribute('data-open');
		b.setAttribute('aria-expanded', String(open));
	});
}

/* ---------- the last step: copy the address ---------- */

const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
const copied = document.querySelector<HTMLElement>('[data-copy-status]');
if (copy && navigator.clipboard) {
	copy.hidden = false;
	let back = 0;
	copy.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(copy.dataset.copy!);
		} catch {
			return; // The browser refused: the address beside the button can still be selected.
		}
		copy.textContent = 'Copied';
		if (copied) copied.textContent = 'Address copied.';
		clearTimeout(back);
		back = window.setTimeout(() => {
			copy.textContent = 'Copy';
			if (copied) copied.textContent = '';
		}, 2500);
	});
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

// The tilt is written on the two things that lean, not on the page: a value changed on the root
// makes the browser work out the style of every element again, on every pointer move.
const leaning = [...document.querySelectorAll<HTMLElement>('.world, [data-build-view]')];
if (leaning.length && !reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
	const tiltX = gsap.quickTo(leaning, '--px', { duration: 0.9, ease: 'power2.out' });
	const tiltY = gsap.quickTo(leaning, '--py', { duration: 0.9, ease: 'power2.out' });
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
		// The first step goes back to the very top, so nothing above it (a status bar's room) is cut.
		if (keep === 0) {
			window.scrollTo({ top: 0, behavior: 'instant' });
			app.scrollTo({ top: 0, behavior: 'instant' });
		} else sections[keep].scrollIntoView({ block: 'start', behavior: 'instant' });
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
