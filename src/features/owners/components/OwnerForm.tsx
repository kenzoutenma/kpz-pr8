import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import { getApiErrorMessage } from "@/lib/axios";
import { ownerSchema, type OwnerFormData } from "@/features/owners/schema";
import type { OwnerInput } from "@/features/owners/types";

type OwnerFormProps = {
	defaultValues?: OwnerFormData;
	submitLabel: string;
	isPending: boolean;
	error: unknown;
	onSubmit: (data: OwnerInput) => void;
};

const fields = [
	{ name: "fullName", label: "Full name" },
	{ name: "phone", label: "Phone" },
	{ name: "email", label: "Email (optional)" },
	{ name: "address", label: "Address (optional)" },
] as const;

const emptyOwner: OwnerFormData = {
	fullName: "",
	phone: "",
	email: "",
	address: "",
};

export const OwnerForm = ({
	defaultValues = emptyOwner,
	submitLabel,
	isPending,
	error,
	onSubmit,
}: OwnerFormProps): FunctionComponent => {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<OwnerFormData>({
		resolver: zodResolver(ownerSchema),
		defaultValues,
	});

	const submit = (data: OwnerFormData): void => {
		onSubmit({
			...data,
			email: data.email || null,
			address: data.address || null,
		});
	};

	return (
		<form
			noValidate
			className="space-y-4 max-w-md"
			onSubmit={handleSubmit(submit)}
		>
			{fields.map(({ name, label }) => (
				<div key={name}>
					<label className="block font-medium" htmlFor={name}>
						{label}
					</label>
					<input
						id={name}
						{...register(name)}
						aria-invalid={Boolean(errors[name])}
						className="w-full p-2 border rounded aria-invalid:border-red-500"
					/>
					{errors[name] && (
						<p className="text-red-500 text-sm mt-1">{errors[name].message}</p>
					)}
				</div>
			))}

			{error ? (
				<p className="text-red-600">{getApiErrorMessage(error)}</p>
			) : null}

			<button
				className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
				disabled={isPending}
				type="submit"
			>
				{isPending ? "Saving..." : submitLabel}
			</button>
		</form>
	);
};
