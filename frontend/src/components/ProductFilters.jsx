const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
];

/** Search, category and sort controls. Stateless: the page owns the values. */
export default function ProductFilters({
  search,
  category,
  sort,
  categoryOptions,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onClear,
}) {
  const hasFilters = Boolean(search || category || sort);

  return (
    <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="field">
        <span>Search</span>
        <input type="search" placeholder="Search products" value={search} onChange={(event) => onSearchChange(event.target.value)} />
      </label>
      <label className="field">
        <span>Category</span>
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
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
        <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      {hasFilters && (
        <button type="button" className="btn btn-ghost" onClick={onClear}>Clear</button>
      )}
    </form>
  );
}
