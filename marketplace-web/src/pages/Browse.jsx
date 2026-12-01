import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIES } from '../constants.js';
import ListingCard from '../components/ListingCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Browse() {
  // Filters live in the URL (?q=bed&category=devices) so searches can be shared and bookmarked.
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const query = params.toString();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .listings(Object.fromEntries(new URLSearchParams(query)))
      .then((res) => {
        if (cancelled) return;
        setResult(res);
        setError(null);
      })
      .catch((err) => !cancelled && setError(err))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query]);

  const applyFilters = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget).entries()) {
      const trimmed = String(value).trim();
      if (trimmed) next.set(key, trimmed);
    }
    setParams(next); // page is not copied, so a new search starts at page 1
  };

  const goToPage = (page) => {
    const next = new URLSearchParams(params);
    next.set('page', String(page));
    setParams(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <h1>Browse listings</h1>

      <form className="filters" onSubmit={applyFilters} key={query}>
        <input name="q" placeholder="Search..." defaultValue={params.get('q') ?? ''} />
        <select name="category" defaultValue={params.get('category') ?? ''}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          name="minPrice"
          type="number"
          min="0"
          placeholder="Min price"
          defaultValue={params.get('minPrice') ?? ''}
        />
        <input
          name="maxPrice"
          type="number"
          min="0"
          placeholder="Max price"
          defaultValue={params.get('maxPrice') ?? ''}
        />
        <select name="sort" defaultValue={params.get('sort') ?? 'newest'}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <button type="submit">Search</button>
      </form>

      <ErrorMessage error={error} />
      {loading && <p className="muted">Loading...</p>}

      {!loading && result && result.data.length === 0 && (
        <p className="muted">No listings found. Try different filters.</p>
      )}

      {result && result.data.length > 0 && (
        <>
          <div className="grid">
            {result.data.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>

          {result.pages > 1 && (
            <div className="pager">
              <button disabled={result.page <= 1} onClick={() => goToPage(result.page - 1)}>
                Previous
              </button>
              <span className="muted">
                Page {result.page} of {result.pages}
              </span>
              <button disabled={result.page >= result.pages} onClick={() => goToPage(result.page + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
