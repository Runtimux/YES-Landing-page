import { useRef } from 'react';
import {
	motion,
	useTransform,
	type MotionValue,
} from 'framer-motion';
import { useLenisScrollProgress } from '@/hooks/use-lenis-scroll-progress';

/* ── Animated Word — blur + rise in as scroll progresses ── */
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
	const span = Math.max(0.35, 0.55 - totalWords * 0.02);
	const wordStart = (wordIndex / Math.max(totalWords - 1, 1)) * (1 - span);
	const wordEnd = Math.min(1, wordStart + span);

	const y = useTransform(progress, [wordStart, wordEnd], [28, 0]);
	const opacity = useTransform(progress, [wordStart, wordEnd], [0, 1]);
	const blur = useTransform(progress, [wordStart, wordEnd], [14, 0]);
	const filter = useTransform(blur, (b) => `blur(${b}px)`);

	return (
		<motion.span
			style={{ y, opacity, filter }}
			className="mr-[0.28em] inline-block last:mr-0 will-change-[transform,opacity,filter]"
		>
			<span
				className={
					isAccent
						? 'bg-gradient-to-r from-[#2563eb] via-[#7c3aed] to-[#f43f5e] bg-clip-text text-transparent'
						: undefined
				}
			>
				{word}
			</span>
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
					key={`${word}-${i}`}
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

/* ── Standalone Section Component (exported for reuse) ── */
export default function ParallaxAssembleText() {
	const containerRef = useRef<HTMLElement>(null);
	const progress = useLenisScrollProgress(containerRef, ['start 0.9', 'end 0.4']);

	const labelOpacity = useTransform(progress, [0, 0.2], [0, 1]);
	const labelY = useTransform(progress, [0, 0.2], [20, 0]);
	const labelBlur = useTransform(progress, [0, 0.2], [10, 0]);
	const labelFilter = useTransform(labelBlur, (b) => `blur(${b}px)`);

	const standaloneWords = [
		{ words: ['Built', 'with', 'purpose'], accentIndices: [] as number[] },
		{ words: ['Designed', 'for', 'India'], accentIndices: [2] },
		{ words: ['Made', 'to', 'last'], accentIndices: [] as number[] },
	];

	return (
		<section ref={containerRef} className="parallax-text-section">
			<div className="parallax-text-container">
				<motion.p
					style={{ opacity: labelOpacity, y: labelY, filter: labelFilter }}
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
