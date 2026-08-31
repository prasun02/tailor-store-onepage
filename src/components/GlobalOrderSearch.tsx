import { LoaderCircle, Search, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGlobalOrderSearch } from '../features/orders/orderHooks';
import { useShop } from '../features/shop/shopContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { formatCurrency } from '../utils/format';

export function GlobalOrderSearch() {
  const { currentShopId } = useShop();
  const [search, setSearch] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 250);
  const resultsQuery = useGlobalOrderSearch(currentShopId, debouncedSearch);
  const results = resultsQuery.data?.orders ?? [];
  const showDropdown = isFocused && search.trim().length >= 2;

  function closeSearch() {
    setSearch('');
    setIsFocused(false);
  }

  return (
    <div className="relative min-w-0 flex-1 sm:max-w-md" data-testid="global-order-search">
      <label className="relative block">
        <span className="sr-only">Global order search</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-100" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => window.setTimeout(() => setIsFocused(false), 150)}
          placeholder="Search token, customer ID/mobile, name, order no"
          className="h-8 min-h-8 w-full border border-white/25 bg-white/10 pl-8 pr-8 text-xs text-white placeholder:text-brand-100 focus:border-white/60 focus:bg-white/15 focus:outline-none"
          aria-label="Global order search"
          autoComplete="off"
        />
        {resultsQuery.isFetching ? (
          <LoaderCircle aria-label="Searching" className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-100" />
        ) : search ? (
          <button type="button" onClick={closeSearch} className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-brand-100 hover:text-white" aria-label="Clear global search">
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </label>

      {showDropdown ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-50 max-h-[min(28rem,70vh)] overflow-y-auto border border-slate-300 bg-white text-slate-950 shadow-xl" role="listbox" aria-label="Global search results">
          {resultsQuery.isError ? <p className="p-3 text-xs text-red-700">Search is temporarily unavailable.</p> : null}
          {!resultsQuery.isFetching && !resultsQuery.isError && results.length === 0 ? (
            <p className="p-3 text-xs text-slate-600">No matching token, customer, mobile, or order found.</p>
          ) : null}
          {results.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} onClick={closeSearch} className="block border-b border-slate-200 p-2.5 last:border-b-0 hover:bg-slate-50" role="option">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-brand-800">{order.order_number}</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-900">{order.customer?.name ?? 'Unknown customer'}</p>
                  <p className="truncate text-[0.68rem] text-slate-600">{order.customer?.phone ?? 'No mobile'} · {order.garmentNames.join(', ') || 'No garment'}</p>
                </div>
                <div className="shrink-0 text-right text-[0.66rem]">
                  <p className="font-semibold capitalize text-slate-700">{order.overall_status.replace(/_/g, ' ')}</p>
                  {order.dueAmount > 0 ? <p className="mt-1 font-bold text-amber-700">Due {formatCurrency(order.dueAmount)}</p> : <p className="mt-1 font-bold text-emerald-700">Paid</p>}
                </div>
              </div>
            </Link>
          ))}
          {results.length > 0 ? (
            <Link to={`/token-search?q=${encodeURIComponent(search.trim())}`} onClick={closeSearch} className="block bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-brand-800 hover:bg-brand-50">
              Open Ready Product search
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
