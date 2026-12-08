import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Separator } from "@/components/ui/separator"`,
    code: `<Separator />
<Separator orientation="vertical" />`,
  },
  examples: [
    {
      id: "list",
      title: "List",
    },
  ],
  api: [
    {
      name: "Separator",
      extends: "Separator",
      extendsHref: "https://kobalte.dev/docs/core/components/separator",
      props: [
        {
          name: "orientation",
          type: `"horizontal" | "vertical"`,
          description: "A vertical one stretches to its row's height.",
          default: `"horizontal"`,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
