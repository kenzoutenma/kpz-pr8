import type { Owner } from "@/features/owners/types";

export type PetSex = "M" | "F";

export type Pet = {
	id: number;
	name: string;
	species: string;
	breed: string | null;
	birthDate: string | null;
	sex: PetSex;
	chipNumber: string | null;
	owner?: Owner;
};

export type PetInput = Omit<Pet, "id" | "owner"> & { ownerId: number };
