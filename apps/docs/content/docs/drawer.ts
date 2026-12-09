import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Settings, details or navigation that sit beside the page without leaving it.",
    "A long form or list that needs more room than a popover.",
  ],
  whenNotToUse: [
    "A short question: use Alert Dialog.",
    "Content anchored to the bottom on phones: use Bottom Sheet.",
    "A few fields next to a button: use Popover.",
  ],
  accessibility: [
    "The panel is a modal `dialog` named by `DrawerTitle`; focus is trapped inside.",
    "Esc, a backdrop press or a swipe back toward the edge closes it; focus returns to the trigger.",
    `The close button is labelled "Close" (set \`closeLabel\` to translate).`,
  ],
  usage: {
    imports: `import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"`,
    code: `<Drawer side="right">
  <DrawerTrigger as={Button} variant="secondary">Open</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Settings</DrawerTitle>
    </DrawerHeader>
    <DrawerBody>…</DrawerBody>
  </DrawerContent>
</Drawer>`,
  },
  composition: `Drawer
├── DrawerTrigger
└── DrawerContent
    ├── DrawerHeader
    │   ├── DrawerTitle
    │   └── DrawerDescription
    ├── DrawerBody
    └── DrawerFooter
        └── DrawerClose`,
  examples: [
    {
      id: "navigation",
      title: "Navigation",
    },
    {
      id: "controlled",
      title: "Controlled",
    },
    {
      id: "no-close-button",
      title: "Without Close Button",
    },
    {
      id: "scrolling",
      title: "Scrolling Body",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "The panel slides in from its edge and follows the pointer while dragged; the backdrop fades with it. With reduced motion it appears at once.",
    },
  ],
  api: [
    {
      name: "Drawer",
      description: "Root.",
      extends: "Drawer.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/drawer",
      props: [
        {
          name: "open",
          type: "boolean",
          description: "Controlled open state.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Initial state when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when it opens or closes.",
        },
        {
          name: "side",
          type: `"left" | "right"`,
          default: `"right"`,
        },
      ],
    },
    {
      name: "DrawerTrigger",
      extends: "Drawer.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/drawer",
      props: [],
    },
    {
      name: "DrawerContent",
      description: "Portal, backdrop and an inset panel up to 24rem wide.",
      extends: "Drawer.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/drawer",
      props: [
        {
          name: "showClose",
          type: "boolean",
          default: "true",
        },
        {
          name: "closeLabel",
          type: "string",
          default: `"Close"`,
        },
      ],
      dataAttributes: [
        {
          name: "data-side",
          description: "The edge it comes from.",
        },
        {
          name: "data-opening",
          description: "Present while opening.",
        },
        {
          name: "data-closing",
          description: "Present while closing.",
        },
      ],
    },
    {
      name: "DrawerHeader",
      extends: "div",
      props: [],
    },
    {
      name: "DrawerBody",
      description: "Scrolls when the content is taller than the panel.",
      extends: "div",
      props: [],
    },
    {
      name: "DrawerFooter",
      extends: "div",
      props: [],
    },
    {
      name: "DrawerTitle",
      extends: "Drawer.Title",
      extendsHref: "https://kobalte.dev/docs/core/components/drawer",
      props: [],
    },
    {
      name: "DrawerDescription",
      extends: "Drawer.Description",
      extendsHref: "https://kobalte.dev/docs/core/components/drawer",
      props: [],
    },
    {
      name: "DrawerClose",
      extends: "Drawer.CloseButton",
      extendsHref: "https://kobalte.dev/docs/core/components/drawer",
      props: [],
    },
  ],
} satisfies ComponentDoc;
