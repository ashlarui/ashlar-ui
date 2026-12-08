import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Any password or secret people type and may want to check before submitting.",
  ],
  whenNotToUse: [
    "Read-only keys and tokens: use an InputGroup with a copy button.",
    "One-time codes: use InputOTP.",
  ],
  accessibility: [
    "The reveal button is a toggle (`aria-pressed`) named “Show password” / “Hide password”.",
    "Revealing changes the input type only; focus stays in the field.",
  ],
  usage: {
    imports: "import { PasswordInput } from \"@/components/ui/password-input\"",
    code: "<PasswordInput autocomplete=\"current-password\" />",
  },
  examples: [
    {
      id: "sizes",
      title: "Sizes",
    },
  ],
  api: [
    {
      name: "PasswordInput",
      extends: "Input",
      props: [
        {
          name: "revealed / defaultRevealed",
          type: "boolean",
          description: "Shows the password as text.",
        },
        {
          name: "onRevealedChange",
          type: "(revealed: boolean) => void",
        },
        {
          name: "labels",
          type: "{ show?: string; hide?: string }",
          description: "Names of the reveal button.",
        },
        {
          name: "size",
          type: "\"xs\" | \"sm\" | \"default\" | \"lg\"",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
