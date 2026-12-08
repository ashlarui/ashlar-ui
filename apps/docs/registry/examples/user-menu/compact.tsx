import { LogOutIcon } from "@solid-ashlar/ui/icons";
import { NavMenuItem } from "@solid-ashlar/ui/lib/nav-menu";
import { UserMenu } from "@solid-ashlar/ui/components/user-menu";

export default function UserMenuCompact() {
  return (
    <UserMenu name="Kenji Sato" email="kenji@northwind.dev" variant="compact" side="bottom" align="end">
      <NavMenuItem variant="destructive">
        <LogOutIcon class="rtl:-scale-x-100" />
        Sign out
      </NavMenuItem>
    </UserMenu>
  );
}
