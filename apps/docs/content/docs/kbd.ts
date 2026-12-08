import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Kbd, KbdGroup } from "@/components/ui/kbd"`,
    code: `<KbdGroup>
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>`,
  },
  examples: [
    {
      id: "sizes",
      title: "Sizes",
    },
    {
      id: "in-button",
      title: "In a Button",
    },
  ],
  notes: [
    {
      title: "Tooltips",
      body: "`TooltipKbd` is a small `Kbd` on the tooltip's own fill, so shortcuts read the same in tooltips, menus and buttons.",
    },
  ],
  api: [
    {
      name: "Kbd",
      extends: "kbd",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          description: "Key height (16 / 20 / 24px).",
          default: `"default"`,
        },
      ],
    },
    {
      name: "KbdGroup",
      description: "Keys pressed together or in sequence.",
      extends: "kbd",
      props: [],
    },
  ],
} satisfies ComponentDoc;
