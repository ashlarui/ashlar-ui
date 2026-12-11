import type { AstroComponentFactory } from "astro/runtime/server/index.js";

export type LegalFrontmatter = {
  title: string;
  description: string;
  /** ISO date the current version took effect, YYYY-MM-DD. */
  effective: string;
};
type LegalModule = { frontmatter: LegalFrontmatter; default: AstroComponentFactory };

const modules = import.meta.glob<LegalModule>("../content/legal/*.mdx", { eager: true });

export type LegalPage = LegalModule & { slug: string; href: string };

/** Legal pages in content/legal/*.mdx, served at /legal/<slug>/. */
export const legalPages: LegalPage[] = Object.entries(modules).map(([path, mod]) => {
  const slug = path.split("/").pop()!.replace(/\.mdx$/, "");
  return { ...mod, slug, href: `/legal/${slug}/` };
});
