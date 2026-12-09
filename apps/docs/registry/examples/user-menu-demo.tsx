import { LogOutIcon, SettingsIcon, UserIcon } from "@solid-ashlar/ui/icons";
import { NavMenuGroup, NavMenuItem, NavMenuSeparator } from "@solid-ashlar/ui/lib/nav-menu";
import { UserMenu } from "@solid-ashlar/ui/components/user-menu";

export default function UserMenuDemo() {
  return (
    <div class="w-60 frame-3xl frame-p-2 bg-shell">
      <UserMenu name="Dana Chen" email="dana@northwind.dev" side="bottom">
        <NavMenuGroup>
          <NavMenuItem>
            <UserIcon />
            Profile
          </NavMenuItem>
          <NavMenuItem>
            <SettingsIcon />
            Settings
          </NavMenuItem>
        </NavMenuGroup>
        <NavMenuSeparator />
        <NavMenuItem variant="destructive">
          <LogOutIcon class="rtl:-scale-x-100" />
          Sign out
        </NavMenuItem>
      </UserMenu>
    </div>
  );
}
