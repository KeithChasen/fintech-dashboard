import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useVirtualizer } from '@tanstack/react-virtual';
import { fetchMockTransactions } from '../api/mockTransactionsApi';

export function TransactionsList() {
	const parentRef = useRef<HTMLDivElement>(null);

	// 1 Launch infinite query
	const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
		useInfiniteQuery({
			queryKey: ['transactions'],
			queryFn: fetchMockTransactions,
			initialPageParam: 0,
			getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
		});

	// 2 put together pages to flat map for virtualizer
	const allTransactions = useMemo(
		() => data?.pages.flatMap(page => page.data) ?? [],
		[data]
	);

	// 3. Set up virtualizer
	const rowVirtualizer = useVirtualizer({
		// if there are more page add +1 virtual row for loader
		count: hasNextPage ? allTransactions.length + 1 : allTransactions.length,
		getScrollElement: () => parentRef.current,
		estimateSize: () => 40,
		overscan: 5,
	});

	const virtualItems = rowVirtualizer.getVirtualItems();

	// 4 trigger of loading: keep track of last visible element
	useEffect(() => {
		const lastItem = virtualItems[virtualItems.length - 1];
		if (!lastItem) return;

		// if last rendered index is on the end of the list
		if (
			lastItem.index >= allTransactions.length - 1 &&
			hasNextPage &&
			!isFetchingNextPage
		) {
			fetchNextPage();
		}
	}, [
		hasNextPage,
		fetchNextPage,
		allTransactions.length,
		isFetchingNextPage,
		virtualItems,
	]);

	if (isLoading) return <div>Loading initial transactions...</div>;

	return (
		<>
			<h1>Transactions (Loaded: {allTransactions.length})</h1>

			<div
				ref={parentRef}
				style={{
					height: '400px',
					width: '100%',
					overflowY: 'auto',
					border: '1px solid #ccc',
				}}
			>
				<div
					style={{
						height: `${rowVirtualizer.getTotalSize()}px`,
						width: '100%',
						position: 'relative',
					}}
				>
					{virtualItems.map(virtualRow => {
						const isLoaderRow = virtualRow.index > allTransactions.length - 1;
						const tr = allTransactions[virtualRow.index];

						return (
							<div
								key={virtualRow.key}
								style={{
									position: 'absolute',
									top: 0,
									left: 0,
									width: '100%',
									height: `${virtualRow.size}px`,
									transform: `translateY(${virtualRow.start}px)`,
									display: 'flex',
									alignItems: 'center',
									borderBottom: '1px solid #eee',
									padding: '0 10px',
									boxSizing: 'border-box',
								}}
							>
								{isLoaderRow ? (
									<div
										style={{
											width: '100%',
											textAlign: 'center',
											color: '#888',
										}}
									>
										{hasNextPage
											? 'Loading data from server...'
											: 'No more transactions'}
									</div>
								) : (
									<>
										<div style={{ flex: 1 }}>{tr.id}</div>
										<div style={{ flex: 2 }}>{tr.title}</div>
										<div
											style={{
												flex: 1,
												color: tr.type === 'income' ? 'green' : 'red',
											}}
										>
											{tr.type === 'income' ? '+' : '-'}${tr.amount}
										</div>
									</>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</>
	);
}
