import { createFileRoute } from "@tanstack/react-router";
import { OwnerEditPage } from "@/features/owners/pages/OwnerEditPage";

export const Route = createFileRoute("/owners/$ownerId")({
	component: OwnerEditPage,
});
