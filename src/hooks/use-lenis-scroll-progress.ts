import { useEffect, type RefObject } from 'react';
import { useMotionValue, type MotionValue } from 'framer-motion';

type OffsetEntry = `${'start' | 'end' | 'center'} ${number}`;

function measureOffset(entry: OffsetEntry, rect: DOMRect, vh: number) {
	const [edge, fraction] = entry.split(' ') as ['start' | 'end' | 'center', string];
	const line = vh * parseFloat(fraction);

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
			const t = b === a ? 0 : (0 - a) / (b - a);
			progress.set(Math.min(1, Math.max(0, t)));
		};

		compute();

		let unregister: (() => void) | undefined;

		import('@/scripts/scroll-animations').then(({ registerScrollProgressCallback }) => {
			unregister = registerScrollProgressCallback(compute);
			compute();
		});

		window.addEventListener('scroll', compute, { passive: true });
		window.addEventListener('resize', compute, { passive: true });

		return () => {
			unregister?.();
			window.removeEventListener('scroll', compute);
			window.removeEventListener('resize', compute);
		};
	}, [targetRef, offset[0], offset[1], progress]);

	return progress;
}
