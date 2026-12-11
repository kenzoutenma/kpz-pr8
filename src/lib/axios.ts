import axios from "axios";
import { useAuthStore } from "@/store/auth";

export type ApiResponse<T> = { message: string; data: T };

type ApiError = {
	errorMessage?: string;
	errors?: Array<string> | null;
	errorsValidation?: Array<Record<string, string>> | null;
};

const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

const envToken = import.meta.env.VITE_API_AUTH_TOKEN;
if (envToken) {
	apiClient.defaults.headers.common["Authorization"] = `Bearer ${envToken}`;
}

apiClient.interceptors.request.use((config) => {
	const token = useAuthStore.getState().token;
	if (token) {
		config.headers.Authorization = token;
	}
	return config;
});

apiClient.interceptors.response.use(
	(response) => response,
	(error: Error) => {
		console.error(
			"API Error:",
			axios.isAxiosError(error)
				? (error.response?.data ?? error.message)
				: error
		);
		return Promise.reject(error);
	}
);

export const getApiErrorMessage = (error: unknown): string => {
	if (!axios.isAxiosError<ApiError>(error)) {
		return error instanceof Error ? error.message : String(error);
	}
	const data = error.response?.data;
	const details = [
		...(data?.errors ?? []),
		...(data?.errorsValidation ?? []).flatMap((item) => Object.values(item)),
	];
	const message = data?.errorMessage ?? error.message;
	return details.length > 0 ? `${message}: ${details.join(", ")}` : message;
};

export default apiClient;
