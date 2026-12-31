// The order follows who the site is for: the work first, then what students use, then the reading.
// `y` is the star's height on the thread, in px, so the row reads as a constellation and not as a ruler.
export const LINKS = [
  { href: "/work", label: "Work", y: 0 },
  { href: "/roadmaps", label: "Roadmaps", y: 4 },
  { href: "/lab", label: "Lab", y: -1 },
  { href: "/notes", label: "Notes", y: 3 },
  { href: "/about", label: "About", y: 0 },
] as const;

export const isCurrent = (path: string, href: string) => path === href || path.startsWith(`${href}/`);
