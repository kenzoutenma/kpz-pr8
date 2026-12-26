import { z } from "zod";

export const petSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Name is required")
		.max(50, "Name is too long"),
	species: z
		.string()
		.trim()
		.min(1, "Species is required")
		.max(30, "Species is too long"),
	breed: z.string().trim().max(50, "Breed is too long"),
	birthDate: z.union([z.literal(""), z.iso.date("Birth date is invalid")]),
	sex: z.enum(["M", "F"], "Sex is required"),
	chipNumber: z.string().trim().max(15, "Chip number is too long"),
	ownerId: z.number("Owner is required").int().positive("Owner is required"),
});

export type PetFormData = z.infer<typeof petSchema>;
