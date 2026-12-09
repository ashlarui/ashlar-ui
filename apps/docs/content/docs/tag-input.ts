import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Several short free-form values in one field: emails to invite, keywords, domains.",
    "Lists people paste from elsewhere: commas, new lines (and spaces with `splitOnSpace`) split at once.",
  ],
  whenNotToUse: [
    "Picking from a known list: use MultiSelect, which suggests as you type.",
    "A single value: use Input.",
  ],
  accessibility: [
    "A real text input joined to its Field label; chips sit before it, each with a labelled remove button.",
    "Added and removed values are announced in a polite live region; a validation message sets `aria-invalid`.",
    "← from the start of the field walks the chips, so Tab still moves straight on to the next control.",
    "Backspace on an empty field marks the last chip, a second press removes it; Escape empties the text.",
  ],
  usage: {
    imports: `import { TagInput } from "@/components/ui/tag-input"`,
    code: `<TagInput aria-label="Keywords" value={tags()} onChange={setTags} />`,
  },
  examples: [{ id: "keywords", title: "Keywords" }],
  api: [
    {
      name: "TagInput",
      props: [
        { name: "value / defaultValue", type: "string[]", description: "The chips, controlled or initial." },
        { name: "onChange", type: "(tags: string[]) => void", description: "Called when a chip is added or removed." },
        { name: "validate", type: "(tag) => true | string", description: "A message keeps the text in the field and shows under it." },
        { name: "normalize", type: "(tag) => string", default: "trim", description: "Cleans a value first." },
        { name: "splitOnSpace", type: "boolean", default: "false", description: "Also split on spaces." },
        { name: "max", type: "number", description: "At most this many chips; shows a count." },
        { name: "avatar", type: "boolean", default: "false", description: "A first-letter circle on each chip." },
        { name: "name", type: "string", description: "One hidden input per chip." },
        { name: "labels", type: "object", description: "Remove button names and the announcements." },
      ],
    },
  ],
} satisfies ComponentDoc;
