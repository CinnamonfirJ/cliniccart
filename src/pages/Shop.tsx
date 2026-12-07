import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';

type Sort = 'popular' | 'price-asc' | 'price-desc' | 'rating';

export function Shop() {
  const { category } = useParams();
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').toLowerCase();
  const [brands, setBrands] = useState<string[]>([]);
  const [importOnly, setImportOnly] = useState(false);
  const [max, setMax] = useState(25);
  const [sort, setSort] = useState<Sort>('popular');
  const cat = CATEGORIES.find((c) => c.id === category);

  const base = PRODUCTS.filter((p) => (!cat || p.category === cat.id) && (!q || `${p.name} ${p.brand} ${p.blurb}`.toLowerCase().includes(q)));
  const allBrands = [...new Set(base.map((p) => p.brand))];
  const list = useMemo(() => {
    const l = base.filter((p) => (!brands.length || brands.includes(p.brand)) && (!importOnly || p.imported) && p.price <= max);
    const by: Record<Sort, (a: (typeof l)[0], b: (typeof l)[0]) => number> = {
      popular: (a, b) => b.reviews - a.reviews,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    };
    return [...l].sort(by[sort]);
  }, [base, brands, importOnly, max, sort]);

  return (
    <div className="wrap">
      <div className="crumbs">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link>
        {cat && <> / {cat.name}</>}
      </div>
      <h1 style={{ marginTop: 10 }}>{q ? `Results for “${params.get('q')}”` : cat ? cat.name : 'All products'}</h1>
      {cat && <p className="muted" style={{ marginTop: 6 }}>{cat.blurb}</p>}
      <div className="catalog">
        <aside className="filters" aria-label="Filters">
          <div>
            <h4>Category</h4>
            <Link to="/shop" className="check" style={{ fontWeight: !cat ? 600 : 400 }}>
              All
            </Link>
            {CATEGORIES.map((c) => (
              <Link key={c.id} to={`/shop/${c.id}`} className="check" style={{ fontWeight: cat?.id === c.id ? 600 : 400, color: cat?.id === c.id ? 'var(--teal)' : undefined }}>
                {c.name}
              </Link>
            ))}
          </div>
          <div>
            <h4>Brand</h4>
            {allBrands.map((b) => (
              <label key={b} className="check">
                <input type="checkbox" checked={brands.includes(b)} onChange={(e) => setBrands((x) => (e.target.checked ? [...x, b] : x.filter((y) => y !== b)))} /> {b}
              </label>
            ))}
          </div>
          <div>
            <h4>Sourcing</h4>
            <label className="check">
              <input type="checkbox" checked={importOnly} onChange={(e) => setImportOnly(e.target.checked)} /> Direct import only
            </label>
          </div>
          <div>
            <h4>Max price · ${max}</h4>
            <input type="range" min={5} max={25} value={max} onChange={(e) => setMax(Number(e.target.value))} style={{ width: '100%' }} aria-label="Maximum price" />
          </div>
        </aside>
        <div>
          <div className="toolbar">
            <span className="small muted">{list.length} products</span>
            <label className="row small">
              Sort
              <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="popular">Most popular</option>
                <option value="rating">Top rated</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
              </select>
            </label>
          </div>
          {list.length ? (
            <div className="grid products shop-grid">
              {list.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="card pad muted">No products match these filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}
