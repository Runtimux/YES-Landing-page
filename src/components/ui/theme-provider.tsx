import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from 'react';
import {
	applyTheme,
	getStoredTheme,
	getSystemTheme,
	resolveTheme,
	setTheme as persistTheme,
	type ResolvedTheme,
	type Theme,
} from '@/lib/theme';

interface ThemeContextValue {
	theme: Theme;
	resolvedTheme: ResolvedTheme;
	setTheme: (theme: Theme) => void;
	toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
	const [theme, setThemeState] = useState<Theme>(() => getStoredTheme());
	const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
		resolveTheme(getStoredTheme()),
	);

	useEffect(() => {
		applyTheme(theme);
		setResolvedTheme(resolveTheme(theme));
	}, [theme]);

	useEffect(() => {
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => {
			if (getStoredTheme() === 'system') {
				const next = getSystemTheme();
				applyTheme('system');
				setResolvedTheme(next);
			}
		};
		media.addEventListener('change', onChange);
		return () => media.removeEventListener('change', onChange);
	}, []);

	useEffect(() => {
		const syncTheme = () => {
			const stored = getStoredTheme();
			applyTheme(stored);
			setThemeState(stored);
			setResolvedTheme(resolveTheme(stored));
		};

		document.addEventListener('astro:page-load', syncTheme);
		return () => document.removeEventListener('astro:page-load', syncTheme);
	}, []);

	const setTheme = useCallback((next: Theme) => {
		persistTheme(next);
		setThemeState(next);
		setResolvedTheme(resolveTheme(next));
	}, []);

	const toggleTheme = useCallback(() => {
		const nextResolved: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
		setTheme(nextResolved);
	}, [resolvedTheme, setTheme]);

	return (
		<ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
			{children}
		</ThemeContext.Provider>
	);
}

export function useTheme() {
	const context = useContext(ThemeContext);
	if (!context) {
		throw new Error('useTheme must be used within ThemeProvider');
	}
	return context;
}
