import type { FunctionComponent } from "@/common/types";
import { useCreateOwner } from "@/features/owners/api";
import { OwnerForm } from "@/features/owners/components/OwnerForm";

export const OwnerCreatePage = (): FunctionComponent => {
	const createOwnerMutation = useCreateOwner();

	return (
		<div className="p-4">
			<h1 className="text-2xl font-bold mb-4">New Owner</h1>
			<OwnerForm
				error={createOwnerMutation.error}
				isPending={createOwnerMutation.isPending}
				submitLabel="Create Owner"
				onSubmit={(data) => {
					createOwnerMutation.mutate(data);
				}}
			/>
		</div>
	);
};
