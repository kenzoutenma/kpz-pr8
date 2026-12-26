import { Link, Outlet } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { useAuthStore } from "@/store/auth";

export const RootLayout = (): FunctionComponent => {
	const { token, setToken } = useAuthStore();

	return (
		<>
			<nav className="flex gap-4 p-4 bg-gray-800 text-white [&_.active]:font-bold">
				<Link to="/">Home</Link>
				<Link to="/owners">Owners</Link>
				<Link to="/pets">Pets</Link>
				<span className="ml-auto" />
				{token ? (
					<button
						className="hover:cursor-pointer"
						type="button"
						onClick={() => {
							setToken(null);
						}}
					>
						Log out
					</button>
				) : (
					<Link to="/login">Login</Link>
				)}
			</nav>
			<Outlet />
		</>
	);
};
