/**
 * Animates [data-count-to] elements from 0 to their target when scrolled into view.
 * Optional data-count-suffix / data-count-prefix for values like "40+" or "2025-26".
 */
export function initStatCounters(reducedMotion: boolean) {
	const els = document.querySelectorAll<HTMLElement>('[data-count-to]');
	if (els.length === 0) return;

	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				const el = entry.target as HTMLElement;
				if (el.dataset.countDone) return;
				el.dataset.countDone = 'true';
				observer.unobserve(el);

				const to = Number(el.dataset.countTo);
				if (Number.isNaN(to)) return;

				const suffix = el.dataset.countSuffix ?? '';
				const prefix = el.dataset.countPrefix ?? '';
				const finalText = `${prefix}${to}${suffix}`;

				if (reducedMotion) {
					el.textContent = finalText;
					return;
				}

				const duration = Number(el.dataset.countDuration) || 1600;
				const start = performance.now();

				const tick = (now: number) => {
					const t = Math.min((now - start) / duration, 1);
					const eased = 1 - Math.pow(1 - t, 3);
					const val = Math.round(to * eased);
					el.textContent = `${prefix}${val}${suffix}`;
					if (t < 1) requestAnimationFrame(tick);
					else el.textContent = finalText;
				};

				el.textContent = `${prefix}0${suffix}`;
				requestAnimationFrame(tick);
			});
		},
		{ threshold: 0.35 }
	);

	els.forEach((el) => observer.observe(el));
}
