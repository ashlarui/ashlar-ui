import { Card, CardFooter, CardPanel } from "@solid-ashlar/ui/components/card"

export default function CardInsetCode() {
  return (
    <Card variant="inset" class="w-full max-w-sm">
      <CardFooter class="justify-between py-2">
        <span class="font-mono text-xs text-muted-foreground">terminal</span>
        <span class="text-xs text-muted-foreground">pnpm</span>
      </CardFooter>
      <CardPanel class="px-4 font-mono text-xs">
        pnpm dlx shadcn@latest add https://sinhong2011.github.io/r/card.json
      </CardPanel>
    </Card>
  );
}
