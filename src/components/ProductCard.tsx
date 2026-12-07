import { Link } from 'react-router-dom';
import { imageOf, type Product } from '../data/products';
import { money } from '../lib/store';
import { Stars } from './Stars';

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link to={`/product/${p.id}`} className="card pcard">
      <div className="pcard-art">
        {p.badge && <span className="tag">{p.badge}</span>}
        {p.imported && <span className="tag import">Factory direct</span>}
        <img src={imageOf(p)} alt={p.name} loading="lazy" width={220} height={220} />
      </div>
      <div className="pcard-body">
        <span className="tiny muted">{p.brand}</span>
        <span className="pcard-name">{p.name}</span>
        <span className="row small">
          <Stars value={p.rating} /> <span className="muted tiny">({p.reviews})</span>
        </span>
        <span className="price">
          {money(p.price)} <span className="unit">/ {p.unit}</span>
        </span>
      </div>
    </Link>
  );
}
