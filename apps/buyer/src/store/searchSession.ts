export type SearchSort = 'featured' | 'low' | 'high';

export type SearchSession = {
  query: string;
  category: string | null;
  saleOnly: boolean;
  minPrice: number;
  maxPrice: number;
  sort: SearchSort;
};

const defaultSearchSession: SearchSession = {
  query: '',
  category: null,
  saleOnly: false,
  minPrice: 0,
  maxPrice: 5000,
  sort: 'featured',
};

// This cache intentionally lasts only for the current application session. It
// keeps a shopper's place when navigation remounts Search without pretending to
// be durable storage. A real account-backed preference belongs in a repository.
let currentSearchSession = defaultSearchSession;

export function readSearchSession(): SearchSession {
  return currentSearchSession;
}

export function writeSearchSession(session: SearchSession): void {
  currentSearchSession = session;
}
