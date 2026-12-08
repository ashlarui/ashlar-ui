import { Button } from "@solid-ashlar/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@solid-ashlar/ui/components/tooltip"

const aligns = ["start", "center", "end"] as const

export default function TooltipAlign() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      {aligns.map((align) => (
        <Tooltip side="bottom" align={align}>
          <TooltipTrigger as={Button} variant="secondary">Align {align}</TooltipTrigger>
          <TooltipContent>
            Lined up with the {align} edge
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
