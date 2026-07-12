const appBase = import.meta.env.PUBLIC_APP_URL ?? '';

export const siteConfig = {
	name: 'youreasyschool',
	productName: 'youreasyschool',
	company: 'Runtimux Labs',
	domain: 'youreasyschool.com',
	logoLight: '/logo-transparent.png',
	logoDark: '/logo-dark-transparent.png',
	dashboardLight: '/images/dashboard-light.png',
	dashboardDark: '/images/dashboard-dark.png',
	appUrl: appBase,
	loginUrl: `${appBase}/admin/login`,
	contactEmail: 'hello@youreasyschool.com',
	whatsapp: '919876543210',
	whatsappDisplay: '+91 98765 43210',
} as const;
