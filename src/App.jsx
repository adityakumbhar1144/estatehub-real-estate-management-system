import { BrowserRouter, useLocation } from "react-router-dom";

import AppProviders from "./context/AppProviders";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import AppRoutes from "./routes/AppRoutes";

// Dashboards and admin tables use the full width, so the footer is hidden there
const NO_FOOTER = ["/buyer-dashboard", "/seller-dashboard", "/admin-dashboard", "/buyer", "/seller", "/location", "/property-type", "/property", "/enquiry", "/review"];
const NO_CHROME = ["/buyer-login", "/seller-login", "/admin-login", "/register-buyer", "/register-seller"];

function Layout() {
  const { pathname } = useLocation();
  const bare = NO_CHROME.includes(pathname);
  const dash = NO_FOOTER.includes(pathname);

  return (
    <div className="app">
      <ScrollToTop />
      {!bare && <Navbar />}
      <div className="app-body">
        <AppRoutes />
      </div>
      {!bare && !dash && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <Layout />
      </AppProviders>
    </BrowserRouter>
  );
}

export default App;
