import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Button } from "@/components/ui/button"`,
    code: `<Button>Save changes</Button>
<Button variant="secondary">Cancel</Button>`,
  },
  examples: [
    { id: "variants", title: "Variants", description: "One primary action per view; secondary and ghost for the rest." },
    { id: "sizes", title: "Sizes", description: "A `ControlSizeContext` sizes a whole row." },
    { id: "with-icon", title: "With icon", description: "Icon buttons need an `aria-label`." },
  ],
  notes: [
    { title: "Density", body: "Native desktop density: 32px by default with a 13px label. Hover changes only the fill, and buttons do not shrink when pressed." },
    { title: "Primary", body: "The default variant follows the accent. Under the neutral accent it is near-black in light mode and near-white in dark mode." },
  ],
  api: [
    {
      name: "Button",
      extends: "button",
      props: [
        { name: "variant", type: `"default" | "secondary" | "outline" | "ghost" | "destructive" | "link" | "inverse" | "glass"`, default: `"default"`, description: "Visual weight. `inverse` and `glass` are for calls to action on pictures and tinted sections." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg" | "xl" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"`, default: `"default"`, description: "Height 24 / 28 / 32 / 36 / 44px. Inherits the nearest `ControlSizeContext` unless set." },
        { name: "type", type: `"button" | "submit" | "reset"`, default: `"button"`, description: "Defaults to `button`, so it never submits a form by accident." },
      ],
      dataAttributes: [
        { name: "data-variant", description: "The resolved variant." },
        { name: "data-size", description: "The resolved size, including an inherited one." },
      ],
    },
  ],
} satisfies ComponentDoc;
