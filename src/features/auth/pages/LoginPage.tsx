import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { FunctionComponent } from "@/common/types";
import { getApiErrorMessage } from "@/lib/axios";
import { useLogin } from "@/features/auth/api";

const loginSchema = z.object({
	email: z.email("Email is invalid"),
	password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage = (): FunctionComponent => {
	const loginMutation = useLogin();
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

	return (
		<div className="p-4">
			<h1 className="text-2xl font-bold mb-4">Login</h1>
			<form
				noValidate
				className="space-y-4 max-w-sm"
				onSubmit={handleSubmit((data) => {
					loginMutation.mutate(data);
				})}
			>
				<div>
					<label className="block font-medium" htmlFor="email">
						Email
					</label>
					<input
						id="email"
						type="email"
						{...register("email")}
						className="w-full p-2 border rounded"
					/>
					{errors.email && (
						<p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
					)}
				</div>
				<div>
					<label className="block font-medium" htmlFor="password">
						Password
					</label>
					<input
						id="password"
						type="password"
						{...register("password")}
						className="w-full p-2 border rounded"
					/>
					{errors.password && (
						<p className="text-red-500 text-sm mt-1">
							{errors.password.message}
						</p>
					)}
				</div>

				{loginMutation.isError && (
					<p className="text-red-600">
						{getApiErrorMessage(loginMutation.error)}
					</p>
				)}

				<button
					className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
					disabled={loginMutation.isPending}
					type="submit"
				>
					{loginMutation.isPending ? "Logging in..." : "Log in"}
				</button>
			</form>
		</div>
	);
};
