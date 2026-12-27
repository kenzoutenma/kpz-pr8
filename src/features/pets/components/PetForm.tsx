import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import { getApiErrorMessage } from "@/lib/axios";
import { useOwners } from "@/features/owners/api";
import { petSchema, type PetFormData } from "@/features/pets/schema";
import type { PetInput } from "@/features/pets/types";

type PetFormProps = {
	defaultValues?: Partial<PetFormData>;
	submitLabel: string;
	isPending: boolean;
	error: unknown;
	onSubmit: (data: PetInput) => void;
};

const textFields = [
	{ name: "name", label: "Name", type: "text" },
	{ name: "species", label: "Species", type: "text" },
	{ name: "breed", label: "Breed (optional)", type: "text" },
	{ name: "birthDate", label: "Birth date (optional)", type: "date" },
	{ name: "chipNumber", label: "Chip number (optional)", type: "text" },
] as const;

const emptyPet: Partial<PetFormData> = {
	name: "",
	species: "",
	breed: "",
	birthDate: "",
	chipNumber: "",
};

const inputClass = "w-full p-2 border rounded aria-invalid:border-red-500";

export const PetForm = ({
	defaultValues = emptyPet,
	submitLabel,
	isPending,
	error,
	onSubmit,
}: PetFormProps): FunctionComponent => {
	const { data: owners, isLoading: ownersLoading } = useOwners();
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<PetFormData>({
		resolver: zodResolver(petSchema),
		defaultValues,
	});

	const submit = (data: PetFormData): void => {
		onSubmit({
			...data,
			breed: data.breed || null,
			birthDate: data.birthDate || null,
			chipNumber: data.chipNumber || null,
		});
	};

	if (ownersLoading)
		return <div className="animate-pulse">Loading owners...</div>;

	return (
		<form
			noValidate
			className="space-y-4 max-w-md"
			onSubmit={handleSubmit(submit)}
		>
			{textFields.map(({ name, label, type }) => (
				<div key={name}>
					<label className="block font-medium" htmlFor={name}>
						{label}
					</label>
					<input
						id={name}
						type={type}
						{...register(name)}
						aria-invalid={Boolean(errors[name])}
						className={inputClass}
					/>
					{errors[name] && (
						<p className="text-red-500 text-sm mt-1">{errors[name].message}</p>
					)}
				</div>
			))}

			<div>
				<label className="block font-medium" htmlFor="sex">
					Sex
				</label>
				<select
					id="sex"
					{...register("sex")}
					aria-invalid={Boolean(errors.sex)}
					className={inputClass}
				>
					<option value="">Select…</option>
					<option value="M">Male</option>
					<option value="F">Female</option>
				</select>
				{errors.sex && (
					<p className="text-red-500 text-sm mt-1">{errors.sex.message}</p>
				)}
			</div>

			<div>
				<label className="block font-medium" htmlFor="ownerId">
					Owner
				</label>
				<select
					id="ownerId"
					{...register("ownerId", { valueAsNumber: true })}
					aria-invalid={Boolean(errors.ownerId)}
					className={inputClass}
				>
					<option value="">Select…</option>
					{owners?.map((owner) => (
						<option key={owner.id} value={owner.id}>
							{owner.fullName}
						</option>
					))}
				</select>
				{errors.ownerId && (
					<p className="text-red-500 text-sm mt-1">{errors.ownerId.message}</p>
				)}
			</div>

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
