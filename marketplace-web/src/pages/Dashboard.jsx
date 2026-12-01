import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { formatPrice } from '../constants.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Dashboard() {
  const { user, setMode } = useAuth();
  const [error, setError] = useState(null);
  const mode = user.lastMode;

  const switchMode = async (next) => {
    if (next === mode) return;
    try {
      setError(null);
      await setMode(next);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <div className="row between">
        <h1>Dashboard</h1>
        <div className="toggle" role="group" aria-label="Choose mode">
          <button className={mode === 'buyer' ? 'active' : ''} onClick={() => switchMode('buyer')}>
            Buying
          </button>
          <button className={mode === 'seller' ? 'active' : ''} onClick={() => switchMode('seller')}>
            Selling
          </button>
        </div>
      </div>
      <ErrorMessage error={error} />
      {mode === 'buyer' ? <BuyerView /> : <SellerView />}
    </>
  );
}

function BuyerView() {
  const [interests, setInterests] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    api
      .myInterests()
      .then(({ data }) => setInterests(data))
      .catch(setError);
  }, []);

  useEffect(load, [load]);

  const withdraw = async (id) => {
    try {
      await api.withdrawInterest(id);
      load();
    } catch (err) {
      setError(err);
    }
  };

  return (
    <section>
      <h2>Listings I'm interested in</h2>
      <ErrorMessage error={error} />
      {!interests && !error && <p className="muted">Loading...</p>}
      {interests?.length === 0 && (
        <p className="muted">
          Nothing yet. <Link to="/">Browse listings</Link> and tap "I'm interested".
        </p>
      )}
      {interests?.map((item) => (
        <div className="row-card" key={item._id}>
          {item.listing ? (
            <div>
              <Link to={`/listings/${item.listing._id}`}>
                <strong>{item.listing.title}</strong>
              </Link>
              <p className="muted small">
                {formatPrice(item.listing.price)} · {item.listing.status}
              </p>
              <p className="small">
                Contact: <a href={`mailto:${item.listing.contactEmail}`}>{item.listing.contactEmail}</a>
                {item.listing.contactPhone && (
                  <>
                    {' · '}
                    <a href={`tel:${item.listing.contactPhone}`}>{item.listing.contactPhone}</a>
                  </>
                )}
              </p>
            </div>
          ) : (
            <p className="muted">This listing is no longer available.</p>
          )}
          <button className="secondary" onClick={() => withdraw(item._id)}>
            Withdraw
          </button>
        </div>
      ))}
    </section>
  );
}

function SellerView() {
  const [listings, setListings] = useState(null);
  const [interests, setInterests] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    Promise.all([api.myListings(), api.receivedInterests()])
      .then(([mine, received]) => {
        setListings(mine.data);
        setInterests(received.data);
      })
      .catch(setError);
  }, []);

  useEffect(load, [load]);

  const changeStatus = async (id, status) => {
    try {
      await api.updateListing(id, { status });
      load();
    } catch (err) {
      setError(err);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try {
      await api.deleteListing(id);
      load();
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <ErrorMessage error={error} />

      <section>
        <div className="row between">
          <h2>My listings</h2>
          <Link to="/sell" className="button">
            + New listing
          </Link>
        </div>
        {!listings && !error && <p className="muted">Loading...</p>}
        {listings?.length === 0 && <p className="muted">You haven't listed anything yet.</p>}
        {listings?.map((l) => (
          <div className="row-card" key={l._id}>
            <div>
              <Link to={`/listings/${l._id}`}>
                <strong>{l.title}</strong>
              </Link>
              <p className="muted small">
                {formatPrice(l.price)} · {l.status}
                {l.status === 'hidden' ? ' (under review after reports)' : ''}
              </p>
            </div>
            <div className="row">
              {l.status === 'active' && (
                <button className="secondary" onClick={() => changeStatus(l._id, 'sold')}>
                  Mark sold
                </button>
              )}
              {l.status === 'sold' && (
                <button className="secondary" onClick={() => changeStatus(l._id, 'active')}>
                  Relist
                </button>
              )}
              {l.status !== 'hidden' && (
                <Link to={`/listings/${l._id}/edit`} className="button secondary">
                  Edit
                </Link>
              )}
              <button className="danger" onClick={() => remove(l._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2>Interested buyers</h2>
        {interests?.length === 0 && <p className="muted">No one has shown interest yet.</p>}
        {interests?.map((item) => (
          <div className="row-card" key={item._id}>
            <div>
              <strong>{item.buyer?.name}</strong>{' '}
              <span className="muted small">on {item.listing?.title ?? 'a removed listing'}</span>
              <p className="small">
                <a href={`mailto:${item.buyer?.email}`}>{item.buyer?.email}</a>
              </p>
              {item.message && <p className="small">"{item.message}"</p>}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
