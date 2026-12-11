export type Owner = {
	id: number;
	fullName: string;
	phone: string;
	email: string | null;
	address: string | null;
	pets?: Array<{ id: number; name: string; species: string }>;
};

export type OwnerInput = Omit<Owner, "id" | "pets">;
