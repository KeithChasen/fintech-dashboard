export interface Transaction {
	id: string;
	title: string;
	amount: number;
	type: 'income' | 'expense';
}

// DB for 10 000 records
const MOCK_DB: Transaction[] = Array.from({ length: 10000 }, (_, i) => ({
	id: `tx-${i + 1}`,
	title: `Transaction #${i + 1}`,
	amount: Math.floor(Math.random() * 1000) + 1,
	type: Math.random() > 0.4 ? 'expense' : 'income',
}));

const PAGE_SIZE = 50;

export interface PaginatedResponse {
	data: Transaction[];
	nextCursor: number | null;
}

// imitate request to API with cursor pagination
export const fetchMockTransactions = async ({
	pageParam = 0,
}: {
	pageParam: number;
}): Promise<PaginatedResponse> => {
	// imitate network delay (500 мс)
	await new Promise(resolve => setTimeout(resolve, 500));

	const start = pageParam;
	const end = start + PAGE_SIZE;
	const slice = MOCK_DB.slice(start, end);

	// if we reached the end return null as next cursor
	const nextCursor = end < MOCK_DB.length ? end : null;

	return {
		data: slice,
		nextCursor,
	};
};
