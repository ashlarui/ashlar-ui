import type { Component } from "solid-js";

/**
 * Every demo in registry/examples, keyed "<name>" for the main demo (<name>-demo.tsx)
 * and "<name>/<id>" for named examples. Eager so pages render demos on the server.
 * shortcut: eager glob bundles every demo into each island; switch to lazy imports past ~40 components.
 */
const modules = import.meta.glob<Component>("../../registry/examples/**/*.tsx", { eager: true, import: "default" });

export const demos: Record<string, Component> = Object.fromEntries(
  Object.entries(modules).map(([path, mod]) => {
    const key = path
      .replace("../../registry/examples/", "")
      .replace(/\.tsx$/, "")
      .replace(/-demo$/, "");
    return [key, mod];
  }),
);
