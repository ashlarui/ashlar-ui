import { BellIcon } from "@solid-ashlar/ui/icons"
import { Button } from "@solid-ashlar/ui/components/button"
import {
  MorphPopover,
  MorphPopoverClose,
  MorphPopoverCloseButton,
  MorphPopoverContent,
  MorphPopoverDescription,
  MorphPopoverFooter,
  MorphPopoverHeader,
  MorphPopoverTitle,
  MorphPopoverTrigger,
} from "@solid-ashlar/ui/components/popover-morph"
import { Switch } from "@solid-ashlar/ui/components/switch"
import { Label } from "@solid-ashlar/ui/components/label"

export default function PopoverMorphDemo() {
  return (
    <MorphPopover>
      <MorphPopoverTrigger>
        <BellIcon />
        Alerts
      </MorphPopoverTrigger>
      <MorphPopoverContent>
        <MorphPopoverCloseButton />
        <MorphPopoverHeader>
          <MorphPopoverTitle>Deploy alerts</MorphPopoverTitle>
          <MorphPopoverDescription>Choose what pings you when a build ships.</MorphPopoverDescription>
        </MorphPopoverHeader>
        <div class="flex flex-col gap-2.5">
          <Label class="justify-between">
            Failed builds
            <Switch defaultChecked />
          </Label>
          <Label class="justify-between">
            Production deploys
            <Switch defaultChecked />
          </Label>
          <Label class="justify-between">
            Preview links
            <Switch />
          </Label>
        </div>
        <MorphPopoverFooter>
          <MorphPopoverClose as={Button} size="sm">Done</MorphPopoverClose>
        </MorphPopoverFooter>
      </MorphPopoverContent>
    </MorphPopover>
  );
}
