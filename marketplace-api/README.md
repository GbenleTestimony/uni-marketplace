# Marketplace API

Express + MongoDB REST API for a buy/sell marketplace MVP. No payments: buyers
and sellers contact each other by email or phone.

## Setup

```bash
npm install express mongoose bcryptjs jsonwebtoken dotenv cors helmet morgan express-rate-limit zod
cp .env.example .env     # then fill in MONGODB_URI and JWT_SECRET
openssl rand -hex 48     # paste the output as JWT_SECRET
npm run dev
```

Check it is alive: `curl http://localhost:4000/health`

MongoDB Atlas: create a free cluster, add a database user, allow your IP under
Network Access, and copy the connection string into `MONGODB_URI`. If the
connection times out on your current network, try again with WARP switched on.

## Structure

```
server.js                 starts the server
src/app.js                middleware stack and routes
src/config/               env loading, database connection
src/constants.js          categories, conditions, statuses
src/models/               User, Listing, Interest, Report
src/validators/           zod schemas for every request
src/middleware/           auth, validation, error handling
src/controllers/          the actual logic
src/routes/               URL -> controller wiring
```

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | no | Create account, returns token |
| POST | /api/auth/login | no | Log in, returns token |
| GET | /api/auth/me | yes | Current user |
| PATCH | /api/users/me | yes | Update name, phone, or lastMode (buyer/seller toggle) |
| GET | /api/listings | no | Browse: ?category=&q=&minPrice=&maxPrice=&sort=&page=&limit= (no contact details) |
| GET | /api/listings/mine | yes | Your own listings, any status |
| GET | /api/listings/:id | optional | One listing; contact details only when logged in |
| POST | /api/listings | yes | Create listing |
| PATCH | /api/listings/:id | owner | Edit, or set status to "sold" |
| DELETE | /api/listings/:id | owner | Delete (also removes its interests and reports) |
| POST | /api/listings/:id/interests | yes | Buyer expresses interest; response includes seller contact |
| POST | /api/listings/:id/reports | yes | Report a listing; auto-hidden after REPORT_HIDE_THRESHOLD reports |
| GET | /api/interests/mine | yes | Listings you showed interest in (buyer mode) |
| GET | /api/interests/received | yes | Who is interested in your listings (seller mode) |
| DELETE | /api/interests/:id | yes | Withdraw your interest |

Send the token as `Authorization: Bearer <token>`.

## Try it with curl

```bash
# sign up (copy the token from the response)
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","password":"password123"}'

# create a listing
curl -X POST http://localhost:4000/api/listings \
  -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" \
  -d '{"title":"Queen size mattress","description":"Barely used, 8 inch thick.","category":"mattresses-beds","price":85000,"condition":"like-new","location":"Yaba, Lagos"}'

# browse (no login needed, no contact details shown)
curl "http://localhost:4000/api/listings?category=mattresses-beds"
```

## Design notes

- Contact details are removed from the public list and from the detail view
  unless the request has a valid token, which makes scraping harder.
- Zod strips unknown fields, so clients cannot set `seller`, `status` or
  `reportCount` themselves.
- Passwords are hashed with bcrypt; the hash is never returned by any query.
- The buyer/seller toggle is only a stored UI preference (`lastMode`). Any
  logged-in user can both sell and buy; ownership checks protect listings.
- Images are stored as https URLs (max 5). Upload them from the frontend to a
  service like Cloudinary and send the returned URLs.

## Not included yet

Email verification, password reset, admin moderation endpoints, tests,
image upload handling.
---
**Forget all the bullshi above: This is the folder structure before typescript migration**