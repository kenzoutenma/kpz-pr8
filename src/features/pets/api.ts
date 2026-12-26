import {
	type UseMutationResult,
	type UseQueryResult,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import apiClient, { type ApiResponse } from "@/lib/axios";
import type { Pet, PetInput } from "@/features/pets/types";

const getPets = async (): Promise<Array<Pet>> => {
	const response = await apiClient.get<ApiResponse<Array<Pet>>>("/pets");
	return response.data.data;
};

const getPetById = async (id: number): Promise<Pet> => {
	const response = await apiClient.get<ApiResponse<Pet>>(`/pets/${id}`);
	return response.data.data;
};

const createPet = async (newPet: PetInput): Promise<Pet> => {
	const response = await apiClient.post<ApiResponse<Pet>>(
		"/pets",
		newPet
	);
	return response.data.data;
};

const updatePet = async ({
	id,
	data,
}: {
	id: number;
	data: Partial<PetInput>;
}): Promise<Pet> => {
	const response = await apiClient.patch<ApiResponse<Pet>>(
		`/pets/${id}`,
		data
	);
	return response.data.data;
};

const deletePet = async (id: number): Promise<void> => {
	await apiClient.delete(`/pets/${id}`);
};

export const usePets = (): UseQueryResult<Array<Pet>> =>
	useQuery({ queryKey: ["pets"], queryFn: getPets });

export const usePet = (id: number): UseQueryResult<Pet> =>
	useQuery({ queryKey: ["pets", id], queryFn: () => getPetById(id) });

export const useCreatePet = (): UseMutationResult<
	Pet,
	Error,
	PetInput
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: createPet,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["pets"] });
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
			await navigate({ to: "/pets" });
		},
	});
};

export const useUpdatePet = (): UseMutationResult<
	Pet,
	Error,
	{ id: number; data: Partial<PetInput> }
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: updatePet,
		onSuccess: async (updatedPet) => {
			queryClient.setQueryData(["pets", updatedPet.id], updatedPet);
			await queryClient.invalidateQueries({ queryKey: ["pets"] });
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
			await navigate({ to: "/pets" });
		},
	});
};

export const useDeletePet = (): UseMutationResult<void, Error, number> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: deletePet,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["pets"] });
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
		},
	});
};
