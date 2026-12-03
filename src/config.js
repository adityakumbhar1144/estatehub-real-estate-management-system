// ======================================================
// Central place for configuration.
// The API address comes from .env (VITE_API_BASE); the default is the
// RealEstateAPI folder inside XAMPP htdocs.
// ======================================================

export const API_BASE = (
    import.meta.env.VITE_API_BASE || "http://localhost/RealEstateAPI"
).replace(/\/$/, "");

export const API = {
    buyer: `${API_BASE}/buyer.php`,
    seller: `${API_BASE}/sellerapi.php`,
    buyerLogin: `${API_BASE}/buyerlogin.php`,
    sellerLogin: `${API_BASE}/sellerlogin.php`,
    property: `${API_BASE}/Propertiesapi.php`,
    location: `${API_BASE}/locationapi.php`,
    propertyType: `${API_BASE}/propertytype.php`,
    enquiry: `${API_BASE}/enquiryapi.php`,
    review: `${API_BASE}/reviewapi.php`,
};

// The PHP API has no admin table, so the admin login is checked here.
export const ADMIN = {
    user: import.meta.env.VITE_ADMIN_USER || "admin",
    password: import.meta.env.VITE_ADMIN_PASSWORD || "123",
};

export const SITE = {
    name: "EstateHub",
    phone: "+91 98765 43210",
    email: "info@estatehub.com",
    address: "Main Road, City Center, Sangli, Maharashtra",
    hours: "Mon - Sat, 9:00 AM - 7:00 PM",
};

export const imageUrl = (image) => {
    if (!image) return "";
    if (String(image).startsWith("http")) return image;
    return `${API_BASE}/uploads/${image}`;
};

// Property listing types stored in ListingTypeId
export const LISTING = { 1: "For Sale", 2: "For Rent" };
