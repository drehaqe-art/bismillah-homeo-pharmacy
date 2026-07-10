import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/repertory/")({
  beforeLoad: () => {
    throw redirect({ to: "/repertory/kent" });
  },
});
