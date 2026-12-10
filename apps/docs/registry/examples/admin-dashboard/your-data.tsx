import { AdminOverview, sampleData } from "@ashlar-ui/ui/components/admin-dashboard";

// Each page is exported on its own: drop the Overview into your own shell and feed it your data.
const data = sampleData(new Date(2026, 11, 10));

export default function AdminDashboardYourData() {
  return (
    <div class="w-full rounded-xl bg-background">
      <AdminOverview data={data} />
    </div>
  );
}
