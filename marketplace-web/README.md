# Marketplace Web

Lightweight React frontend (Vite + React Router, plain CSS) for the Marketplace API.

## Setup

Run the backend first (`npm run dev` in `marketplace-api`, port 4000), then:

```bash
npm install react react-dom react-router-dom
npm install -D vite @vitejs/plugin-react
npm run dev
```

Open http://localhost:5173. In development Vite forwards `/api` requests to
`http://localhost:4000`, so no CORS setup is needed.

## Pages

| Route | Page | Login needed |
|---|---|---|
| `/` | Browse with search, category, price and sort filters (kept in the URL) | no |
| `/listings/:id` | Listing detail; contact details unlock after login; interest and report forms | no (to view) |
| `/login`, `/signup` | Auth forms | no |
| `/dashboard` | Buying / Selling toggle: my interests, my listings, interested buyers | yes |
| `/sell` | Create a listing | yes |
| `/listings/:id/edit` | Edit a listing, mark it sold | yes (owner) |

## Structure

```
src/api.js            every backend call lives here (plus token storage)
src/AuthContext.jsx   user state: login, signup, logout, buyer/seller mode
src/constants.js      categories, conditions, price formatting
src/components/       Navbar, ProtectedRoute, ListingCard, ErrorMessage
src/pages/            one file per page
src/styles.css        all styling, light and dark mode
```

## Notes

- The login token is kept in `localStorage`. That is fine for an MVP; moving to
  httpOnly cookies later is a sensible hardening step.
- Images are entered as https URLs for now. Add a Cloudinary upload widget
  later and send the returned URLs to the API.
- For production, build with `npm run build`, set `VITE_API_URL` to your
  deployed API (for example `https://your-api.onrender.com/api`), and add the
  site's address to `CLIENT_ORIGIN` on the backend.
