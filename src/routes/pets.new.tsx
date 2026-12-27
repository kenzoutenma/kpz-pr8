import { createFileRoute } from "@tanstack/react-router";
import { PetCreatePage } from "@/features/pets/pages/PetCreatePage";

export const Route = createFileRoute("/pets/new")({
	component: PetCreatePage,
});
