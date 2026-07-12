export const THEME_STORAGE_KEY = 'theme';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export function getSystemTheme(): ResolvedTheme {
	if (typeof window === 'undefined') return 'light';
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredTheme(): Theme {
	if (typeof window === 'undefined') return 'system';
	const stored = localStorage.getItem(THEME_STORAGE_KEY);
	if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
	return 'system';
}

export function resolveTheme(theme: Theme): ResolvedTheme {
	return theme === 'system' ? getSystemTheme() : theme;
}

export function updateThemeColorMeta(resolved: ResolvedTheme) {
	const meta = document.querySelector('meta[name="theme-color"]');
	if (meta) meta.setAttribute('content', resolved === 'dark' ? '#09090b' : '#ffffff');
}

export function applyTheme(theme: Theme) {
	const resolved = resolveTheme(theme);
	const root = document.documentElement;

	if (resolved === 'dark') {
		root.classList.add('dark');
	} else {
		root.classList.remove('dark');
	}

	root.style.colorScheme = resolved;
	updateThemeColorMeta(resolved);
}

export function setTheme(theme: Theme) {
	localStorage.setItem(THEME_STORAGE_KEY, theme);
	applyTheme(theme);
}

export function initTheme() {
	applyTheme(getStoredTheme());
}
