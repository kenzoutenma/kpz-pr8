# ЛР 8–9 — Full-stack інтеграція: UI ветеринарної клініки

Клієнт на базі `vite-react-boilerplate` для REST API з ЛР5–6 (`kpz-pr4`, Express + TypeORM, `http://localhost:4000/v1`).
Дві пов'язані сутності (1:N — у власника багато тварин):

- **власник (`Owner`)**: `fullName`, `phone` (унік.), `email` (унік., необов'язковий), `address`;
- **тварина (`Pet`)**: `name`, `species`, `breed`, `birthDate`, `sex` (`M`/`F`), `chipNumber` (унік.), `ownerId` → `Owner`.

## Реалізований функціонал

| Сторінка          | Маршрут            | Що робить                                                                 |
| ----------------- | ------------------ | ------------------------------------------------------------------------- |
| Список власників  | `/owners`          | таблиця з API, індикатор завантаження, видалення з підтвердженням         |
| Створення         | `/owners/new`      | форма React Hook Form + Zod, помилки сервера (напр. 409 дубль телефону)   |
| Редагування       | `/owners/$ownerId` | та сама форма, заповнена даними з `GET /owners/:id`, зберігає через PATCH |
| Список тварин     | `/pets`            | таблиця з API, власник — посилання на його сторінку, видалення            |
| Створення тварини | `/pets/new`        | форма з випадним списком власників (`useOwners`), Zod-валідація           |
| Редагування       | `/pets/$petId`     | та сама форма, заповнена з `GET /pets/:id`, можна змінити власника         |
| Логін (опційно)   | `/login`           | `POST /auth/login`, JWT у Zustand (зберігається в localStorage), Log out  |

Структура:

```
src/lib/axios.ts                     інстанс Axios, інтерцептори, getApiErrorMessage
src/store/auth.ts                    Zustand-стор з токеном
src/features/owners/types.ts         тип Owner
src/features/owners/schema.ts        Zod-схема форми
src/features/owners/api.ts           запити + хуки TanStack Query
src/features/owners/components/OwnerForm.tsx    спільна форма для створення й редагування
src/features/owners/pages/           OwnersListPage, OwnerCreatePage, OwnerEditPage
src/features/pets/                   те саме для тварин: types, schema, api, PetForm, pages
src/features/auth/                   useLogin + LoginPage
src/routes/                          owners.*, owners/$ownerId.tsx, pets.*, pets/$petId.tsx, login.tsx, __root.tsx
src/components/RootLayout.tsx        навігація + <Outlet />
```

## Запуск

```bash
# бекенд (kpz-pr4) — потрібен Node 22 (див. «Проблеми»)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db_postgres
npm run migration:run && npm run seed:run
npm run dev

# фронтенд
cp .env.example .env     # за потреби вписати VITE_API_AUTH_TOKEN
pnpm install
pnpm dev                 # http://localhost:5173/owners
```

Логін для перевірки: `admin@admin.com` / `pass1` (сіди бекенду).

## Ключовий код

### Конфігурація Axios (`src/lib/axios.ts`)

```ts
const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL,
	headers: { "Content-Type": "application/json" },
});

// базове завдання: токен з Postman у .env
const envToken = import.meta.env.VITE_API_AUTH_TOKEN;
if (envToken) {
	apiClient.defaults.headers.common["Authorization"] = `Bearer ${envToken}`;
}

// токен зі сторінки /login (Zustand) має пріоритет над токеном з .env
apiClient.interceptors.request.use((config) => {
	const token = useAuthStore.getState().token;
	if (token) {
		config.headers.Authorization = token; // бекенд уже повертає "Bearer <jwt>"
	}
	return config;
});

apiClient.interceptors.response.use(
	(response) => response,
	(error: Error) => {
		console.error("API Error:", axios.isAxiosError(error) ? (error.response?.data ?? error.message) : error);
		return Promise.reject(error);
	}
);
```

### Хуки TanStack Query (`src/features/owners/api.ts`)

```ts
const getOwners = async (): Promise<Array<Owner>> => {
	const response = await apiClient.get<ApiResponse<Array<Owner>>>("/owners");
	return response.data.data; // бекенд загортає відповідь у { message, data }
};

export const useOwners = (): UseQueryResult<Array<Owner>> =>
	useQuery({ queryKey: ["owners"], queryFn: getOwners });

export const useUpdateOwner = (): UseMutationResult<Owner, Error, { id: number; data: Partial<OwnerInput> }> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		mutationFn: updateOwner, // PATCH /owners/:id
		onSuccess: async (updatedOwner) => {
			queryClient.setQueryData(["owners", updatedOwner.id], updatedOwner);
			await queryClient.invalidateQueries({ queryKey: ["owners"] });
			await navigate({ to: "/owners" });
		},
	});
};
```

Так само `useOwner(id)`, `useCreateOwner`, `useDeleteOwner`; логін — `useLogin` у `src/features/auth/api.ts`.

### Zod-схема (`src/features/owners/schema.ts`)

Правила повторюють валідацію бекенду (`kpz-pr4/src/middleware/validation/owners/rules.ts`), тож некоректні дані не доходять до сервера:

```ts
export const ownerSchema = z.object({
	fullName: z.string().trim().min(1, "Full name is required").max(100, "Full name is too long"),
	phone: z
		.string()
		.trim()
		.regex(/^\+?[0-9\s()-]{7,20}$/, "Phone must be 7–20 digits, e.g. +380501112233"),
	email: z.union([z.literal(""), z.email("Email is invalid")]),
	address: z.string().trim().max(255, "Address is too long"),
});
```

## Скріншоти

Список власників з індикатором завантаження і після нього:

![Завантаження](docs/screenshots/01-owners-loading.png)
![Список](docs/screenshots/02-owners-list.png)

Форма з помилками валідації Zod (запит на сервер не надсилається):

![Помилки Zod](docs/screenshots/03-zod-validation.png)

Вкладка Network у DevTools (реальні запити `GET/POST/PATCH/DELETE` до `localhost:4000/v1/owners`):

![Network](docs/screenshots/05-network.png)

Сторінка логіну (помилка від сервера при неправильному паролі):

![Логін](docs/screenshots/04-login.png)

## Особливості реалізації та проблеми

- **Структура роутів.** У завданні список лежить у `products.tsx`, а редагування — у `products/$productId.tsx`. У файловому роутингу TanStack Router це робить `/products` *батьківським layout-роутом*: на `/products/1` відмалювався б список, а не форма (потрібен `<Outlet />`). Тому список — у `owners.index.tsx` (маршрут `/owners/`), а `owners.new.tsx` і `owners/$ownerId.tsx` стають його сусідами.
- **Аліас `@/`.** У бойлерплейті його не було, хоча приклади імпортують `@/lib/axios`. Додано в `vite.config.ts` (`resolve.alias`) і `tsconfig.json` (`paths`).
- **Формат відповіді бекенду.** API повертає `{ message, data }`, тому функції запитів беруть `response.data.data`. Оновлення — `PATCH`, а не `PUT`; id — числа.
- **Порожній email.** Колонка `email` унікальна й nullable: порожній рядок `""` у двох власників дав би 409, тому форма надсилає `null`.
- **Помилки сервера.** `getApiErrorMessage` дістає `errorMessage`, `errors` і `errorsValidation` з відповіді бекенду й показує їх під формою (напр. дубль телефону → 409).
- **Зв'язок Pet → Owner.** API приймає `ownerId`, а повертає вкладений `owner`, тому `PetInput` має `ownerId: number`, а `Pet` — `owner?: Owner`. Власника обирають у `<select>` з даними `useOwners()` (`valueAsNumber`, порожній вибір → `NaN` → помилка Zod «Owner is required»). Мутації тварин інвалідують і кеш `owners`, бо в списку власників показано кількість тварин.
- **Редагування без `useEffect`.** Форма монтується лише після завантаження власника, тому дані передаються через `defaultValues`, а не `useEffect` + `reset()`.
- **`.env` з токеном не комітиться.** Шаблон — `.env.example`, сам `.env` додано в `.gitignore`. Токен бекенду живе 15 хв (`JWT_EXPIRATION`), тож для постійної роботи зручніше логін через `/login`.
- **Бекенд не стартує на Node 26:** старий `jsonwebtoken` → `buffer-equal-constant-time` використовує видалений `SlowBuffer`. Бекенд запускається на Node 22 (`.nvmrc` у `kpz-pr4`).
- **ESLint бойлерплейта суворий** (`--max-warnings 0`): явні типи повернення хуків (`UseQueryResult`/`UseMutationResult`), компонент layout винесено з файлу роуту (`react-refresh/only-export-components`).
