// Helpers for the logged-in buyer / seller / admin (stored in localStorage)

const read = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
};

// Find a field no matter how the database capitalised it (BuyerID / BuyerId / buyerid ...)
export const pick = (obj, name) => {
    if (!obj) return undefined;
    const key = Object.keys(obj).find(
        (k) => k.toLowerCase() === name.toLowerCase()
    );
    return key === undefined ? undefined : obj[key];
};

export const getBuyer = () => read("buyer");
export const getSeller = () => read("seller");
export const isAdmin = () => localStorage.getItem("admin") === "true";

export const buyerId = (b) => pick(b, "BuyerID");
export const sellerId = (s) => pick(s, "SellerID");

export const buyerName = (b) => pick(b, "FullName") || pick(b, "Name") || "Buyer";
export const sellerName = (s) => pick(s, "FullName") || pick(s, "Name") || "Seller";

export const logoutAll = () => {
    localStorage.removeItem("buyer");
    localStorage.removeItem("seller");
    localStorage.removeItem("admin");
};

// The old PHP API builds SQL by hand, so a quote (') would crash it.
// Clean user text before sending it.
export const clean = (text) =>
    String(text ?? "")
        .replace(/'/g, "’")
        .replace(/\\/g, "/")
        .replace(/[\u{10000}-\u{10FFFF}]/gu, "")
        .trim();

export const today = () => {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
};

// Price in Indian style. Rentals show "/ month".
export const formatPrice = (price) => {
    const value = Number(price);
    if (!value) return "-";
    if (value >= 10000000) return "₹" + (value / 10000000).toFixed(2) + " Cr";
    if (value >= 100000) return "₹" + (value / 100000).toFixed(2) + " Lakh";
    return "₹" + value.toLocaleString("en-IN");
};

export const formatDate = (d) => {
    if (!d) return "";
    const dt = new Date(String(d).replace(" ", "T"));
    return isNaN(dt)
        ? String(d)
        : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

// Shared validation rules (used with react-hook-form)
export const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const PHONE_RE = /^[0-9]{10}$/;

export const initials = (name) =>
    String(name || "?")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
