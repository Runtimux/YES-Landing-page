import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { ParallaxStoryTitle } from './ParallaxAssembleText';
import { useLenisScrollProgress } from '@/hooks/use-lenis-scroll-progress';

interface AboutStoryProps {
	productName: string;
	company: string;
}

const STORY_BEATS = [
	{
		chapter: '01',
		eyebrow: 'The problem',
		titleWords: ['Schools', 'run', 'on', 'a', 'patchwork'],
		accentIndices: [4],
		bodyLines: [
			'Most Indian schools run on a patchwork — a fees register here, an attendance app there, WhatsApp groups for notices, and spreadsheets holding it all together.',
		],
		start: 0,
		end: 0.34,
	},
	{
		chapter: '02',
		eyebrow: 'Our answer',
		titleWords: ['We', 'built', 'one', 'connected', 'home'],
		accentIndices: [2, 3],
		bodyLines: [] as string[],
		start: 0.34,
		end: 0.67,
	},
	{
		chapter: '03',
		eyebrow: 'Our promise',
		titleWords: ['Fully', 'digital', 'in', 'days,', 'not', 'months'],
		accentIndices: [1, 3],
		bodyLines: [
			'Our goal is simple: a school of any size should be able to go fully digital in days, not months. Easy from day one, for every role.',
		],
		start: 0.67,
		end: 1,
	},
] as const;

function useReducedMotion() {
	const [reduced, setReduced] = useState(false);

	useEffect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => setReduced(mq.matches);
		update();
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	}, []);

	return reduced;
}

function segmentOpacity(progress: MotionValue<number>, start: number, end: number) {
	return useTransform(progress, (v) => {
		if (v < start || v > end) return 0;
		const fade = 0.05;
		const span = end - start;
		const edge = Math.min(fade, span * 0.2);

		if (v < start + edge) return (v - start) / edge;
		if (v > end - edge) return (end - v) / edge;
		return 1;
	});
}

function ScrollyTextBlock({
	chapter,
	eyebrow,
	titleWords,
	accentIndices,
	bodyLines,
	progress,
	start,
	end,
	isFirst,
}: {
	chapter: string;
	eyebrow: string;
	titleWords: string[];
	accentIndices: number[];
	bodyLines: string[];
	progress: MotionValue<number>;
	start: number;
	end: number;
	isFirst?: boolean;
}) {
	const opacity = segmentOpacity(progress, start, end);
	const y = useTransform(progress, (v) => {
		if (v < start || v > end) return 16;
		const fade = 0.05;
		if (v < start + fade) return 16 * (1 - (v - start) / fade);
		if (v > end - fade) return -12 * ((v - (end - fade)) / fade);
		return 0;
	});

	const assembleEnd = start + (end - start) * 0.45;
	const localProgress = useTransform(progress, (v) => {
		if (isFirst && v <= start) return 1;
		if (v < start) return 0;
		if (v >= assembleEnd) return 1;
		return (v - start) / (assembleEnd - start);
	});

	const bodyOpacity = useTransform(progress, (v) => {
		if (v < start || v > end) return 0;
		const bodyStart = start + 0.04;
		const bodyEnd = start + 0.14;
		if (v <= bodyStart) return isFirst ? 1 : 0;
		if (v >= bodyEnd) return 1;
		return (v - bodyStart) / (bodyEnd - bodyStart);
	});

	const pointerEvents = useTransform(opacity, (o) => (o > 0.05 ? 'auto' : 'none'));

	return (
		<motion.div
			style={{ opacity, y, pointerEvents }}
			className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center sm:px-6"
			aria-hidden={false}
		>
			<div className="max-w-3xl">
				<p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-brand uppercase">
					<span className="mr-2 opacity-40">{chapter}</span> {eyebrow}
				</p>
				<ParallaxStoryTitle
					words={titleWords}
					accentIndices={accentIndices}
					progress={localProgress}
				/>
				{bodyLines.length > 0 && (
					<motion.div
						style={{ opacity: bodyOpacity }}
						className="text-body mx-auto mt-6 max-w-2xl space-y-3 text-base leading-relaxed sm:text-lg"
					>
						{bodyLines.map((line, i) => (
							<p key={i}>{line}</p>
						))}
					</motion.div>
				)}
			</div>
		</motion.div>
	);
}

function StaticStoryBeat({
	chapter,
	eyebrow,
	titleWords,
	accentIndices,
	bodyLines,
}: {
	chapter: string;
	eyebrow: string;
	titleWords: string[];
	accentIndices: number[];
	bodyLines: string[];
}) {
	return (
		<article className="border-t border-black/8 py-12 first:border-t-0 first:pt-0 dark:border-white/10 sm:py-16">
			<p className="mb-4 font-mono text-[11px] tracking-[0.22em] text-brand uppercase">
				<span className="mr-2 opacity-40">{chapter}</span> {eyebrow}
			</p>
			<h2 className="text-[clamp(1.75rem,5vw,2.75rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-black dark:text-gray-100">
				{titleWords.map((word, i) => (
					<span
						key={word}
						className={
							accentIndices.includes(i)
								? 'mr-[0.28em] bg-gradient-to-r from-brand via-violet to-rose bg-clip-text text-transparent'
								: 'mr-[0.28em]'
						}
					>
						{word}
					</span>
				))}
			</h2>
			{bodyLines.map((line, i) => (
				<p key={i} className="text-body mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
					{line}
				</p>
			))}
		</article>
	);
}

export default function AboutStory({ productName, company }: AboutStoryProps) {
	const containerRef = useRef<HTMLElement>(null);
	const reduced = useReducedMotion();
	const scrollYProgress = useLenisScrollProgress(containerRef, ['start start', 'end end']);

	const beats = STORY_BEATS.map((beat, index) =>
		index === 1
			? {
					...beat,
					bodyLines: [
						`We started ${productName} to fix that. ${company} brings admissions, fees, attendance, exams, transport, HR, and parent communication into a single system.`,
					],
				}
			: beat,
	);

	useEffect(() => {
		let t1: ReturnType<typeof setTimeout> | undefined;
		import('@/scripts/scroll-animations').then(({ refreshScrollTargets }) => {
			refreshScrollTargets();
			t1 = window.setTimeout(refreshScrollTargets, 500);
		});
		return () => {
			if (t1) window.clearTimeout(t1);
		};
	}, []);

	if (reduced) {
		return (
			<section className="section-pad bg-soft">
				<div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
					{beats.map((beat) => (
						<StaticStoryBeat key={beat.chapter} {...beat} />
					))}
				</div>
			</section>
		);
	}

	return (
		<section ref={containerRef} className="relative h-[220vh] w-full sm:h-[260vh] lg:h-[300vh]">
			<div className="sticky top-0 left-0 flex h-[100svh] min-h-[32rem] w-full items-center justify-center overflow-hidden">
				<div className="pointer-events-none absolute top-[15%] left-[10%] h-64 w-64 rounded-full bg-brand/[0.05] blur-3xl sm:h-[500px] sm:w-[500px]" />
				<div className="pointer-events-none absolute right-[10%] bottom-[15%] h-64 w-64 rounded-full bg-violet/[0.05] blur-3xl sm:h-[500px] sm:w-[500px]" />

				<div className="absolute bottom-8 left-1/2 h-[2px] w-32 -translate-x-1/2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
					<motion.div
						style={{ scaleX: scrollYProgress }}
						className="h-full origin-left rounded-full bg-brand/50"
					/>
				</div>

				{beats.map((beat, index) => (
					<ScrollyTextBlock
						key={beat.chapter}
						chapter={beat.chapter}
						eyebrow={beat.eyebrow}
						titleWords={[...beat.titleWords]}
						accentIndices={[...beat.accentIndices]}
						bodyLines={[...beat.bodyLines]}
						progress={scrollYProgress}
						start={beat.start}
						end={beat.end}
						isFirst={index === 0}
					/>
				))}
			</div>
		</section>
	);
}
