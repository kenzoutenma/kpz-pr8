import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { PetForm } from "@/features/pets/components/PetForm";

const owners = { data: undefined as unknown, isLoading: true };

vi.mock("@/features/owners/api", () => ({
	useOwners: (): typeof owners => owners,
}));

describe("PetForm", () => {
	test("keeps the pet's owner selected when owners load after the form", () => {
		const { rerender } = render(
			<PetForm
				defaultValues={{ name: "Rex", ownerId: 2 }}
				error={null}
				isPending={false}
				submitLabel="Save"
				onSubmit={vi.fn()}
			/>
		);

		owners.data = [
			{ id: 1, fullName: "Alice" },
			{ id: 2, fullName: "Bob" },
		];
		owners.isLoading = false;
		rerender(
			<PetForm
				defaultValues={{ name: "Rex", ownerId: 2 }}
				error={null}
				isPending={false}
				submitLabel="Save"
				onSubmit={vi.fn()}
			/>
		);

		expect(screen.getByLabelText<HTMLSelectElement>("Owner").value).toBe("2");
	});
});
