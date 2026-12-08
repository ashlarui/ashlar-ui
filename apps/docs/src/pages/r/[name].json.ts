import type { APIRoute } from "astro";
import registry from "../../../../../packages/registry/registry.json";
import { readSource } from "@/lib/source";

/**
 * Serves each registry item as shadcn registry-item JSON with file contents inlined, so
 * `shadcn add <site>/r/<name>.json` works. Workspace imports are rewritten to the consumer's `@/` alias,
 * and registry dependencies become absolute URLs on this site.
 */
type File = { path: string; type: string; target?: string };

const REWRITES: [RegExp, string][] = [
  [/(["'])\.\.\/lib\/(utils|motion)\1/g, '"@/lib/$2"'],
  [/(["'])\.\.\/\.\.\/lib\/(utils|motion)\1/g, '"@/lib/$2"'],
  [/(["'])@solid-ashlar\/core\/control-size\1/g, '"@/lib/control-size"'],
  [/(["'])\.\.\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@solid-ashlar\/ui\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@solid-ashlar\/ui\/components\/([\w-]+)\1/g, '"@/components/ui/$2"'],
];

const rewrite = (src: string) => REWRITES.reduce((s, [re, to]) => s.replace(re, to), src);
const base = new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href.replace(/\/$/, "");

export function getStaticPaths() {
  return [...registry.items.map((i) => ({ params: { name: i.name } })), { params: { name: "registry" } }];
}

export const GET: APIRoute = ({ params }) => {
  if (params.name === "registry") return Response.json(registry);
  const item = registry.items.find((i) => i.name === params.name)!;
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    registryDependencies: (("registryDependencies" in item ? item.registryDependencies : undefined) ?? []).map((d) => `${base}/r/${d}.json`),
    files: (item.files as File[]).map((f) => ({
      ...f,
      path: f.path.replace(/^packages\/(ui|core)\/src\//, "").replace(/^packages\/tokens\//, ""),
      content: rewrite(readSource(f.path)),
    })),
  });
};
