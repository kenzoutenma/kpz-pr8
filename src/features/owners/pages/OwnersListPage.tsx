import { Link } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { getApiErrorMessage } from "@/lib/axios";
import { useDeleteOwner, useOwners } from "@/features/owners/api";

export const OwnersListPage = (): FunctionComponent => {
	const { data: owners, isLoading, isError, error } = useOwners();
	const deleteOwnerMutation = useDeleteOwner();

	const handleDelete = (id: number): void => {
		if (
			window.confirm(
				"Are you sure you want to delete this owner? Their pets are deleted too."
			)
		) {
			deleteOwnerMutation.mutate(id);
		}
	};

	if (isLoading)
		return <div className="p-4 animate-pulse">Loading owners...</div>;

	if (isError)
		return (
			<div className="p-4 text-red-600">
				Error loading owners: {getApiErrorMessage(error)}
			</div>
		);

	return (
		<div className="p-4">
			<div className="flex justify-between items-center mb-4">
				<h1 className="text-2xl font-bold">Owners</h1>
				<Link
					className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
					to="/owners/new"
				>
					Create New Owner
				</Link>
			</div>

			{deleteOwnerMutation.isError && (
				<p className="text-red-600 mb-2">
					{getApiErrorMessage(deleteOwnerMutation.error)}
				</p>
			)}

			<table className="min-w-full bg-white">
				<thead>
					<tr>
						<th className="py-2 px-4 border-b text-left">Full name</th>
						<th className="py-2 px-4 border-b text-left">Phone</th>
						<th className="py-2 px-4 border-b text-left">Email</th>
						<th className="py-2 px-4 border-b">Pets</th>
						<th className="py-2 px-4 border-b">Actions</th>
					</tr>
				</thead>
				<tbody>
					{owners?.map((owner) => (
						<tr key={owner.id}>
							<td className="py-2 px-4 border-b">{owner.fullName}</td>
							<td className="py-2 px-4 border-b">{owner.phone}</td>
							<td className="py-2 px-4 border-b">{owner.email ?? "—"}</td>
							<td className="py-2 px-4 border-b text-center">
								{owner.pets?.length ?? 0}
							</td>
							<td className="py-2 px-4 border-b text-center">
								<Link
									className="text-indigo-600 hover:text-indigo-900 mr-4"
									params={{ ownerId: String(owner.id) }}
									to="/owners/$ownerId"
								>
									Edit
								</Link>
								<button
									className="text-red-600 hover:text-red-900 disabled:opacity-50 hover:cursor-pointer"
									disabled={deleteOwnerMutation.isPending}
									type="button"
									onClick={() => {
										handleDelete(owner.id);
									}}
								>
									Delete
								</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
