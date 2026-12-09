import { CommandCopy, CommandGroup } from "@solid-ashlar/ui/components/command-copy";

export default function CommandCopyDemo() {
  return (
    <div class="flex w-full max-w-md flex-col gap-4">
      <CommandCopy command="pnpm dlx shadcn@latest add @solid-ashlar/button" />
      <CommandGroup
        storageKey="package-manager"
        items={[
          { value: "pnpm", command: "pnpm add lenis" },
          { value: "npm", command: "npm install lenis" },
          { value: "yarn", command: "yarn add lenis" },
          { value: "bun", command: "bun add lenis" },
        ]}
      />
    </div>
  );
}
