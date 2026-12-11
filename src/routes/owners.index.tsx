import { createFileRoute } from "@tanstack/react-router";
import { OwnersListPage } from "@/features/owners/pages/OwnersListPage";

export const Route = createFileRoute("/owners/")({
	component: OwnersListPage,
});
