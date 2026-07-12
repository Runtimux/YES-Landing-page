const DURATION = 4500;

let beforeSwapHooked = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let progressRaf: number | null = null;
let observer: IntersectionObserver | null = null;
let boundExplorer: HTMLElement | null = null;

function clearFeatureExplorer() {
	if (timer) {
		clearTimeout(timer);
		timer = null;
	}
	if (progressRaf) {
		cancelAnimationFrame(progressRaf);
		progressRaf = null;
	}
	if (observer) {
		observer.disconnect();
		observer = null;
	}
	boundExplorer = null;
}

export function initFeatureExplorer() {
	if (!beforeSwapHooked) {
		document.addEventListener('astro:before-swap', clearFeatureExplorer);
		beforeSwapHooked = true;
	}

	const explorer = document.getElementById('feature-explorer');
	if (!explorer || explorer.dataset.featureInit === 'true') return;
	explorer.dataset.featureInit = 'true';
	boundExplorer = explorer;

	const tabs = Array.from(explorer.querySelectorAll<HTMLButtonElement>('[data-feature-tab]'));
	const panels = Array.from(explorer.querySelectorAll<HTMLElement>('[data-feature-panel]'));
	const stage = document.getElementById('feature-stage');
	if (tabs.length === 0 || panels.length === 0) return;

	let current = 0;
	let hovering = false;
	let visible = false;
	let progressStart = 0;

	function setProgressVisual(progress: number) {
		const clamped = Math.min(Math.max(progress, 0), 1);

		tabs.forEach((tab, t) => {
			const bar = tab.querySelector<HTMLElement>('.feature-tab-progress');
			if (!bar) return;
			bar.style.setProperty('--progress', t === current ? String(clamped) : '0');
		});
	}

	function stopProgress() {
		if (progressRaf) {
			cancelAnimationFrame(progressRaf);
			progressRaf = null;
		}
	}

	function startProgress() {
		stopProgress();
		progressStart = performance.now();
		setProgressVisual(0);

		const tick = (now: number) => {
			const elapsed = now - progressStart;
			const p = elapsed / DURATION;
			setProgressVisual(p);

			if (p < 1 && visible && !hovering) {
				progressRaf = requestAnimationFrame(tick);
			}
		};

		progressRaf = requestAnimationFrame(tick);
	}

	function select(index: number, fromAuto = false) {
		const i = ((index % tabs.length) + tabs.length) % tabs.length;
		if (i === current && explorer.dataset.featureReady === 'true') return;

		current = i;
		explorer.dataset.featureReady = 'true';

		tabs.forEach((tab, t) => {
			const active = t === i;
			tab.classList.toggle('is-active', active);
			tab.setAttribute('aria-selected', active ? 'true' : 'false');
		});

		panels.forEach((panel, p) => {
			const active = p === i;
			panel.classList.toggle('is-active', active);
			panel.setAttribute('aria-hidden', active ? 'false' : 'true');
		});

		setProgressVisual(0);

		tabs[i]?.scrollIntoView({
			block: 'nearest',
			behavior: 'smooth',
		});

		if (!fromAuto) restartAuto();
	}

	function advance() {
		select(current + 1, true);
		scheduleAuto();
	}

	function scheduleAuto() {
		if (timer) clearTimeout(timer);
		if (hovering || !visible) {
			stopProgress();
			return;
		}
		startProgress();
		timer = setTimeout(advance, DURATION);
	}

	function restartAuto() {
		if (timer) clearTimeout(timer);
		scheduleAuto();
	}

	function pauseAuto() {
		if (timer) clearTimeout(timer);
		timer = null;
		stopProgress();
		setProgressVisual(0);
	}

	tabs.forEach((tab, i) => {
		tab.addEventListener('click', () => select(i));
		tab.addEventListener('pointerenter', () => {
			if (window.matchMedia('(hover: hover)').matches) select(i);
		});
		tab.addEventListener('focus', () => select(i));
	});

	explorer.addEventListener('pointerenter', () => {
		if (!window.matchMedia('(hover: hover)').matches) return;
		hovering = true;
		pauseAuto();
	});

	explorer.addEventListener('pointerleave', () => {
		if (!window.matchMedia('(hover: hover)').matches) return;
		hovering = false;
		restartAuto();
	});

	stage?.addEventListener(
		'touchstart',
		() => {
			pauseAuto();
		},
		{ passive: true },
	);
	stage?.addEventListener('touchend', () => {
		window.setTimeout(restartAuto, 400);
	});

	if (stage) {
		stage.addEventListener('pointermove', (e) => {
			if (!window.matchMedia('(hover: hover)').matches) return;
			const rect = stage.getBoundingClientRect();
			const x = ((e.clientX - rect.left) / rect.width) * 100;
			const y = ((e.clientY - rect.top) / rect.height) * 100;
			stage.style.setProperty('--mx', `${x}%`);
			stage.style.setProperty('--my', `${y}%`);
		});
	}

	select(0, true);

	const inView =
		explorer.getBoundingClientRect().top < window.innerHeight * 0.85 &&
		explorer.getBoundingClientRect().bottom > 0;
	if (inView) {
		visible = true;
		restartAuto();
	}

	observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				visible = entry.isIntersecting;
				if (visible) {
					restartAuto();
				} else {
					pauseAuto();
				}
			});
		},
		{ threshold: 0.2 },
	);
	observer.observe(explorer);
}
