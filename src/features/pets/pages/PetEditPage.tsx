import { useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { usePet, useUpdatePet } from "@/features/pets/api";
import { PetForm } from "@/features/pets/components/PetForm";

export const PetEditPage = (): FunctionComponent => {
	const { petId } = useParams({ from: "/pets/$petId" });
	const id = Number(petId);
	const { data: pet, isLoading, isError } = usePet(id);
	const updatePetMutation = useUpdatePet();

	if (isLoading)
		return <div className="p-4 animate-pulse">Loading pet details...</div>;
	if (isError || !pet)
		return <div className="p-4">Pet not found or failed to load.</div>;

	return (
		<div className="p-4">
			<h1 className="text-2xl font-bold mb-4">Edit Pet: {pet.name}</h1>
			<PetForm
				error={updatePetMutation.error}
				isPending={updatePetMutation.isPending}
				submitLabel="Save Changes"
				defaultValues={{
					name: pet.name,
					species: pet.species,
					breed: pet.breed ?? "",
					birthDate: pet.birthDate ?? "",
					sex: pet.sex,
					chipNumber: pet.chipNumber ?? "",
					ownerId: pet.owner?.id,
				}}
				onSubmit={(data) => {
					updatePetMutation.mutate({ id, data });
				}}
			/>
		</div>
	);
};
