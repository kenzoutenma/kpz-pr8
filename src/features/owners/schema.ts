import { z } from "zod";

export const ownerSchema = z.object({
	fullName: z
		.string()
		.trim()
		.min(1, "Full name is required")
		.max(100, "Full name is too long"),
	phone: z
		.string()
		.trim()
		.regex(
			/^\+?[0-9\s()-]{7,20}$/,
			"Phone must be 7–20 digits, e.g. +380501112233"
		),
	email: z.union([z.literal(""), z.email("Email is invalid")]),
	address: z.string().trim().max(255, "Address is too long"),
});

export type OwnerFormData = z.infer<typeof ownerSchema>;
