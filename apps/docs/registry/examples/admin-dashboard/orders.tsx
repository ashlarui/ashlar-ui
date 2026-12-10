import { AdminDashboard } from "@ashlar-ui/ui/components/admin-dashboard";

export default function AdminDashboardOrders() {
  return (
    <div class="h-[40rem] w-[76rem] max-w-full overflow-x-auto">
      <div class="h-full min-w-[44rem]">
        <AdminDashboard frame="window" defaultPage="orders" />
      </div>
    </div>
  );
}
