export const site = {
  name: "Patrick Obama",
  role: "Full-Stack Developer",
  bio: "Full-stack developer building secure, performant web applications with Next.js, NestJS, TanStack, TypeScript and PostgreSQL. I also work on infrastructure: Linux, Docker, self-hosting and backups, from my homelab to cloud and on-prem setups.",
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
  { href: "/blog", label: "blog", text: "notes and posts" },
  { href: "/contact", label: "contact", text: "ways to reach me" },
] as const;
