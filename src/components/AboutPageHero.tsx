import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface AboutPageHeroProps {
	label: string;
	title: string;
	description: string;
	productName: string;
	company: string;
}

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

function highlightText(text: string, terms: string[]) {
	if (terms.length === 0) return text;

	const pattern = new RegExp(
		`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
		'g',
	);
	const parts = text.split(pattern);

	return parts.map((part, i) =>
		terms.includes(part) ? (
			<strong key={i} className="font-semibold text-black dark:text-gray-100">
				{part}
			</strong>
		) : (
			part
		),
	);
}

export default function AboutPageHero({
	label,
	title,
	description,
	productName,
	company,
}: AboutPageHeroProps) {
	const ref = useRef<HTMLElement>(null);
	const reduced = useReducedMotion();

	useEffect(() => {
		import('@/scripts/scroll-animations').then(({ refreshParallaxElements }) => {
			refreshParallaxElements();
		});
	}, []);

	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ['start start', 'end start'],
	});

	const contentY = useTransform(scrollYProgress, [0, 1], [0, 150]);
	const contentOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);
	const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

	const titleWords = title.split(' ');
	const descPhrases = description
		.split(/(?<=[.!?])\s+|(?=\s—)/)
		.map((s) => s.trim())
		.filter(Boolean);

	const highlights = [productName, company];

	return (
		<section
			ref={ref}
			className="hero-gradient relative h-[105vh] w-full sm:h-[130vh] lg:h-[150vh]"
		>
			<div className="sticky top-0 left-0 flex h-[100svh] min-h-[28rem] w-full flex-col items-center justify-center overflow-hidden">
				<div
					style={{ left: 'calc(50% - 380px)' }}
					className="pointer-events-none absolute top-[10%] h-[420px] w-[760px] rounded-full bg-brand/[0.07] blur-3xl"
				/>

				<motion.div
					style={
						reduced
							? undefined
							: { y: contentY, opacity: contentOpacity, scale: contentScale }
					}
					className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8"
				>
					<motion.p
						initial={reduced ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
						animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
						transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
						className="mb-4 font-mono text-[11px] tracking-[0.2em] text-brand uppercase"
					>
						{label}
					</motion.p>

					<h1 className="text-[clamp(2.5rem,7.5vw,4.5rem)] font-extrabold tracking-[-0.03em] text-black dark:text-gray-100 leading-[1.05]">
						{titleWords.map((word, i) => (
							<motion.span
								key={`${word}-${i}`}
								initial={reduced ? false : { opacity: 0, y: 48 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{
									delay: 0.08 + i * 0.055,
									duration: 0.75,
									ease: [0.16, 1, 0.3, 1],
								}}
								className="mr-[0.28em] inline-block last:mr-0"
							>
								{i === titleWords.length - 1 ? (
									<span className="bg-gradient-to-r from-brand via-violet to-rose bg-clip-text text-transparent">
										{word}
									</span>
								) : (
									word
								)}
							</motion.span>
						))}
					</h1>

					<motion.p
						initial={reduced ? false : { opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.45, duration: 0.5 }}
						className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-body"
					>
						{descPhrases.map((phrase, i) => (
							<motion.span
								key={i}
								initial={reduced ? false : { opacity: 0, y: 22 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{
									delay: 0.5 + i * 0.12,
									duration: 0.8,
									ease: [0.16, 1, 0.3, 1],
								}}
								className="inline"
							>
								{highlightText(phrase, highlights)}
								{i < descPhrases.length - 1 ? ' ' : ''}
							</motion.span>
						))}
					</motion.p>

					<motion.div
						initial={reduced ? false : { scaleX: 0 }}
						animate={{ scaleX: 1 }}
						transition={{ delay: 0.95, duration: 1, ease: [0.16, 1, 0.3, 1] }}
						className="mx-auto mt-10 h-px max-w-[12rem] origin-center bg-gradient-to-r from-transparent via-brand/50 to-transparent"
						aria-hidden
					/>
				</motion.div>
			</div>
		</section>
	);
}
