import { useEffect, type RefObject } from 'react';
import { useMotionValue, type MotionValue } from 'framer-motion';

/** Framer-style offset: "start start", "end end", or "start 0.9" (viewport fraction). */
type OffsetEdge = 'start' | 'end' | 'center';
type OffsetEntry = `${OffsetEdge} ${OffsetEdge | number}`;

function parseViewportLine(token: string, vh: number): number {
	if (token === 'start') return 0;
	if (token === 'end') return vh;
	if (token === 'center') return vh * 0.5;
	const n = parseFloat(token);
	return Number.isFinite(n) ? vh * n : 0;
}

function measureOffset(entry: OffsetEntry, rect: DOMRect, vh: number) {
	const [edge, viewToken] = entry.split(' ') as [OffsetEdge, string];
	const line = parseViewportLine(viewToken, vh);

	if (edge === 'start') return rect.top - line;
	if (edge === 'end') return rect.bottom - line;
	return rect.top + rect.height * 0.5 - line;
}

/** Scroll progress (0→1) for an element — synced with Lenis RAF loop and native scroll. */
export function useLenisScrollProgress(
	targetRef: RefObject<HTMLElement | null>,
	offset: [OffsetEntry, OffsetEntry] = ['start 0.9', 'start 0.45'],
): MotionValue<number> {
	const progress = useMotionValue(0);

	useEffect(() => {
		const compute = () => {
			const node = targetRef.current;
			if (!node) return;

			const rect = node.getBoundingClientRect();
			const vh = window.innerHeight || document.documentElement.clientHeight;
			const a = measureOffset(offset[0], rect, vh);
			const b = measureOffset(offset[1], rect, vh);
			if (!Number.isFinite(a) || !Number.isFinite(b) || b === a) {
				progress.set(0);
				return;
			}
			const t = (0 - a) / (b - a);
			progress.set(Math.min(1, Math.max(0, t)));
		};

		compute();

		let unregister: (() => void) | undefined;
		let raf = 0;

		const onScroll = () => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(compute);
		};

		import('@/scripts/scroll-animations').then(({ registerScrollProgressCallback }) => {
			unregister = registerScrollProgressCallback(compute);
			compute();
		});

		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });

		return () => {
			unregister?.();
			cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	}, [targetRef, offset[0], offset[1], progress]);

	return progress;
}
