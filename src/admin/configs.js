import { API, LISTING } from "../config";
import { EMAIL_RE, PHONE_RE } from "../utils/session";
import { MAX_LEN } from "../utils/enquiry";

// Describes every admin table. CrudPage turns each config into a full
// Insert / Update / Delete screen (react-hook-form + axios).
//
//   idKey   : primary key column (also the key sent on PUT / DELETE)
//   refs    : other tables used to fill dropdowns (e.g. choose a seller by name)
//   fields  : form fields, in order. `rules` are react-hook-form validation rules.

const letters = { value: /^[A-Za-z .'-]+$/, message: "Only letters allowed" };

const person = (idKey, title, singular) => ({
    title, singular, idKey, idLabel: `${singular} ID`, url: idKey === "BuyerId" ? API.buyer : API.seller,
    fields: [
        { name: "FullName", label: "Full name", rules: { required: "Full name is required", pattern: letters } },
        { name: "Email", label: "Email", type: "email", rules: { required: "Email is required", pattern: { value: EMAIL_RE, message: "Enter a valid email address" } } },
        { name: "Phone", label: "Phone", type: "tel", rules: { required: "Phone is required", pattern: { value: PHONE_RE, message: "Phone must contain exactly 10 digits" } } },
        { name: "Password", label: "Password", type: "password", mask: true, rules: { required: "Password is required" } },
    ],
});

const RATINGS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${"★".repeat(n)} (${n})` }));

export const CONFIGS = {
    buyer: { ...person("BuyerId", "Buyers", "Buyer"), tab: "buyers", icon: "users" },
    seller: { ...person("SellerID", "Sellers", "Seller"), tab: "sellers", icon: "building" },

    location: {
        title: "Locations", singular: "Location", tab: "locations", icon: "pin",
        url: API.location, idKey: "locId", idLabel: "Location ID",
        fields: [
            { name: "locName", label: "Location name", rules: { required: "Location name is required", pattern: letters } },
        ],
    },

    propertyType: {
        title: "Property types", singular: "Property type", tab: "types", icon: "tag",
        url: API.propertyType, idKey: "typeId", idLabel: "Type ID",
        fields: [
            { name: "typeNm", label: "Type name", rules: { required: "Property type is required", pattern: letters } },
        ],
    },

    review: {
        title: "Reviews", singular: "Review", tab: "reviews", icon: "star",
        url: API.review, idKey: "ReviewID", idLabel: "Review ID",
        refs: {
            buyers: { url: API.buyer, value: "BuyerId", label: "FullName" },
            properties: { url: API.property, value: "PropertyID", label: "Title" },
        },
        fields: [
            { name: "BuyerID", label: "Buyer", ref: "buyers", rules: { required: "Choose a buyer" } },
            { name: "PropertyID", label: "Property", ref: "properties", rules: { required: "Choose a property" } },
            { name: "Rating", label: "Rating", options: RATINGS, defaultValue: "5", rules: { required: "Rating is required" } },
            { name: "ReviewDate", label: "Review date", type: "date", today: true, rules: { required: "Review date is required" } },
            { name: "Comments", label: "Comments", type: "textarea", full: true, rules: { required: "Comments are required", maxLength: { value: 250, message: "Keep it under 250 characters" } } },
        ],
    },

    enquiry: {
        title: "Enquiries", singular: "Enquiry", tab: "enquiryTable", icon: "message",
        url: API.enquiry, idKey: "InquiryID", idLabel: "Enquiry ID",
        note: "Seller replies are stored as rows with Status \"Reply\" and a [[R<id>]] tag. Edit them with care.",
        refs: {
            buyers: { url: API.buyer, value: "BuyerId", label: "FullName" },
            properties: { url: API.property, value: "PropertyID", label: "Title" },
        },
        fields: [
            { name: "BuyerID", label: "Buyer", ref: "buyers", rules: { required: "Choose a buyer" } },
            { name: "PropertyID", label: "Property", ref: "properties", rules: { required: "Choose a property" } },
            { name: "InquiryDate", label: "Date", type: "date", today: true, rules: { required: "Date is required" } },
            {
                name: "Status", label: "Status", defaultValue: "Pending",
                options: ["Pending", "Responded", "Reply"].map((s) => ({ value: s, label: s })),
                rules: { required: "Status is required" },
            },
            { name: "Message", label: "Message", type: "textarea", full: true, rules: { required: "Message is required", maxLength: { value: MAX_LEN, message: `Maximum ${MAX_LEN} characters` } } },
        ],
    },

    property: {
        title: "Properties", singular: "Property", tab: "properties", icon: "home",
        url: API.property, idKey: "PropertyID", idLabel: "Property ID", multipart: true, withImage: true,
        refs: {
            sellers: { url: API.seller, value: "SellerID", label: "FullName" },
            types: { url: API.propertyType, value: "typeId", label: "typeNm" },
            locations: { url: API.location, value: "locId", label: "locName" },
        },
        fields: [
            { name: "Title", label: "Title", full: true, rules: { required: "Title is required" } },
            { name: "Description", label: "Description", type: "textarea", full: true, table: false, rules: { required: "Description is required" } },
            { name: "SellerID", label: "Seller", ref: "sellers", rules: { required: "Choose a seller" } },
            { name: "typeId", label: "Type", ref: "types", rules: { required: "Choose a type" } },
            { name: "locId", label: "Location", ref: "locations", rules: { required: "Choose a location" } },
            { name: "ListingTypeId", label: "Listing", defaultValue: "1", options: Object.entries(LISTING).map(([value, label]) => ({ value, label })), rules: { required: "Choose a listing type" } },
            { name: "Address", label: "Address", full: true, table: false, rules: { required: "Address is required" } },
            { name: "State", label: "State", defaultValue: "Maharashtra", table: false, rules: { required: "State is required", pattern: { value: /^[A-Za-z ]+$/, message: "Only letters allowed" } } },
            { name: "ZipCode", label: "Zip code", table: false, rules: { required: "Zip code is required", pattern: { value: /^[0-9]{6}$/, message: "Zip code must be 6 digits" } } },
            { name: "Price", label: "Price (₹)", type: "number", rules: { required: "Price is required", min: { value: 1, message: "Price must be above 0" } } },
            { name: "Area", label: "Area (sq.ft)", type: "number", rules: { required: "Area is required", min: { value: 1, message: "Area must be above 0" } } },
            { name: "Bedrooms", label: "Bedrooms", type: "number", rules: { required: "Bedrooms is required", min: { value: 0, message: "Cannot be negative" } } },
            { name: "Bathrooms", label: "Bathrooms", type: "number", table: false, rules: { required: "Bathrooms is required", min: { value: 0, message: "Cannot be negative" } } },
            { name: "ListedDate", label: "Listed date", type: "date", today: true, table: false, rules: { required: "Listed date is required" } },
        ],
    },
};
