import { useRef } from 'react';
import {
	motion,
	useTransform,
	type MotionValue,
} from 'framer-motion';
import { useLenisScrollProgress } from '@/hooks/use-lenis-scroll-progress';

/* ── Animated Word ── */
function AnimatedWord({
	word,
	wordIndex,
	totalWords,
	progress,
	isAccent,
}: {
	word: string;
	wordIndex: number;
	totalWords: number;
	progress: MotionValue<number>;
	isAccent?: boolean;
}) {
	// Stagger each word with some overlap
	const wordStart = (wordIndex / totalWords) * 0.6;
	const wordEnd = wordStart + 0.4;

	const y = useTransform(progress, [wordStart, wordEnd], [40, 0]);
	const opacity = useTransform(progress, [wordStart, wordEnd], [0, 1]);

	return (
		<motion.span
			style={{ y, opacity }}
			className={`inline-block mr-[0.28em] last:mr-0 ${
				isAccent
					? 'bg-gradient-to-r from-[#2563eb] via-[#7c3aed] to-[#f43f5e] bg-clip-text text-transparent'
					: ''
			}`}
		>
			{word}
		</motion.span>
	);
}

/* ── Wrapper for story titles ── */
export function ParallaxStoryTitle({
	words,
	accentIndices,
	progress,
}: {
	words: string[];
	accentIndices?: number[];
	progress: MotionValue<number>;
}) {
	return (
		<h2 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-black dark:text-gray-100">
			{words.map((word, i) => (
				<AnimatedWord
					key={i}
					word={word}
					wordIndex={i}
					totalWords={words.length}
					progress={progress}
					isAccent={accentIndices?.includes(i)}
				/>
			))}
		</h2>
	);
}

/* ── Standalone Section Component (no longer used on About, exported for reuse) ── */
export default function ParallaxAssembleText() {
	const containerRef = useRef<HTMLElement>(null);
	const progress = useLenisScrollProgress(containerRef, ['start 0.9', 'end 0.4']);

	const labelOpacity = useTransform(progress, [0, 0.2], [0, 1]);
	const labelY = useTransform(progress, [0, 0.2], [20, 0]);

	const standaloneWords = [
		{ words: ['Built', 'with', 'purpose'], accentIndices: [] as number[] },
		{ words: ['Designed', 'for', 'India'], accentIndices: [2] },
		{ words: ['Made', 'to', 'last'], accentIndices: [] as number[] },
	];

	return (
		<section ref={containerRef} className="parallax-text-section">
			<div className="parallax-text-container">
				<motion.p
					style={{ opacity: labelOpacity, y: labelY }}
					className="parallax-text-label"
				>
					Who we are
				</motion.p>
				<div className="flex flex-col items-center gap-2">
					{standaloneWords.map((line, i) => (
						<ParallaxStoryTitle
							key={i}
							words={line.words}
							accentIndices={line.accentIndices}
							progress={progress}
						/>
					))}
				</div>
			</div>
		</section>
	);
}
