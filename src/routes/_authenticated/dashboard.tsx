import { createFileRoute } from "@tanstack/react-router";
import { SubscriberDashboard } from "@/components/dashboard/subscriber-dashboard";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Central do Assinante | Turbo Filmes" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  return <SubscriberDashboard />;
}