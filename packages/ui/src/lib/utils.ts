import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The theme adds a 13px desktop type scale (text-ui-2xs … text-ui-lg) and concentric radius
// utilities. Teach tailwind-merge about them so `cn("text-ui", "text-muted-foreground")` keeps both.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["ui", "ui-lg", "ui-sm", "ui-xs", "ui-2xs"] }],
      rounded: [{ rounded: ["inner", "control", "control-md", "control-sm"] }],
      "rounded-t": [{ "rounded-t": ["inner"] }],
      "rounded-b": [{ "rounded-b": ["inner"] }],
      "rounded-s": [{ "rounded-s": ["inner"] }],
      "rounded-e": [{ "rounded-e": ["inner"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
