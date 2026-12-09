import { createSignal } from "solid-js"
import { SearchButton } from "@solid-ashlar/ui/components/search-button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@solid-ashlar/ui/components/dialog"
import { Input } from "@solid-ashlar/ui/components/input"

export default function SearchButtonDemo() {
  const [open, setOpen] = createSignal(false)
  const label = "Search documentation"
  return (
    <>
      <SearchButton label={label} onClick={() => setOpen(true)} />
      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
          </DialogHeader>
          <Input aria-label={label} placeholder={label} />
        </DialogContent>
      </Dialog>
    </>
  );
}
