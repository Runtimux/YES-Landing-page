import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ScrollTextEffectProps {
	lines: string[];
	className?: string;
}

export function ScrollTextEffect({ lines, className }: ScrollTextEffectProps) {
	const [reduced, setReduced] = useState(false);

	useEffect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => setReduced(mq.matches);
		update();
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	}, []);

	const bodyClass = cn('space-y-4 text-base leading-relaxed sm:text-lg', className);

	if (reduced) {
		return (
			<div className={bodyClass}>
				{lines.map((line, i) => (
					<p key={i}>{line}</p>
				))}
			</div>
		);
	}

	return (
		<div className={bodyClass}>
			{lines.map((line, i) => (
				<motion.p
					key={i}
					initial={{ opacity: 0, y: 32, filter: 'blur(12px)' }}
					whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
					viewport={{ once: true, amount: 0.35, margin: '0px 0px -50px 0px' }}
					transition={{
						duration: 0.65,
						delay: i * 0.15,
						ease: [0.16, 1, 0.3, 1],
					}}
				>
					{line}
				</motion.p>
			))}
		</div>
	);
}
