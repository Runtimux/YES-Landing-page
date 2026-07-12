import Lenis from 'lenis';
import { initScrollAnimations, initMarquees, tickScrollAnimations } from './scroll-animations';
import { initStatCounters } from './stat-counter';

let lenisInstance: Lenis | null = null;

export function getLenis() {
	return lenisInstance;
}

export function initSmoothScroll() {
	if (lenisInstance) return lenisInstance;

	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const useNativeTouchScroll =
		window.matchMedia('(pointer: coarse)').matches ||
		window.matchMedia('(max-width: 639px)').matches;

	// On phones/tablets use native touch scrolling — Lenis often doesn't sync scroll position.
	if (useNativeTouchScroll) {
		startAnimationLoop();
		bootAnimations(reducedMotion);
		initScrollSpy();
		initStatCounters(reducedMotion);

		const header = document.getElementById('site-header');
		const backToTop = document.getElementById('back-to-top');

		const onNativeScroll = () => {
			const y = window.scrollY;
			header?.classList.toggle('scrolled', y > 24);
			backToTop?.classList.toggle('is-visible', y > 600);
		};

		window.addEventListener('scroll', onNativeScroll, { passive: true });
		onNativeScroll();

		backToTop?.addEventListener('click', () => {
			window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
		});

		document.addEventListener('astro:page-load', () => {
			window.scrollTo(0, 0);
			header?.classList.remove('scrolled');
			backToTop?.classList.remove('is-visible');
		});

		return null;
	}

	lenisInstance = new Lenis({
		lerp: reducedMotion ? 0.14 : 0.07,
		smoothWheel: true,
		wheelMultiplier: reducedMotion ? 1 : 0.85,
		touchMultiplier: 1.4,
		infinite: false,
	});

	document.documentElement.classList.add('lenis', 'lenis-smooth');

	startAnimationLoop();

	const scrollOffset = -88;

	document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
		anchor.addEventListener('click', (e) => {
			const href = anchor.getAttribute('href');
			if (!href || href === '#') return;
			const target = document.querySelector(href);
			if (!target) return;
			e.preventDefault();
			lenisInstance?.scrollTo(target as HTMLElement, {
				offset: scrollOffset,
				duration: reducedMotion ? 0.8 : 1.6,
				easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			});
			history.pushState(null, '', href);
		});
	});

	const header = document.getElementById('site-header');
	const backToTop = document.getElementById('back-to-top');

	const onScroll = (y: number) => {
		header?.classList.toggle('scrolled', y > 24);
		backToTop?.classList.toggle('is-visible', y > 600);
	};

	lenisInstance.on('scroll', ({ scroll }) => onScroll(scroll));

	backToTop?.addEventListener('click', () => {
		lenisInstance?.scrollTo(0, { duration: reducedMotion ? 0.8 : 1.6 });
	});

	bootAnimations(reducedMotion);
	initScrollSpy();
	initStatCounters(reducedMotion);

	document.addEventListener('astro:page-load', () => {
		lenisInstance?.scrollTo(0, { immediate: true });
		const header = document.getElementById('site-header');
		header?.classList.remove('scrolled');
		document.getElementById('back-to-top')?.classList.remove('is-visible');
	});

	return lenisInstance;
}

function startAnimationLoop() {
	function raf(time: number) {
		lenisInstance?.raf(time);
		tickScrollAnimations();
		requestAnimationFrame(raf);
	}
	requestAnimationFrame(raf);
}

function bootAnimations(reducedMotion: boolean) {
	try {
		initScrollAnimations(lenisInstance, reducedMotion);
		initMarquees(reducedMotion, lenisInstance);
	} catch (err) {
		console.warn('Scroll animations failed to init.', err);
		document.documentElement.classList.add('motion-ready');
		document.querySelectorAll('[data-reveal], [data-stagger], .reveal').forEach((el) => {
			el.classList.add('in-view', 'visible');
		});
	}
}

function initScrollSpy() {
	const sections = ['features', 'unified-portal', 'how-it-works', 'preview', 'personas', 'pricing', 'faq'];
	const navLinks = document.querySelectorAll('[data-nav]');

	const spyObserver = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				const id = entry.target.id;
				navLinks.forEach((link) => {
					link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
				});
			});
		},
		{ rootMargin: '-40% 0px -50% 0px', threshold: 0 }
	);

	sections.forEach((id) => {
		const el = document.getElementById(id);
		if (el) spyObserver.observe(el);
	});
}

// Auto-init when loaded as module
function boot() {
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	try {
		initSmoothScroll();
	} catch (err) {
		console.warn('Lenis failed to init, running scroll animations without smooth scroll.', err);
		bootAnimations(reducedMotion);
		initStatCounters(reducedMotion);
		startAnimationLoop();
	}
}

if (typeof document !== 'undefined') {
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot, { once: true });
	} else {
		boot();
	}
}
