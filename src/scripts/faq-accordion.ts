/**
 * Smoothly animates <details class="faq-item"> open/close using a CSS
 * grid-template-rows transition (no per-frame reflow), with single-open
 * accordion behaviour. Falls back to native <details> if JS never runs.
 */
function initFaqAccordions() {
	const items = Array.from(document.querySelectorAll<HTMLDetailsElement>('.faq-item'));
	if (items.length === 0) return;

	// Signal to CSS that JS is driving the animation
	document.documentElement.classList.add('faq-js');

	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const getAnswer = (item: HTMLDetailsElement) => item.querySelector<HTMLElement>('.faq-answer');

	const openItem = (item: HTMLDetailsElement) => {
		item.dataset.animating = '1';
		item.open = true;
		if (reduceMotion) {
			item.classList.add('is-open');
			delete item.dataset.animating;
			return;
		}
		// Two frames: let the browser register the collapsed start state,
		// then flip to open so the grid-rows transition runs.
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				item.classList.add('is-open');
				const answer = getAnswer(item);
				if (!answer) {
					delete item.dataset.animating;
					return;
				}
				const done = (ev: TransitionEvent) => {
					if (ev.propertyName !== 'grid-template-rows') return;
					delete item.dataset.animating;
					answer.removeEventListener('transitionend', done);
				};
				answer.addEventListener('transitionend', done);
			});
		});
	};

	const closeItem = (item: HTMLDetailsElement) => {
		item.dataset.animating = '1';
		item.classList.remove('is-open');
		if (reduceMotion) {
			item.open = false;
			delete item.dataset.animating;
			return;
		}
		const answer = getAnswer(item);
		if (!answer) {
			item.open = false;
			delete item.dataset.animating;
			return;
		}
		const done = (ev: TransitionEvent) => {
			if (ev.propertyName !== 'grid-template-rows') return;
			item.open = false;
			delete item.dataset.animating;
			answer.removeEventListener('transitionend', done);
		};
		answer.addEventListener('transitionend', done);
	};

	items.forEach((item) => {
		const summary = item.querySelector('summary');
		if (!summary) return;

		summary.addEventListener('click', (e) => {
			e.preventDefault();
			if (item.dataset.animating) return;

			if (item.classList.contains('is-open')) {
				closeItem(item);
			} else {
				// accordion: close any other open item first
				items.forEach((other) => {
					if (other !== item && other.classList.contains('is-open') && !other.dataset.animating) {
						closeItem(other);
					}
				});
				openItem(item);
			}
		});
	});
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initFaqAccordions, { once: true });
} else {
	initFaqAccordions();
}
