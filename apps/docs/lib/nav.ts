import { getGroups } from "./docs";
import { COMPONENTS_HREF, GUIDE_PAGES } from "./pages";

/** Sidebar groups: Getting started, then one group per component category. */
export function navGroups() {
  return [
    {
      title: "Getting started",
      links: [...GUIDE_PAGES.map((p) => ({ href: p.href, title: p.title })), { href: COMPONENTS_HREF, title: "All components" }],
    },
    ...getGroups().map((g) => ({
      title: g.category,
      links: g.items.map((i) => ({ href: `/docs/${i.name}/`, title: i.title })),
    })),
  ];
}
