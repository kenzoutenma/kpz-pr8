import {
	type UseMutationResult,
	type UseQueryResult,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import apiClient, { type ApiResponse } from "@/lib/axios";
import type { Owner, OwnerInput } from "@/features/owners/types";

const getOwners = async (): Promise<Array<Owner>> => {
	const response = await apiClient.get<ApiResponse<Array<Owner>>>("/owners");
	return response.data.data;
};

const getOwnerById = async (id: number): Promise<Owner> => {
	const response = await apiClient.get<ApiResponse<Owner>>(`/owners/${id}`);
	return response.data.data;
};

const createOwner = async (newOwner: OwnerInput): Promise<Owner> => {
	const response = await apiClient.post<ApiResponse<Owner>>(
		"/owners",
		newOwner
	);
	return response.data.data;
};

const updateOwner = async ({
	id,
	data,
}: {
	id: number;
	data: Partial<OwnerInput>;
}): Promise<Owner> => {
	const response = await apiClient.patch<ApiResponse<Owner>>(
		`/owners/${id}`,
		data
	);
	return response.data.data;
};

const deleteOwner = async (id: number): Promise<void> => {
	await apiClient.delete(`/owners/${id}`);
};

export const useOwners = (): UseQueryResult<Array<Owner>> =>
	useQuery({ queryKey: ["owners"], queryFn: getOwners });

export const useOwner = (id: number): UseQueryResult<Owner> =>
	useQuery({ queryKey: ["owners", id], queryFn: () => getOwnerById(id) });

export const useCreateOwner = (): UseMutationResult<
	Owner,
	Error,
	OwnerInput
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: createOwner,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
			await navigate({ to: "/owners" });
		},
	});
};

export const useUpdateOwner = (): UseMutationResult<
	Owner,
	Error,
	{ id: number; data: Partial<OwnerInput> }
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: updateOwner,
		onSuccess: async (updatedOwner) => {
			queryClient.setQueryData(["owners", updatedOwner.id], updatedOwner);
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
			await navigate({ to: "/owners" });
		},
	});
};

export const useDeleteOwner = (): UseMutationResult<void, Error, number> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: deleteOwner,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
		},
	});
};
