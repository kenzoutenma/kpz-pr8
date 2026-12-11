import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import apiClient, { type ApiResponse } from "@/lib/axios";
import { useAuthStore } from "@/store/auth";

export type LoginInput = { email: string; password: string };

const login = async (credentials: LoginInput): Promise<string> => {
	const response = await apiClient.post<ApiResponse<string>>(
		"/auth/login",
		credentials
	);
	return response.data.data;
};

export const useLogin = (): UseMutationResult<string, Error, LoginInput> => {
	const setToken = useAuthStore((state) => state.setToken);
	const navigate = useNavigate();

	return useMutation({
		mutationFn: login,
		onSuccess: async (token) => {
			setToken(token);
			await navigate({ to: "/owners" });
		},
	});
};
