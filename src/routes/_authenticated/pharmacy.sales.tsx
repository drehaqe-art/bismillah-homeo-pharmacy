import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/pharmacy/sales")({
  component: () => <Outlet />,
});
