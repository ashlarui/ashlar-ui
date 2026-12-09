import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Verification and sign-in codes sent by email or SMS.",
    "Short PINs.",
  ],
  whenNotToUse: [
    "Passwords: use PasswordInput.",
    "Codes longer than about eight characters: use an Input.",
  ],
  accessibility: [
    "One real input sits over the slots, so paste, the platform's one-time-code autofill and screen readers see a single field.",
    "Name it with `aria-label` or a Field label; the number of slots is its `maxlength`.",
  ],
  usage: {
    imports: "import { InputOTP, InputOTPGroup, InputOTPSlot } from \"@/components/ui/input-otp\"",
    code: `<InputOTP maxLength={4}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
  </InputOTPGroup>
</InputOTP>`,
  },
  composition: `InputOTP
├── InputOTPGroup
│   └── InputOTPSlot
└── InputOTPSeparator`,
  examples: [
    {
      id: "invalid",
      title: "Invalid",
      description: "Inside an invalid Field.",
    },
  ],
  api: [
    {
      name: "InputOTP",
      extends: "OTPField.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/otp-field",
      props: [
        {
          name: "maxLength",
          type: "number",
          description: "Number of characters.",
        },
        {
          name: "value / defaultValue",
          type: "string",
        },
        {
          name: "onChange",
          type: "(value: string) => void",
        },
        {
          name: "onComplete",
          type: "(value: string) => void",
          description: "Called once every slot is filled.",
        },
        {
          name: "pattern",
          type: "string",
          default: "\"^\\\\d+$\"",
          description: "Allowed characters as a RegExp source.",
        },
        {
          name: "invalid",
          type: "boolean",
        },
        {
          name: "size",
          type: "\"xs\" | \"sm\" | \"default\" | \"lg\"",
        },
      ],
    },
    {
      name: "InputOTPSlot",
      props: [
        {
          name: "index",
          type: "number",
          description: "Which character it shows.",
        },
      ],
      dataAttributes: [
        {
          name: "data-active",
          description: "The slot the caret is in.",
        },
        {
          name: "data-filled",
          description: "Has a character.",
        },
      ],
    },
    {
      name: "InputOTPGroup",
      extends: "div",
      props: [],
    },
    {
      name: "InputOTPSeparator",
      extends: "div",
      props: [],
    },
  ],
} satisfies ComponentDoc;
