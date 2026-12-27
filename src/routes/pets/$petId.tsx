import { createFileRoute } from "@tanstack/react-router";
import { PetEditPage } from "@/features/pets/pages/PetEditPage";

export const Route = createFileRoute("/pets/$petId")({
	component: PetEditPage,
});
