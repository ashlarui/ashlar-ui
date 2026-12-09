import { Button } from "@solid-ashlar/ui/components/button"
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@solid-ashlar/ui/components/bottom-sheet"

export default function BottomSheetSingleSnap() {
  return (
    <BottomSheet snapPoints={[0.4]}>
      <BottomSheetTrigger as={Button} variant="secondary">Share trip</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Share “Kyoto, November”</BottomSheetTitle>
          <BottomSheetDescription>Anyone with the link can view the itinerary.</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody class="text-muted-foreground">
          Bookings and prices stay private. Drag the handle down to dismiss.
        </BottomSheetBody>
        <BottomSheetFooter>
          <BottomSheetClose as={Button} class="w-full">Copy link</BottomSheetClose>
        </BottomSheetFooter>
      </BottomSheetContent>
    </BottomSheet>
  );
}
