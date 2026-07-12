export interface PostBlock {
	type: 'p' | 'h2' | 'ul';
	text?: string;
	items?: string[];
}

export interface Post {
	slug: string;
	title: string;
	excerpt: string;
	date: string;
	dateISO: string;
	category: string;
	readTime: string;
	color: string;
	body: PostBlock[];
}

export const posts: Post[] = [
	{
		slug: 'why-indian-schools-need-one-erp',
		title: 'Why your school needs one ERP instead of five apps',
		excerpt:
			'Separate tools for fees, attendance, and messaging quietly cost schools hours every day. Here is what a single connected system changes.',
		date: 'June 12, 2026',
		dateISO: '2026-06-12',
		category: 'Guides',
		readTime: '5 min read',
		color: '#2563eb',
		body: [
			{ type: 'p', text: 'Most schools do not set out to use five different systems. It happens gradually — a fee app here, an attendance tool there, WhatsApp groups for notices, and spreadsheets to tie it all together.' },
			{ type: 'h2', text: 'The hidden cost of disconnected tools' },
			{ type: 'p', text: 'Every disconnected tool means the same data is entered more than once. A new admission is typed into the fee system, the attendance app, and a spreadsheet. Mistakes creep in, and reconciling them eats staff time.' },
			{ type: 'ul', items: ['Duplicate data entry across systems', 'No single source of truth for a student', 'Parents chasing information across channels', 'Reports stitched together by hand'] },
			{ type: 'h2', text: 'What changes with one connected platform' },
			{ type: 'p', text: 'When fees, attendance, exams, and communication share one database, a record entered once is available everywhere. Promote a student and their fees, class, and portal access move with them automatically.' },
			{ type: 'p', text: 'The result is fewer errors, less manual work, and parents who are informed without anyone lifting a finger.' },
		],
	},
	{
		slug: 'collecting-school-fees-online',
		title: 'A practical guide to collecting school fees online',
		excerpt:
			'Moving fee collection online is the fastest win for most schools. Here is how to roll it out without disrupting parents.',
		date: 'May 28, 2026',
		dateISO: '2026-05-28',
		category: 'Finance',
		readTime: '6 min read',
		color: '#10b981',
		body: [
			{ type: 'p', text: 'Online fee collection is usually the first thing schools digitise — and for good reason. It removes queues, cuts cash handling, and gives parents receipts instantly.' },
			{ type: 'h2', text: 'Start with a clean fee structure' },
			{ type: 'p', text: 'Before going online, define your fee heads, concessions, and due dates clearly for each class and session. A clean structure makes everything downstream — receipts, reminders, reports — accurate.' },
			{ type: 'h2', text: 'Communicate the change to parents' },
			{ type: 'ul', items: ['Send a notice explaining the new payment link', 'Keep an offline option for the first term', 'Enable automatic reminders for due dates'] },
			{ type: 'p', text: 'Within a term, most schools see the majority of parents paying online, with defaulter tracking happening automatically instead of through manual follow-up.' },
		],
	},
	{
		slug: 'getting-parents-to-use-the-app',
		title: 'Getting parents to actually use your school app',
		excerpt:
			'A parent portal only helps if parents log in. These onboarding tactics drive adoption from day one.',
		date: 'May 9, 2026',
		dateISO: '2026-05-09',
		category: 'Communication',
		readTime: '4 min read',
		color: '#f59e0b',
		body: [
			{ type: 'p', text: 'The best parent portal is useless if families never open it. Adoption is a rollout problem, not a technology problem.' },
			{ type: 'h2', text: 'Give parents a reason on day one' },
			{ type: 'p', text: 'Put something parents care about behind the login immediately — fee dues, daily attendance, or exam results. When the first login solves a real need, the habit forms.' },
			{ type: 'ul', items: ['Share credentials via WhatsApp, not paper', 'Route fee receipts only through the portal', 'Post results and notices there first'] },
			{ type: 'p', text: 'Within a few weeks, checking the app becomes routine — and your office phone gets a lot quieter.' },
		],
	},
];

export function getPost(slug: string) {
	return posts.find((p) => p.slug === slug);
}
