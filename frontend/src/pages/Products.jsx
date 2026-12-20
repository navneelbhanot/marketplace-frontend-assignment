import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import ProductCard from '../components/ProductCard';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useFetch } from '../hooks/useFetch';
import { getCategories, getProducts } from '../services/api';
import { categoryWithDescendants, toCategoryOptions } from '../utils/categories';

const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
];

export default function Products() {
  // Filters live in the URL so a filtered view can be refreshed, shared and navigated back to.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const sort = searchParams.get('sort') ?? '';

  const [searchInput, setSearchInput] = useState(query);
  const debouncedSearch = useDebouncedValue(searchInput.trim());

  const setParam = useCallback(
    (key, value) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (debouncedSearch !== query) setParam('q', debouncedSearch);
  }, [debouncedSearch, query, setParam]);

  // Search and sort run on the server. The catalogue is small, so one page of 100 is requested.
  const loadProducts = useCallback(
    (signal) => getProducts({ search: query || undefined, sort: sort || undefined, limit: 100 }, { signal }),
    [query, sort],
  );
  const loadCategories = useCallback((signal) => getCategories({ signal }), []);

  const products = useFetch(loadProducts);
  const categories = useFetch(loadCategories);

  const categoryOptions = useMemo(() => toCategoryOptions(categories.data ?? []), [categories.data]);

  // Design decision: the API's category filter matches one exact id, so
  // "Electronics" would hide its Smartphones and Laptops children. The
  // category filter is applied here instead and includes descendants.
  const visibleProducts = useMemo(() => {
    const list = products.data?.products ?? [];
    if (!category) return list;
    const ids = categoryWithDescendants(categories.data ?? [], category);
    return list.filter((product) => ids.has(product.categoryId));
  }, [products.data, categories.data, category]);

  const hasFilters = Boolean(query || category || sort);
  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  return (
    <section>
      <div className="page-header">
        <h1>Products</h1>
        {products.data && (
          <p className="muted" aria-live="polite">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}
          </p>
        )}
      </div>

      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="field">
          <span>Search</span>
          <input type="search" placeholder="Search products" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} />
        </label>
        <label className="field">
          <span>Category</span>
          <select value={category} onChange={(event) => setParam('category', event.target.value)}>
            <option value="">All categories</option>
            {categoryOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {'\u00A0\u00A0'.repeat(option.depth)}{option.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Sort by</span>
          <select value={sort} onChange={(event) => setParam('sort', event.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button type="button" className="btn btn-ghost" onClick={clearFilters}>Clear</button>
        )}
      </form>

      <ErrorMessage message={products.error} onRetry={products.retry} />
      {products.loading && !products.data && <Loader label="Loading products" />}

      {products.data && visibleProducts.length === 0 && (
        <EmptyState title="No products found">
          <p className="muted">Try a different search or clear the filters.</p>
          {hasFilters && <button type="button" className="btn" onClick={clearFilters}>Clear filters</button>}
        </EmptyState>
      )}

      {visibleProducts.length > 0 && (
        <div className={`product-grid${products.loading ? ' is-refreshing' : ''}`}>
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
