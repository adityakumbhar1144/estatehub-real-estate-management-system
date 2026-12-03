# EstateHub

A real estate marketplace built with **React 19, Vite, React Router, axios and react-hook-form**, backed by a PHP/MySQL API (`RealEstateAPI`).
Buyers browse, save and enquire; sellers publish listings and reply; admins manage every table.

## Features

- **Public site**: home with search, properties with URL-synced filters (buy/rent, type, city, budget, bedrooms), sorting, grid/list view and pagination, property detail with EMI calculator, similar listings, share and reviews, About, Contact (with FAQ), 404 page.
- **Buyer**: register/login, favorites, enquiry threads with seller replies, reviews, profile, recently viewed.
- **Seller**: add/edit/delete listings with photo upload, reply to enquiries, stats.
- **Admin**: dashboard with charts, all enquiries, contact messages, and full Insert/Update/Delete screens for buyers, sellers, locations, property types, properties, enquiries and reviews (dropdowns instead of raw IDs).
- **UI**: custom design system (no Bootstrap), light/dark mode, toasts and confirm dialogs, skeleton loaders, responsive down to mobile, keyboard-friendly.

## Getting started

```bash
npm install
cp .env.example .env     # set VITE_API_BASE if your API URL differs
npm run dev
```

### Option A: your PHP API (XAMPP)
Put the `RealEstateAPI` folder in `htdocs`, start Apache + MySQL, then `npm run dev`.

### Option B: no PHP needed
```bash
npm run mock       # terminal 1
npm run dev:mock   # terminal 2
```
See `mock-server/README.md` for demo logins.

## Configuration (`.env`)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE` | `http://localhost/RealEstateAPI` | Base URL of the API |
| `VITE_ADMIN_USER` / `VITE_ADMIN_PASSWORD` | `admin` / `123` | Admin login (the API has no admin table) |

## API endpoints used

`buyer.php`, `sellerapi.php`, `buyerlogin.php`, `sellerlogin.php`, `Propertiesapi.php`, `locationapi.php`, `propertytype.php`, `enquiryapi.php`, `reviewapi.php`, plus `uploads/` for photos. Seller replies are stored in the Inquiry table as rows with `Status = "Reply"` and a `[[R<id>]]` tag (max 230 characters).

## Project structure

```
src/
  api/         axios client + error helper
  context/     theme, toast, confirm and auth providers
  hooks/       useProperties, useLookups, useEnquiries, useFavorites ...
  components/  navbar, footer, property card, forms, UI helpers
  pages/       Home, Properties, ViewProperty, About, Contact, NotFound
  auth/        login + register pages
  dashboard/   buyer + seller dashboards
  admin/       admin dashboard + generic CrudPage and table configs
  styles/      design system CSS
mock-server/   zero-dependency mock of the PHP API
```

## Notes

- Passwords are stored in plain text by the existing PHP API. Hash them server-side before any real deployment.
- Contact-form messages and favorites are kept in the browser (`localStorage`); the API has no tables for them.

## Scripts

`npm run dev` · `dev:mock` · `mock` · `build` · `preview` · `lint`

## License
MIT
