import { Button } from "@solid-ashlar/ui/components/button";
import { ButtonGroup } from "@solid-ashlar/ui/components/button-group";
import { ChevronLeftIcon, ChevronRightIcon } from "@solid-ashlar/ui/icons";

export default function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="Pagination">
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="Previous page">
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next page">
          <ChevronRightIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Today</Button>
        <Button variant="outline">Week</Button>
        <Button variant="outline">Month</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
