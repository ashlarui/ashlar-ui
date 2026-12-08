import { getGroups } from "./docs";
import { guides } from "./guides";

export type NavLink = { href: string; title: string };
export type NavCategory = { title: string; links: NavLink[] };

/** Sidebar: "Getting started" guides, then "Components" with one collapsible group per category. */
export function sidebar() {
  return {
    guides: guides.filter((g) => g.slug !== "changelog").map((g) => ({ href: g.href, title: g.frontmatter.title })),
    categories: getGroups().map((g) => ({
      title: g.category,
      links: g.items.map((i) => ({ href: `/docs/${i.name}/`, title: i.title })),
    })) as NavCategory[],
  };
}

/** Flat groups for the mobile sheet. */
export function navGroups() {
  const s = sidebar();
  return [
    { title: "Getting started", links: [...s.guides, { href: "/docs/components/", title: "All components" }, { href: "/docs/changelog/", title: "Changelog" }] },
    ...s.categories,
  ];
}
