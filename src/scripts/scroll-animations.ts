/**
 * Scroll animations — adds `.in-view` when elements enter the viewport.
 * Hero text uses pure CSS (`.hero-animate-*` in global.css).
 */

let checkInView: (() => void) | null = null;
let parallaxEls: HTMLElement[] = [];
let scaleEls: HTMLElement[] = [];
let parallaxEnabled = false;
let lenisRef: { scroll: number } | null = null;
let scrollObserver: IntersectionObserver | null = null;
let revealElement: ((el: HTMLElement) => void) | null = null;
const observedElements = new WeakSet<HTMLElement>();
const scaleBaseHeights = new WeakMap<HTMLElement, number>();
const scrollProgressCallbacks = new Set<() => void>();

/** Register a callback to run every animation frame (Lenis RAF loop). */
export function registerScrollProgressCallback(cb: () => void) {
	scrollProgressCallbacks.add(cb);
	return () => scrollProgressCallbacks.delete(cb);
}

function isMobileViewport() {
	return window.matchMedia('(max-width: 639px)').matches;
}

function getScrollScaleConfig(el: HTMLElement) {
	const mobile = isMobileViewport();
	return {
		start: parseFloat(
			mobile
				? el.dataset.scrollScaleMobile || el.dataset.scrollScale || '0.92'
				: el.dataset.scrollScale || '0.88',
		),
		dist: parseFloat(
			mobile
				? el.dataset.scrollScaleDistMobile || el.dataset.scrollScaleDist || '280'
				: el.dataset.scrollScaleDist || '480',
		),
	};
}

function measureScaleBase(el: HTMLElement) {
	const prev = el.style.transform;
	el.style.transform = 'none';
	scaleBaseHeights.set(el, el.getBoundingClientRect().height);
	el.style.transform = prev;
}

function remeasureScaleBases() {
	for (const el of scaleEls) {
		measureScaleBase(el);
	}
}

function initScrollScaleSetup() {
	scaleEls = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-scale]'));
	for (const el of scaleEls) {
		measureScaleBase(el);
		const img = el.querySelector('img');
		if (img && !img.complete) {
			img.addEventListener(
				'load',
				() => {
					measureScaleBase(el);
					updateScrollScale();
				},
				{ once: true },
			);
		}
	}
	updateScrollScale();
	// Re-measure after hero entrance animation settles (mobile layout can shift).
	window.setTimeout(() => {
		remeasureScaleBases();
		updateScrollScale();
	}, 1200);
}

function getScrollY() {
	// Lenis can report 0 on touch devices while the page scrolls natively (syncTouch: false).
	const native = Math.max(
		window.scrollY,
		document.documentElement.scrollTop,
		document.body.scrollTop || 0,
	);
	const lenis = lenisRef?.scroll ?? 0;
	return Math.max(native, lenis);
}

export function initScrollAnimations(
	lenis: { on: (event: 'scroll', cb: () => void) => void; scroll: number } | null,
	reducedMotion: boolean
) {
	lenisRef = lenis;

	// Collect parallax elements (disabled under reduced motion)
	parallaxEnabled = !reducedMotion;
	parallaxEls = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax], [data-parallax-x], [data-parallax-rotate]'));
	initScrollScaleSetup();
	if (parallaxEnabled) {
		updateParallax();
	}

	// Split section/page headings into words so they reveal one-by-one on scroll.
	splitHeadingWords();

	document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
		group.querySelectorAll<HTMLElement>(':scope > *').forEach((item, i) => {
			item.style.setProperty('--stagger-i', String(i));
		});
	});

	document.querySelectorAll<HTMLElement>('[data-reveal][data-animate-delay]').forEach((el) => {
		el.style.setProperty('--animate-delay', `${el.dataset.animateDelay}s`);
	});

	const reveal = (el: HTMLElement) => {
		if (el.classList.contains('in-view')) return;
		el.classList.add('in-view');
		if (el.classList.contains('reveal')) el.classList.add('visible');

		if (el.hasAttribute('data-stagger') || el.classList.contains('reveal')) {
			el.querySelectorAll<HTMLElement>('[data-reveal]').forEach(reveal);
		}
	};

	revealElement = reveal;

	const observeTarget = (el: HTMLElement) => {
		if (observedElements.has(el) || el.classList.contains('in-view')) return;
		observedElements.add(el);
		scrollObserver?.observe(el);
	};

	checkInView = () => {
		const vh = window.innerHeight;
		document
			.querySelectorAll<HTMLElement>(
				'[data-reveal]:not(.in-view), .reveal:not(.in-view), [data-stagger]:not(.in-view):not([data-stagger-hero])',
			)
			.forEach((el) => {
				observeTarget(el);
				const rect = el.getBoundingClientRect();
				if (rect.top < vh * 0.9 && rect.bottom > vh * 0.05) reveal(el);
			});
	};

	scrollObserver = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					reveal(entry.target as HTMLElement);
					scrollObserver?.unobserve(entry.target);
				}
			});
		},
		{ threshold: 0.01, rootMargin: '0px 0px -2% 0px' },
	);

	document
		.querySelectorAll<HTMLElement>('[data-reveal], .reveal, [data-stagger]:not([data-stagger-hero])')
		.forEach(observeTarget);

	const onScroll = () => {
		checkInView?.();
		updateParallax();
		updateScrollScale();
	};

	if (lenis) lenis.on('scroll', onScroll);
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener(
		'resize',
		() => {
			remeasureScaleBases();
			onScroll();
		},
		{ passive: true },
	);
	document.addEventListener('astro:page-load', () => {
		initScrollScaleSetup();
		refreshScrollTargets();
	});

	document.querySelectorAll<HTMLElement>('[data-stagger-hero]').forEach((el) => {
		window.setTimeout(() => reveal(el), 200);
	});

	// Mark viewport elements BEFORE enabling hidden states
	checkInView();
	requestAnimationFrame(checkInView);
	document.documentElement.classList.add('motion-ready');
	requestAnimationFrame(checkInView);
}

/** Called every frame from Lenis RAF — fixes scroll detection with smooth scroll */
export function tickScrollAnimations() {
	checkInView?.();
	updateParallax();
	updateScrollScale();
	for (const cb of scrollProgressCallbacks) cb();
}

/**
 * Wraps each word of the main headings (h1/h2 with data-reveal="rise") in
 * spans carrying a sequential `--word-i`, so CSS can stagger their reveal.
 * Nested elements (e.g. <br>) are preserved. Plain text only — gradient
 * headings (the hero) are intentionally excluded since they have no rise reveal.
 */
function splitHeadingWords() {
	const heads = document.querySelectorAll<HTMLElement>(
		"h1[data-reveal='rise'], h2[data-reveal='rise']"
	);
	heads.forEach((h) => {
		if (h.dataset.wordsReady) return;
		h.dataset.wordsReady = '1';

		let i = 0;
		const build = (node: Node, dest: Node) => {
			node.childNodes.forEach((child) => {
				if (child.nodeType === Node.TEXT_NODE) {
					const parts = (child.textContent || '').split(/(\s+)/);
					parts.forEach((part) => {
						if (!part) return;
						if (/^\s+$/.test(part)) {
							dest.appendChild(document.createTextNode(' '));
							return;
						}
						const word = document.createElement('span');
						word.className = 'word-reveal';
						const inner = document.createElement('span');
						inner.className = 'word-reveal__i';
						inner.style.setProperty('--word-i', String(i++));
						inner.textContent = part;
						word.appendChild(inner);
						dest.appendChild(word);
					});
				} else if (child.nodeType === Node.ELEMENT_NODE) {
					const clone = (child as HTMLElement).cloneNode(false);
					dest.appendChild(clone);
					build(child, clone);
				}
			});
		};

		const frag = document.createDocumentFragment();
		build(h, frag);
		h.textContent = '';
		h.appendChild(frag);
		h.classList.add('words-reveal');
	});
}

function updateScrollScale() {
	if (scaleEls.length === 0) return;
	const y = getScrollY();

	for (const el of scaleEls) {
		if (!scaleBaseHeights.has(el)) measureScaleBase(el);
		const baseHeight = scaleBaseHeights.get(el)!;
		const { start, dist } = getScrollScaleConfig(el);
		const p = Math.min(Math.max(y / dist, 0), 1);
		const scale = start + (1 - start) * p;

		el.style.transform = `scale(${scale.toFixed(4)})`;

		const stage = el.parentElement;
		if (stage instanceof HTMLElement && stage.classList.contains('hero-dashboard__stage')) {
			stage.style.height = `${(baseHeight * scale).toFixed(2)}px`;
		}
	}
}

function updateParallax() {
	if (!parallaxEnabled || parallaxEls.length === 0) return;
	const vh = window.innerHeight;
	const mid = vh * 0.5;
	for (const el of parallaxEls) {
		const rect = el.getBoundingClientRect();
		if (rect.bottom < -300 || rect.top > vh + 300) continue;
		// distance of the element's centre from the viewport centre
		const delta = rect.top + rect.height * 0.5 - mid;
		const sy = parseFloat(el.dataset.parallax || '0');
		const sx = parseFloat(el.dataset.parallaxX || '0');
		const sr = parseFloat(el.dataset.parallaxRotate || '0');
		const ty = -delta * sy;
		const tx = -delta * sx;
		const rot = -delta * sr * 0.01;
		el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`;
	}
}

/** Re-scan DOM for parallax nodes (e.g. after React islands hydrate). */
export function refreshParallaxElements() {
	if (!parallaxEnabled) return;
	parallaxEls = Array.from(
		document.querySelectorAll<HTMLElement>('[data-parallax], [data-parallax-x], [data-parallax-rotate]'),
	);
	updateParallax();
}

/** Register scroll-reveal targets added after initial page load (React islands, etc.). */
export function refreshScrollTargets() {
	if (!scrollObserver || !revealElement) return;

	document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
		group.querySelectorAll<HTMLElement>(':scope > *').forEach((item, i) => {
			item.style.setProperty('--stagger-i', String(i));
		});
	});

	document.querySelectorAll<HTMLElement>('[data-reveal][data-animate-delay]').forEach((el) => {
		el.style.setProperty('--animate-delay', `${el.dataset.animateDelay}s`);
	});

	splitHeadingWords();

	document
		.querySelectorAll<HTMLElement>(
			'[data-reveal]:not(.in-view), .reveal:not(.in-view), [data-stagger]:not(.in-view):not([data-stagger-hero])',
		)
		.forEach((el) => {
			if (observedElements.has(el) || el.classList.contains('in-view')) return;
			observedElements.add(el);
			scrollObserver?.observe(el);
		});

	refreshParallaxElements();
	checkInView?.();
	requestAnimationFrame(checkInView ?? undefined);
}

export function initMarquees(reducedMotion: boolean, lenis: { velocity: number } | null = null) {
	document.querySelectorAll<HTMLElement>('.marquee').forEach((marquee) => {
		const track = marquee.querySelector<HTMLElement>('.marquee-track');
		if (!track || track.dataset.marqueeInit === 'true') return;

		// steady idle drift speed (px/frame)
		const baseSpeed = reducedMotion ? 0.25 : 0.5;
		let offset = 0;
		let loopWidth = 0;
		let jsActive = false;
		let lastScrollY = window.scrollY;

		const measure = () => {
			const group = track.querySelector<HTMLElement>('.marquee-group');
			const width = group?.getBoundingClientRect().width ?? 0;
			if (width <= 0) return;
			loopWidth = width;
			if (!jsActive) {
				jsActive = true;
				track.dataset.marqueeInit = 'true';
			}
		};

		const tick = () => {
			if (loopWidth > 0) {
				// scroll velocity → faster (and can reverse) while scrolling, steady when idle
				let velocity = 0;
				if (lenis) {
					velocity = lenis.velocity || 0;
				} else {
					const y = window.scrollY;
					velocity = y - lastScrollY;
					lastScrollY = y;
				}
				const boost = Math.max(-7, Math.min(7, velocity * (reducedMotion ? 0.15 : 0.35)));

				offset += baseSpeed + boost;
				// wrap seamlessly in both directions
				offset = ((offset % loopWidth) + loopWidth) % loopWidth;
				track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
			}
			requestAnimationFrame(tick);
		};

		measure();
		requestAnimationFrame(measure);

		const group = track.querySelector<HTMLElement>('.marquee-group');
		if (group && typeof ResizeObserver !== 'undefined') {
			new ResizeObserver(measure).observe(group);
		}
		window.addEventListener('resize', measure);
		document.fonts?.ready.then(measure);

		requestAnimationFrame(tick);
	});
}
