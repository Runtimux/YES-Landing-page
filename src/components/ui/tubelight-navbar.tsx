import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
	name: string;
	url: string;
	icon: LucideIcon;
}

export interface NavBarProps {
	items: NavItem[];
	className?: string;
	/** inline = sits inside the header row; bottom = fixed mobile dock */
	variant?: 'inline' | 'bottom';
}

function resolveActiveTab(pathname: string, items: NavItem[]) {
	const path = pathname.replace(/\/$/, '') || '/';
	const match = [...items]
		.sort((a, b) => b.url.length - a.url.length)
		.find((item) => {
			const url = item.url.replace(/\/$/, '') || '/';
			return url === path || (url !== '/' && path.startsWith(url));
		});
	return match?.name ?? items[0]?.name ?? '';
}

function useLivePathname(fallback = '/') {
	const [pathname, setPathname] = useState(() =>
		typeof window !== 'undefined' ? window.location.pathname : fallback,
	);

	useEffect(() => {
		const sync = () => setPathname(window.location.pathname);
		sync();
		document.addEventListener('astro:page-load', sync);
		window.addEventListener('popstate', sync);
		return () => {
			document.removeEventListener('astro:page-load', sync);
			window.removeEventListener('popstate', sync);
		};
	}, []);

	return pathname;
}

const pillSpring = { stiffness: 520, damping: 42, mass: 0.45 };
const lineSpring = { stiffness: 580, damping: 44, mass: 0.4 };
const LINE_W = 32;

export function NavBar({ items, className, variant = 'inline' }: NavBarProps) {
	const pathname = useLivePathname();
	const [activeTab, setActiveTab] = useState(() => resolveActiveTab(pathname, items));
	const [ready, setReady] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const tabRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

	const pillX = useSpring(0, pillSpring);
	const pillW = useSpring(0, pillSpring);
	const pillH = useSpring(36, pillSpring);
	const lineX = useSpring(0, lineSpring);

	const isBottom = variant === 'bottom';

	const moveToTab = useCallback(
		(tabName: string, immediate = false) => {
			const container = containerRef.current;
			const tab = tabRefs.current.get(tabName);
			if (!container || !tab) return;

			const cr = container.getBoundingClientRect();
			const tr = tab.getBoundingClientRect();
			const left = tr.left - cr.left;
			const width = tr.width;
			const height = tr.height;
			const center = left + width / 2;

			if (immediate) {
				pillX.jump(left);
				pillW.jump(width);
				pillH.jump(height);
				lineX.jump(center - LINE_W / 2);
				setReady(true);
				return;
			}

			pillX.set(left);
			pillW.set(width);
			pillH.set(height);
			lineX.set(center - LINE_W / 2);
			setReady(true);
		},
		[pillX, pillW, pillH, lineX],
	);

	useEffect(() => {
		setActiveTab(resolveActiveTab(pathname, items));
	}, [pathname, items]);

	useLayoutEffect(() => {
		moveToTab(activeTab, !ready);
	}, [activeTab, moveToTab, ready]);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		let frame = 0;
		const onResize = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => moveToTab(activeTab, true));
		};

		const ro = new ResizeObserver(onResize);
		ro.observe(container);
		tabRefs.current.forEach((el) => ro.observe(el));
		window.addEventListener('resize', onResize);

		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
			window.removeEventListener('resize', onResize);
		};
	}, [activeTab, moveToTab]);

	const handleSelect = (name: string) => {
		setActiveTab(name);
		moveToTab(name);
	};

	if (items.length === 0) return null;

	const track = (
		<div
			ref={containerRef}
			className={cn(
				'relative flex items-center',
				isBottom
					? 'w-full justify-between gap-0.5 rounded-full border border-border bg-background/90 px-1 py-1 shadow-lg backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900/90 dark:shadow-black/40 sm:gap-1'
					: 'gap-0.5 px-0.5',
				className,
			)}
		>
			{ready && (
				<>
					<motion.div
						className="pointer-events-none absolute top-1/2 left-0 rounded-full bg-primary/5"
						style={{
							x: pillX,
							width: pillW,
							height: pillH,
							y: '-50%',
							willChange: 'transform, width',
						}}
					/>
					<motion.div
						className={cn(
							'pointer-events-none absolute left-0 h-1 w-8 rounded-t-full bg-primary',
							isBottom ? 'top-0' : '-top-px',
						)}
						style={{
							x: lineX,
							boxShadow:
								'0 -2px 10px rgba(37, 99, 235, 0.55), 0 -6px 20px rgba(37, 99, 235, 0.25)',
							willChange: 'transform',
						}}
					/>
				</>
			)}

			{items.map((item) => {
				const Icon = item.icon;
				const isActive = activeTab === item.name;

				if (isBottom) {
					return (
						<a
							key={item.name}
							ref={(el) => {
								if (el) tabRefs.current.set(item.name, el);
								else tabRefs.current.delete(item.name);
							}}
							href={item.url}
							onClick={() => handleSelect(item.name)}
							className={cn(
								'relative z-10 flex cursor-pointer rounded-full p-2 transition-colors duration-200 sm:p-2.5',
								isActive ? 'text-primary' : 'text-foreground/70 hover:text-primary',
							)}
							aria-label={item.name}
						>
							<Icon size={18} strokeWidth={2.5} />
						</a>
					);
				}

				return (
					<a
						key={item.name}
						ref={(el) => {
							if (el) tabRefs.current.set(item.name, el);
							else tabRefs.current.delete(item.name);
						}}
						href={item.url}
						onClick={() => handleSelect(item.name)}
						className={cn(
							'relative z-10 cursor-pointer rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-200 lg:px-4',
							isActive ? 'text-primary' : 'text-foreground/70 hover:text-primary',
						)}
					>
						{item.name}
					</a>
				);
			})}
		</div>
	);

	if (isBottom) {
		return (
			<div className="fixed bottom-0 left-1/2 z-50 mb-4 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:hidden">
				{track}
			</div>
		);
	}

	return track;
}
