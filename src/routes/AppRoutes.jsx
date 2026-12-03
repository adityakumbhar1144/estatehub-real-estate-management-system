import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Properties from "../pages/Properties";
import ViewProperty from "../pages/ViewProperty";
import NotFound from "../pages/NotFound";

import AdminLogin from "../auth/AdminLogin";
import BuyerLogin from "../auth/BuyerLogin";
import SellerLogin from "../auth/SellerLogin";
import Register from "../auth/Register";

import BuyerDashboard from "../dashboard/BuyerDashboard";
import SellerDashboard from "../dashboard/SellerDashboard";
import AdminDashboard from "../admin/AdminDashboard";
import CrudPage from "../admin/CrudPage";
import { CONFIGS } from "../admin/configs";
import ProtectedRoute from "../components/ProtectedRoute";

const admin = (element) => <ProtectedRoute role="admin">{element}</ProtectedRoute>;

function AppRoutes() {
  return (
    <Routes>
      {/* Main pages */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/properties" element={<Properties />} />
      <Route path="/properties/:id" element={<ViewProperty />} />

      {/* Register */}
      <Route path="/register-buyer" element={<Register role="buyer" />} />
      <Route path="/register-seller" element={<Register role="seller" />} />

      {/* Login */}
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/buyer-login" element={<BuyerLogin />} />
      <Route path="/seller-login" element={<SellerLogin />} />

      {/* Dashboards */}
      <Route path="/buyer-dashboard" element={<ProtectedRoute role="buyer"><BuyerDashboard /></ProtectedRoute>} />
      <Route path="/seller-dashboard" element={<ProtectedRoute role="seller"><SellerDashboard /></ProtectedRoute>} />
      <Route path="/admin-dashboard" element={admin(<AdminDashboard />)} />

      {/* Admin tables */}
      <Route path="/buyer" element={admin(<CrudPage config={CONFIGS.buyer} />)} />
      <Route path="/seller" element={admin(<CrudPage config={CONFIGS.seller} />)} />
      <Route path="/location" element={admin(<CrudPage config={CONFIGS.location} />)} />
      <Route path="/property-type" element={admin(<CrudPage config={CONFIGS.propertyType} />)} />
      <Route path="/property" element={admin(<CrudPage config={CONFIGS.property} />)} />
      <Route path="/enquiry" element={admin(<CrudPage config={CONFIGS.enquiry} />)} />
      <Route path="/review" element={admin(<CrudPage config={CONFIGS.review} />)} />

      {/* Anything else */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
