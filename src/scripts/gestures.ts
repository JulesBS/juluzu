import type { AnimationItem, LottiePlayer } from 'lottie-web';

// The Vision Pro gestures: the app's own tutorial animations, played while they are on screen.
// The player is loaded only when one of them comes near.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
