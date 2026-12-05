// The real tokens: switching mode recolours the specimen and rewrites the values.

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
