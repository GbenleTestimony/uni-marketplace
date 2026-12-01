import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { REPORT_REASONS, categoryLabel, formatPrice } from '../constants.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const [message, setMessage] = useState('');
  const [report, setReport] = useState({ reason: 'scam', details: '' });
  const [notice, setNotice] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Reload when the viewer logs in or out, because contact details depend on it.
  useEffect(() => {
    let cancelled = false;
    setListing(null);
    setLoadError(null);
    api
      .listing(id)
      .then(({ data }) => !cancelled && setListing(data))
      .catch((err) => !cancelled && setLoadError(err));
    return () => {
      cancelled = true;
    };
  }, [id, user?._id]);

  const run = async (action, successMessage) => {
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      await action();
      setNotice(successMessage);
    } catch (err) {
      setActionError(err);
    } finally {
      setBusy(false);
    }
  };

  const sendInterest = (e) => {
    e.preventDefault();
    const body = message.trim() ? { message: message.trim() } : {};
    run(async () => {
      await api.expressInterest(id, body);
      setMessage('');
    }, 'Interest sent. Contact the seller using the details above.');
  };

  const sendReport = (e) => {
    e.preventDefault();
    const body = { reason: report.reason };
    if (report.details.trim()) body.details = report.details.trim();
    run(() => api.reportListing(id, body), 'Report received. Thank you.');
  };

  if (loadError) return <ErrorMessage error={loadError} />;
  if (!listing) return <p className="muted">Loading...</p>;

  const isOwner = user && listing.seller?._id === user._id;

  return (
    <article className="detail">
      <div className="gallery">
        {listing.images?.length > 0 ? (
          listing.images.map((src) => <img key={src} src={src} alt={listing.title} loading="lazy" />)
        ) : (
          <div className="card-img placeholder">No photo</div>
        )}
      </div>

      <div className="detail-info">
        <h1>{listing.title}</h1>
        <p className="price big">{formatPrice(listing.price)}</p>
        {listing.status === 'sold' && <span className="badge">Sold</span>}
        {listing.status === 'hidden' && (
          <span className="badge warn">Hidden: under review</span>
        )}

        <p className="muted">
          {categoryLabel(listing.category)}
          {listing.condition && listing.condition !== 'not-applicable' ? ` · ${listing.condition}` : ''}
          {listing.location ? ` · ${listing.location}` : ''}
        </p>
        <p className="muted small">Listed by {listing.seller?.name}</p>

        <p className="description">{listing.description}</p>

        <section className="box">
          <h2>Contact seller</h2>
          {listing.contactLocked ? (
            <p>
              <Link to="/login" state={{ from: `/listings/${id}` }}>Log in</Link> or{' '}
              <Link to="/signup">sign up</Link> to see the seller's contact details.
            </p>
          ) : (
            <ul className="plain">
              <li>
                Email: <a href={`mailto:${listing.contactEmail}`}>{listing.contactEmail}</a>
              </li>
              {listing.contactPhone && (
                <li>
                  Phone: <a href={`tel:${listing.contactPhone}`}>{listing.contactPhone}</a>
                </li>
              )}
            </ul>
          )}
        </section>

        {isOwner && (
          <div className="row">
            <Link to={`/listings/${id}/edit`} className="button">
              Edit listing
            </Link>
          </div>
        )}

        {notice && <div className="notice">{notice}</div>}
        <ErrorMessage error={actionError} />

        {user && !isOwner && listing.status === 'active' && (
          <>
            <form className="box" onSubmit={sendInterest}>
              <h2>I'm interested</h2>
              <p className="muted small">
                Let the seller know. Add a note or your phone number if you like.
              </p>
              <textarea
                rows="3"
                maxLength="500"
                placeholder="Optional message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button type="submit" disabled={busy}>
                Send interest
              </button>
            </form>

            <details className="box">
              <summary>Report this listing</summary>
              <form onSubmit={sendReport}>
                <select
                  value={report.reason}
                  onChange={(e) => setReport({ ...report, reason: e.target.value })}
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <textarea
                  rows="2"
                  maxLength="500"
                  placeholder="Details (optional)"
                  value={report.details}
                  onChange={(e) => setReport({ ...report, details: e.target.value })}
                />
                <button type="submit" disabled={busy}>
                  Submit report
                </button>
              </form>
            </details>
          </>
        )}
      </div>
    </article>
  );
}
