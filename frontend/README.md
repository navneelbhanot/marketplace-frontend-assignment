# Marketplace Frontend

React storefront for the Marketplace Backend API, built for the brief in [`ASSESSMENT.md`](./ASSESSMENT.md).

## Stack

React 19, Vite, React Router, axios. Plain CSS, no UI library. ESLint for linting, Vitest and Testing Library for tests.

## Getting started

```bash
# 1. Start the API (from ../backend). JWT_SECRET is required for login to work.
cd ../backend
npm install
JWT_SECRET=dev-secret npm run dev        # http://localhost:3001

# 2. Start the frontend
cd ../frontend
cp .env.example .env                     # optional, defaults to http://localhost:3001/api
npm install
npm run dev                              # http://localhost:5173
```

Test credentials: `john.doe@example.com` / `password123` (the login page has a button that fills them in).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm test` | Unit and integration tests |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3001/api` | API base URL. Read at build time. |

## Features

Required:

- **Authentication**: login form, JWT stored in `localStorage`, protected routes, logout. A 401 from any API call ends the session and returns the user to the login page. After login the user lands on the page they originally asked for.
- **Products**: list with name, price, image and rating; detail page with description, stock, specifications and reviews.
- **Cart**: add items, view the cart, change quantities, remove items, clear the cart. The navbar shows the live item count.

Nice to have, all included:

- Search (debounced), category filter and sorting, kept in the URL so a filtered view survives refresh and back/forward.
- Profile page with editable details.
- Order history, plus checkout from the cart.
- Loading, empty and error states on every page, with retry.
- Responsive layout down to 360px, keyboard focus styles, labelled controls, a skip link.

## Project structure

```
src/
├── components/      Reusable UI: Navbar, ProductCard, ProductFilters, AddToCart, Price, CartItem, OrderSummary, ProtectedRoute...
├── pages/           One file per route: Login, Products, ProductDetail, Cart, Orders, Profile, NotFound
├── context/         AuthProvider and CartProvider
├── hooks/           useAuth, useCart, useFetch, useDebouncedValue
├── services/api.js  The only module that talks to the API
├── utils/           Formatting, error messages, category helpers, order totals, storage
├── App.jsx          Route table
└── main.jsx         Entry point and providers
```

## Design decisions

- **Server cart, not local state.** The brief allows either. The cart uses `/api/cart` so it follows the account and the API enforces stock. Each change re-reads the cart rather than patching local state, which keeps one source of truth.
- **One API module.** Components never call axios directly. `services/api.js` attaches the token, unwraps the `{ success, data }` envelope and reports 401s.
- **Product detail shape.** The brief documents `data.product`, the API returns the product directly under `data`. The client accepts both.
- **Category filter runs in the browser.** The API filter matches a single category id, so choosing "Electronics" would hide Smartphones and Laptops. The client filters by the category and its descendants instead. Search and sort still run on the server.
- **Order totals are estimated in one place.** The API has no pricing endpoint, so `utils/order.js` mirrors its tax and shipping values for the cart summary. A test pins them to a known backend order.
- **Image fallback.** The mock data points at a placeholder host that no longer resolves, so `ProductImage` renders a neutral tile when an image fails.
- **Requests are cancellable.** `useFetch` aborts the previous request when its inputs change, so a slow response cannot overwrite a newer one.
- **Token in `localStorage`** as the brief asks. For a production app an httpOnly cookie would be the safer choice.

## Deployment

The included `Dockerfile` builds the app and serves it with nginx (SPA fallback, long-lived caching for hashed assets). It listens on `$PORT`.

```bash
docker build --build-arg VITE_API_URL=https://your-api.example.com/api -t marketplace-frontend .
docker run -p 8080:8080 marketplace-frontend
```

On Railway: create one service per folder (`backend` and `frontend` as root directories), set `JWT_SECRET` on the backend, and set `VITE_API_URL` on the frontend to the backend's public URL plus `/api`.
