import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"`,
    code: `<Dialog>
  <DialogTrigger as={Button} variant="secondary">Open</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Archive project?</DialogTitle>
      <DialogDescription>You can restore it from Settings.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose as={Button} variant="secondary">Cancel</DialogClose>
      <DialogClose as={Button}>Archive</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
  },
  composition: `Dialog
├── DialogTrigger
└── DialogContent
    ├── DialogHeader
    │   ├── DialogTitle
    │   └── DialogDescription
    └── DialogFooter
        └── DialogClose`,
  examples: [
    {
      id: "destructive",
      title: "Destructive",
    },
    {
      id: "with-form",
      title: "With Form",
    },
    {
      id: "no-close-button",
      title: "No Close Button",
    },
    {
      id: "long-content",
      title: "Long Content",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "The backdrop fades and the popup scales from 96% and rises 8px over 250ms; it scales back down as it closes. With reduced motion it only fades.",
    },
    {
      title: "Accessibility",
      body: "Focus is trapped inside the popup and returns to the trigger on close. `Esc` and a backdrop click close it. `DialogTitle` and `DialogDescription` label the dialog.",
    },
  ],
  api: [
    {
      name: "Dialog",
      description: "Re-export of the primitive root.",
      extends: "Dialog.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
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
          type: "(open: boolean, eventDetails) => void",
          description: "Called when the dialog opens or closes.",
        },
      ],
    },
    {
      name: "DialogTrigger",
      description:
        "Re-export. Pass `as={Button}` to make a Button the trigger.",
      extends: "Dialog.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "DialogContent",
      description:
        "Portal, backdrop and centred popup (max-width 28rem, max-height the viewport minus 1rem each side). Taller content scrolls inside it with `overscroll-contain`, so the page doesn't scroll.",
      extends: "Dialog.Popup",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [
        {
          name: "showClose",
          type: "boolean",
          default: "true",
          description:
            "Render the close button. It stays pinned while long content scrolls and comes last in the focus order.",
        },
        {
          name: "size",
          type: `"sm" | "md" | "lg"`,
          default: `"md"`,
          description: "Width: 24rem, 28rem or 45rem, never wider than the window.",
        },
        {
          name: "closeOnBackdrop",
          type: "boolean",
          default: "true",
          description: "A press on the backdrop closes it. Set false for forms that would lose input.",
        },
      ],
      dataAttributes: [
        {
          name: "data-starting-style",
          description: "Present while opening (scaled down, transparent).",
        },
        {
          name: "data-ending-style",
          description: "Present while closing.",
        },
      ],
    },
    {
      name: "DialogHeader",
      description:
        "Stacks title and description, with right padding to clear the close button.",
      extends: "div",
      props: [],
    },
    {
      name: "DialogFooter",
      description: "Right-aligned action row.",
      extends: "div",
      props: [],
    },
    {
      name: "DialogTitle",
      extends: "Dialog.Title",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "DialogDescription",
      extends: "Dialog.Description",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "DialogClose",
      description: "Re-export. Closes the dialog when pressed.",
      extends: "Dialog.Close",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
  ],
} satisfies ComponentDoc;
