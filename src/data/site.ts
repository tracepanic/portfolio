export const site = {
	name: "Patrick Obama",
	role: "Frontend & Docs Engineer",
	bio: "Frontend & docs engineer. I build web apps with React, TanStack and TypeScript, and write the docs that explain them.",
	current: {
		role: "Frontend & Docs Engineer",
		company: "Plakar",
		url: "https://plakar.io",
	},
	url: "https://tracepanic.com",
	email: "patrickobamascript@gmail.com",
	github: "https://github.com/tracepanic",
	githubHandle: "tracepanic",
	linkedin: "https://www.linkedin.com/in/patrick-obama-8269152bb",
	linkedinHandle: "in/patrick-obama-8269152bb",
} as const;

export const nav = [
	{ href: "/projects", label: "projects", text: "things I've built" },
	{ href: "/work", label: "work", text: "where I've worked" },
	{ href: "/stack", label: "stack", text: "tools and tech I use" },
	{ href: "/writing", label: "writing", text: "notes and posts" },
	{ href: "/contact", label: "contact", text: "ways to reach me" },
] as const;
