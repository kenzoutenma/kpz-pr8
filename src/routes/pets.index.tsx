import { createFileRoute } from "@tanstack/react-router";
import { PetsListPage } from "@/features/pets/pages/PetsListPage";

export const Route = createFileRoute("/pets/")({
	component: PetsListPage,
});
