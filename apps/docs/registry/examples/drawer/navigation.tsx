import { For, createSignal } from "solid-js"
import { CalendarDaysIcon, FolderIcon, HomeIcon, InboxIcon, MenuIcon, SettingsIcon } from "@solid-ashlar/ui/icons"
import { Button } from "@solid-ashlar/ui/components/button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@solid-ashlar/ui/components/drawer"

const links = [
  { label: "Home", icon: HomeIcon },
  { label: "Inbox", icon: InboxIcon },
  { label: "Calendar", icon: CalendarDaysIcon },
  { label: "Projects", icon: FolderIcon },
  { label: "Settings", icon: SettingsIcon },
]

export default function DrawerNavigation() {
  const [current, setCurrent] = createSignal("Home")

  return (
    <Drawer side="left">
      <DrawerTrigger as={Button} variant="secondary" size="icon" aria-label="Open menu">
        <MenuIcon />
      </DrawerTrigger>
      <DrawerContent class="w-72">
        <DrawerHeader>
          <DrawerTitle>Workspace</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <nav class="flex flex-col gap-0.5">
            <For each={links}>{(link) => (
              <DrawerClose
                onClick={() => setCurrent(link.label)}
                aria-current={current() === link.label ? "page" : undefined}
                as={Button} variant={current() === link.label ? "secondary" : "ghost"} class="w-full justify-start"
              >
                <link.icon data-icon="inline-start" />
                {link.label}
              </DrawerClose>
            )}</For>
          </nav>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
