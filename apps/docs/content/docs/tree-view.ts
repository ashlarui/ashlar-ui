import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Nested folders and files, or any hierarchy readers open level by level.",
  ],
  whenNotToUse: [
    "A flat list: use a list.",
    "Navigation between pages: use a sidebar.",
  ],
  accessibility: [
    "Follows the WAI-ARIA tree pattern: `tree`, `treeitem` and `group` with `aria-expanded` and `aria-level`.",
    "Up and Down move, Right opens or enters, Left closes or goes to the parent, Home and End jump, typing a letter finds a row.",
  ],
  usage: {
    imports: `import { TreeView, type TreeNode } from "@/components/ui/tree-view"`,
    code: `<TreeView aria-label="Files" items={items} defaultExpanded={["src"]} />`,
  },
  examples: [],
  api: [
    {
      name: "TreeView",
      props: [
        {
          name: "items",
          type: "TreeNode[]",
          required: true,
        },
        {
          name: "expanded",
          type: "string[]",
          description: "Controlled: the ids of the open branches.",
        },
        {
          name: "defaultExpanded",
          type: "string[]",
          description: "Uncontrolled: the branches open at the start.",
        },
        {
          name: "onExpandedChange",
          type: "(expanded: string[]) => void",
        },
        {
          name: "selected",
          type: "string | null",
          description:
            "Controlled: the id of the selected row, or null for none.",
        },
        {
          name: "defaultSelected",
          type: "string | null",
          description: "Uncontrolled: the row selected at the start.",
        },
        {
          name: "onSelect",
          type: "(id: string, node: TreeNode) => void",
          description: "A row was picked, by a click, Enter or Space.",
        },
        {
          name: "guides",
          type: "boolean",
          default: "true",
          description: "Thin vertical lines that show each level.",
        },
        {
          name: "emptyText",
          type: "string",
          default: '"Empty"',
          description: "Shown inside an open branch without children.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
