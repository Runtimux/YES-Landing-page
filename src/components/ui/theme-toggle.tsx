import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from './theme-provider';

interface ThemeToggleProps {
	className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
	const { resolvedTheme, toggleTheme } = useTheme();
	const isDark = resolvedTheme === 'dark';

	return (
		<button
			type="button"
			onClick={toggleTheme}
			className={cn(
				'relative inline-flex h-9 w-9 items-center justify-center rounded-full',
				'text-foreground/70 transition-colors duration-300',
				'hover:bg-black/5 hover:text-foreground',
				'dark:hover:bg-white/10 dark:hover:text-gray-100',
				'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2',
				'dark:focus-visible:ring-offset-gray-950',
				className,
			)}
			aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
		>
			<Sun
				size={18}
				strokeWidth={2.25}
				className={cn(
					'absolute transition-all duration-300',
					isDark ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100',
				)}
				aria-hidden={isDark}
			/>
			<Moon
				size={18}
				strokeWidth={2.25}
				className={cn(
					'absolute transition-all duration-300',
					isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0',
				)}
				aria-hidden={!isDark}
			/>
		</button>
	);
}
