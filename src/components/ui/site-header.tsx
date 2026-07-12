import { BookOpen, CreditCard, Home, Sparkles, Users } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { NavBar, type NavItem } from './tubelight-navbar';
import { ThemeProvider } from './theme-provider';
import { ThemeToggle } from './theme-toggle';

const navItems: NavItem[] = [
	{ name: 'Home', url: '/', icon: Home },
	{ name: 'Features', url: '/features', icon: Sparkles },
	{ name: 'Pricing', url: '/pricing', icon: CreditCard },
	{ name: 'About', url: '/about', icon: Users },
	{ name: 'Blog', url: '/blog', icon: BookOpen },
];

export function SiteHeader() {
	return (
		<ThemeProvider>
			<header
				id="site-header"
				className="fixed top-0 right-0 left-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4"
				style={{ viewTransitionName: 'site-header' }}
			>
				<div
					id="site-header-bar"
					className="mx-auto flex max-w-6xl min-w-0 items-center gap-2 rounded-full border border-transparent bg-white/75 px-2.5 py-2 backdrop-blur-xl transition-all duration-500 dark:bg-gray-900/75 sm:gap-4 sm:px-4 sm:py-2.5"
				>
					{/* Logo */}
					<a href="/" className="group flex min-w-0 shrink items-center gap-2">
						<span className="relative flex h-7 w-7 shrink-0 items-center justify-center sm:h-8 sm:w-8">
							<img
								src={siteConfig.logoLight}
								alt={siteConfig.name}
								className="max-h-full max-w-full border-0 bg-transparent object-contain transition-transform duration-300 group-hover:scale-105 dark:hidden"
								width={32}
								height={32}
							/>
							<img
								src={siteConfig.logoDark}
								alt={siteConfig.name}
								className="hidden max-h-full max-w-full border-0 bg-transparent object-contain transition-transform duration-300 group-hover:scale-105 dark:block"
								width={32}
								height={32}
							/>
						</span>
						<span className="hidden truncate text-sm font-bold tracking-tight text-foreground sm:block">
							{siteConfig.name}
						</span>
					</a>

					{/* Center nav — desktop only, same row */}
					<div className="hidden min-w-0 flex-1 justify-center lg:flex">
						<NavBar items={navItems} variant="inline" />
					</div>

					{/* Actions */}
					<div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
						<ThemeToggle />
						<a
							href={siteConfig.loginUrl}
							className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:text-brand sm:inline-flex"
						>
							Login
						</a>
						<a href="/contact" className="btn-primary px-3 py-1.5 text-xs sm:px-5 sm:py-2 sm:text-sm">
							<span className="sm:hidden">Demo</span>
							<span className="hidden sm:inline">Request Demo</span>
						</a>
					</div>
				</div>
			</header>

			{/* Mobile bottom dock */}
			<NavBar items={navItems} variant="bottom" />
		</ThemeProvider>
	);
}
