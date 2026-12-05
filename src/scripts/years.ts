// Nine years of one product, as a scrubber. Without this script the stops are a plain list,
// one after the other. With it they share one stage and a slider picks which one shows.

const root = document.querySelector<HTMLElement>('[data-years]');
if (root) {
	const stops = [...root.querySelectorAll<HTMLElement>('[data-stop]')];
	const bar = root.querySelector<HTMLElement>('[data-years-bar]')!;
	const range = root.querySelector<HTMLInputElement>('[data-years-range]')!;
	const prev = root.querySelector<HTMLButtonElement>('[data-years-prev]')!;
	const next = root.querySelector<HTMLButtonElement>('[data-years-next]')!;
	const ticks = [...root.querySelectorAll<HTMLElement>('[data-tick]')];

	const show = (i: number) => {
		const at = Math.min(stops.length - 1, Math.max(0, i));
		stops.forEach((s, k) => {
			s.toggleAttribute('data-on', k === at);
			// A hidden stop must not be read out or tabbed into.
			s.inert = k !== at;
		});
		ticks.forEach((t, k) => t.toggleAttribute('data-on', k === at));
		range.value = String(at);
		range.setAttribute('aria-valuetext', `${stops[at].querySelector('.years-year')!.textContent}: ${stops[at].querySelector('h2')!.textContent}`);
		prev.disabled = at === 0;
		next.disabled = at === stops.length - 1;
		// The slider's filled part, for the track's colour.
		root.style.setProperty('--at', String(at / (stops.length - 1)));
	};

	range.addEventListener('input', () => show(Number(range.value)));
	prev.addEventListener('click', () => show(Number(range.value) - 1));
	next.addEventListener('click', () => show(Number(range.value) + 1));

	// Every picture is needed as soon as someone drags, so fetch them all once the page is idle.
	const warm = () => stops.forEach((s) => s.querySelector('img')?.setAttribute('loading', 'eager'));
	if ('requestIdleCallback' in window) requestIdleCallback(warm);
	else setTimeout(warm, 600);

	root.setAttribute('data-live', '');
	bar.hidden = false;
	// Start at the beginning: the story runs forward from 2017.
	show(0);
}
