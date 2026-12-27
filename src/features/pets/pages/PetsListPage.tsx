import { Link } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { getApiErrorMessage } from "@/lib/axios";
import { useDeletePet, usePets } from "@/features/pets/api";

export const PetsListPage = (): FunctionComponent => {
	const { data: pets, isLoading, isError, error } = usePets();
	const deletePetMutation = useDeletePet();

	const handleDelete = (id: number): void => {
		if (window.confirm("Are you sure you want to delete this pet?")) {
			deletePetMutation.mutate(id);
		}
	};

	if (isLoading) return <div className="p-4 animate-pulse">Loading pets...</div>;

	if (isError)
		return (
			<div className="p-4 text-red-600">
				Error loading pets: {getApiErrorMessage(error)}
			</div>
		);

	return (
		<div className="p-4">
			<div className="flex justify-between items-center mb-4">
				<h1 className="text-2xl font-bold">Pets</h1>
				<Link
					className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
					to="/pets/new"
				>
					Create New Pet
				</Link>
			</div>

			{deletePetMutation.isError && (
				<p className="text-red-600 mb-2">
					{getApiErrorMessage(deletePetMutation.error)}
				</p>
			)}

			<table className="min-w-full bg-white">
				<thead>
					<tr>
						<th className="py-2 px-4 border-b text-left">Name</th>
						<th className="py-2 px-4 border-b text-left">Species</th>
						<th className="py-2 px-4 border-b text-left">Breed</th>
						<th className="py-2 px-4 border-b">Sex</th>
						<th className="py-2 px-4 border-b text-left">Owner</th>
						<th className="py-2 px-4 border-b">Actions</th>
					</tr>
				</thead>
				<tbody>
					{pets?.map((pet) => (
						<tr key={pet.id}>
							<td className="py-2 px-4 border-b">{pet.name}</td>
							<td className="py-2 px-4 border-b">{pet.species}</td>
							<td className="py-2 px-4 border-b">{pet.breed ?? "—"}</td>
							<td className="py-2 px-4 border-b text-center">{pet.sex}</td>
							<td className="py-2 px-4 border-b">
								{pet.owner ? (
									<Link
										className="text-indigo-600 hover:text-indigo-900"
										params={{ ownerId: String(pet.owner.id) }}
										to="/owners/$ownerId"
									>
										{pet.owner.fullName}
									</Link>
								) : (
									"—"
								)}
							</td>
							<td className="py-2 px-4 border-b text-center">
								<Link
									className="text-indigo-600 hover:text-indigo-900 mr-4"
									params={{ petId: String(pet.id) }}
									to="/pets/$petId"
								>
									Edit
								</Link>
								<button
									className="text-red-600 hover:text-red-900 disabled:opacity-50 hover:cursor-pointer"
									disabled={deletePetMutation.isPending}
									type="button"
									onClick={() => {
										handleDelete(pet.id);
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
