import { CheckIcon } from "@solid-ashlar/ui/icons"
import { Button } from "@solid-ashlar/ui/components/button"
import { Menu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from "@solid-ashlar/ui/components/menu"

export default function MenuInset() {
  return (
    <Menu>
      <MenuTrigger as={Button} variant="secondary">Workspace</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel inset>Switch workspace</MenuLabel>
          <MenuItem>
            <CheckIcon />
            Northwind
          </MenuItem>
          <MenuItem inset>Acme</MenuItem>
          <MenuItem inset>Personal</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem inset>Create workspace…</MenuItem>
      </MenuContent>
    </Menu>
  );
}
