import { Button } from "@solid-ashlar/ui/components/button";
import { ButtonGroup } from "@solid-ashlar/ui/components/button-group";
import { MinusIcon, PlusIcon } from "@solid-ashlar/ui/icons";

export default function ButtonGroupVertical() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Zoom">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <PlusIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <MinusIcon />
      </Button>
    </ButtonGroup>
  );
}
