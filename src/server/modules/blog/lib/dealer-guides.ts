type Guide = { slug: string; title: string };

// Only overlap identical, public reads in this worker. No TTL or result cache.
// Limit the wait for optional links, not the shared database pool or the PDP.
// After a timeout, skip new reads until the original query settles: racing a
// timer does not cancel PostgreSQL, and retries could exhaust the pool.
export function createDealerGuideLoader(read: () => Promise<Guide[]>, budgetMs = 250) {
  let pending: Promise<Guide[]> | undefined;
  return function getDealerGuides(): Promise<Guide[]> {
    if (pending) return pending;
    pending = new Promise<Guide[]>((resolve) => {
      const timer = setTimeout(() => resolve([]), budgetMs);
      Promise.resolve()
        .then(read)
        .then((rows) => {
          clearTimeout(timer);
          pending = undefined;
          resolve(rows);
        }, () => {
          clearTimeout(timer);
          pending = undefined;
          resolve([]);
        });
    });
    return pending;
  };
}
