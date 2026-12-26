import type { FunctionComponent } from "@/common/types";
import { useCreatePet } from "@/features/pets/api";
import { PetForm } from "@/features/pets/components/PetForm";

export const PetCreatePage = (): FunctionComponent => {
	const createPetMutation = useCreatePet();

	return (
		<div className="p-4">
			<h1 className="text-2xl font-bold mb-4">New Pet</h1>
			<PetForm
				error={createPetMutation.error}
				isPending={createPetMutation.isPending}
				submitLabel="Create Pet"
				onSubmit={(data) => {
					createPetMutation.mutate(data);
				}}
			/>
		</div>
	);
};
