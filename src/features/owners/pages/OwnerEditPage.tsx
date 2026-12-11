import { useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { useOwner, useUpdateOwner } from "@/features/owners/api";
import { OwnerForm } from "@/features/owners/components/OwnerForm";

export const OwnerEditPage = (): FunctionComponent => {
	const { ownerId } = useParams({ from: "/owners/$ownerId" });
	const id = Number(ownerId);
	const { data: owner, isLoading, isError } = useOwner(id);
	const updateOwnerMutation = useUpdateOwner();

	if (isLoading)
		return <div className="p-4 animate-pulse">Loading owner details...</div>;
	if (isError || !owner)
		return <div className="p-4">Owner not found or failed to load.</div>;

	return (
		<div className="p-4">
			<h1 className="text-2xl font-bold mb-4">Edit Owner: {owner.fullName}</h1>
			<OwnerForm
				error={updateOwnerMutation.error}
				isPending={updateOwnerMutation.isPending}
				submitLabel="Save Changes"
				defaultValues={{
					fullName: owner.fullName,
					phone: owner.phone,
					email: owner.email ?? "",
					address: owner.address ?? "",
				}}
				onSubmit={(data) => {
					updateOwnerMutation.mutate({ id, data });
				}}
			/>
		</div>
	);
};
