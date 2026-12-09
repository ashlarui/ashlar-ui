import { Button } from "@solid-ashlar/ui/components/button"
import { Toaster, toast } from "@solid-ashlar/ui/components/toast"

export default function ToastWithAction() {
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast("3 emails archived", {
            description: "They’re in All mail if you need them.",
            action: { label: "Undo", onClick: () => toast.success("Moved back to Inbox") },
          })
        }
      >
        Archive selected
      </Button>
      <Toaster />
    </>
  );
}
