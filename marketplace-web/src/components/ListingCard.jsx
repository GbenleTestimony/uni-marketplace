import { Link } from 'react-router-dom';
import { categoryLabel, formatPrice } from '../constants.js';

export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing._id}`} className="card">
      {listing.images?.[0] ? (
        <img src={listing.images[0]} alt={listing.title} loading="lazy" className="card-img" />
      ) : (
        <div className="card-img placeholder">No photo</div>
      )}
      <div className="card-body">
        <h3>{listing.title}</h3>
        <p className="price">{formatPrice(listing.price)}</p>
        <p className="muted small">
          {categoryLabel(listing.category)}
          {listing.location ? ` · ${listing.location}` : ''}
        </p>
      </div>
    </Link>
  );
}
