# Mock API

A zero-dependency Node stand-in for the PHP `RealEstateAPI`, so the app runs without XAMPP/MySQL.

```bash
npm run mock        # http://localhost:4000/RealEstateAPI/
npm run dev:mock    # in a second terminal: the React app pointed at the mock
```

Data lives in memory and resets on restart. Demo logins: buyer `demo@buyer.com` / `demo123`, seller `demo@seller.com` / `demo123`, admin `admin` / `123`.
