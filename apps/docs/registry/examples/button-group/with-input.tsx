import { Button } from "@solid-ashlar/ui/components/button";
import { ButtonGroup, ButtonGroupText } from "@solid-ashlar/ui/components/button-group";
import { Input } from "@solid-ashlar/ui/components/input";

export default function ButtonGroupWithInput() {
  return (
    <ButtonGroup class="w-80 max-w-full">
      <ButtonGroupText>https://</ButtonGroupText>
      <Input aria-label="Domain" placeholder="example.com" />
      <Button>Check</Button>
    </ButtonGroup>
  );
}
