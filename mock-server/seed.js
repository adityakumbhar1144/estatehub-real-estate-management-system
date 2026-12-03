// Demo data for the mock API. Shapes match the original PHP/MySQL tables.

export const locations = [
  { locId: 1, locName: "Kolhapur" },
  { locId: 2, locName: "Pune" },
  { locId: 3, locName: "Mumbai" },
  { locId: 8, locName: "Sangli" },
];

export const types = [
  { typeId: 1, typeNm: "Flat" },
  { typeId: 2, typeNm: "House" },
  { typeId: 3, typeNm: "Villa" },
  { typeId: 4, typeNm: "Plot" },
  { typeId: 5, typeNm: "Guesthouse" },
];

export const sellers = [
  { SellerID: 1, FullName: "Demo Seller", Email: "demo@seller.com", Password: "demo123", Phone: "9822012345" },
  { SellerID: 2, FullName: "Anita Deshmukh", Email: "anita@deshmukhrealty.in", Password: "anita123", Phone: "9890123456" },
  { SellerID: 3, FullName: "Rahul Patil", Email: "rahul@patilestates.in", Password: "rahul123", Phone: "9765432100" },
];

export const buyers = [
  { BuyerId: 1, FullName: "Demo Buyer", Email: "demo@buyer.com", Password: "demo123", Phone: "9876543210" },
  { BuyerId: 2, FullName: "Sneha Kulkarni", Email: "sneha@example.com", Password: "sneha123", Phone: "9988776655" },
  { BuyerId: 3, FullName: "Amit Jadhav", Email: "amit@example.com", Password: "amit1234", Phone: "9123456780" },
];

// ListingTypeId: 1 = for sale, 2 = for rent (rent price is per month)
const p = (PropertyID, SellerID, Title, Description, typeId, locId, ListingTypeId, Address, ZipCode, Price, Area, Bedrooms, Bathrooms, ListedDate, img) => ({
  PropertyID, SellerID, Title, Description, typeId, locId, ListingTypeId,
  Address, State: "Maharashtra", ZipCode, Price, Area, Bedrooms, Bathrooms,
  ListedDate, ImageURL1: `img${img}.jpg`,
});

export const properties = [
  p(1, 1, "Sunrise 2 BHK Apartment", "Bright, east-facing flat on the 5th floor with a covered parking slot and 24x7 water supply.", 1, 1, 1, "Rajarampuri 5th Lane, Kolhapur", "416008", 4200000, 980, 2, 2, "2026-01-12", 1),
  p(2, 1, "Lakeview Row House", "Corner row house near Rankala Lake with a private terrace and a small garden.", 2, 1, 1, "Tarabai Park, Kolhapur", "416003", 7800000, 1650, 3, 3, "2026-02-03", 2),
  p(3, 2, "Hinjewadi Premium 3 BHK", "Spacious flat in a gated society with clubhouse, gym and a walk to the IT park.", 1, 2, 1, "Phase 1, Hinjewadi, Pune", "411057", 9500000, 1420, 3, 3, "2026-02-18", 3),
  p(4, 2, "Baner Designer Villa", "Four-bedroom villa with a private garden, home theatre room and two-car parking.", 3, 2, 1, "Baner Road, Pune", "411045", 31500000, 3200, 4, 5, "2026-03-07", 4),
  p(5, 3, "Marine Drive Sea-facing Flat", "Fully furnished 2 BHK with an unobstructed sea view, lift and round-the-clock security.", 1, 3, 1, "Netaji Subhash Road, Marine Drive, Mumbai", "400020", 45000000, 1100, 2, 2, "2026-03-21", 5),
  p(6, 3, "Andheri Compact 1 BHK for Rent", "Well-connected 1 BHK five minutes from the metro, semi-furnished, ideal for a couple.", 1, 3, 2, "Lokhandwala Complex, Andheri West, Mumbai", "400053", 38000, 520, 1, 1, "2026-04-02", 1),
  p(7, 1, "Sangli Residential Plot", "NA-approved 2,400 sq.ft plot on a 30 ft road, clear title and ready for construction.", 4, 8, 1, "Vishrambag, Sangli", "416416", 3200000, 2400, 0, 0, "2026-04-15", 2),
  p(8, 2, "Kothrud Family House for Rent", "Independent 3 BHK house with a courtyard and parking, close to schools and the market.", 2, 2, 2, "Kothrud, Pune", "411038", 52000, 1800, 3, 3, "2026-05-09", 3),
  p(9, 3, "Powai Lake View 2 BHK for Rent", "Modern 2 BHK with a balcony facing the lake, modular kitchen and covered parking.", 1, 3, 2, "Hiranandani Gardens, Powai, Mumbai", "400076", 85000, 1050, 2, 2, "2026-05-28", 5),
  p(10, 1, "Miraj Road Guesthouse", "Eight-room guesthouse with a dining hall and caretaker quarters, running business.", 5, 8, 1, "Miraj Road, Sangli", "416410", 14500000, 4800, 8, 8, "2026-06-11", 4),
  p(11, 2, "Shahupuri Studio for Rent", "Compact furnished studio for a single professional, Wi-Fi and housekeeping included.", 1, 1, 2, "Shahupuri, Kolhapur", "416001", 12000, 380, 1, 1, "2026-07-04", 1),
  p(12, 3, "Aundh Garden Villa", "Three-bedroom villa with a landscaped lawn, solar water heating and a servant room.", 3, 2, 1, "Aundh, Pune", "411007", 24800000, 2600, 3, 4, "2026-08-19", 2),
];

export const reviews = [
  { ReviewID: 1, BuyerID: 1, PropertyID: 1, Rating: 5, Comments: "Exactly as described. Great light and a very friendly society.", ReviewDate: "2026-02-10" },
  { ReviewID: 2, BuyerID: 2, PropertyID: 1, Rating: 4, Comments: "Good value for the area. Parking is a little tight.", ReviewDate: "2026-03-01" },
  { ReviewID: 3, BuyerID: 3, PropertyID: 3, Rating: 5, Comments: "Excellent amenities and a quick commute to the office.", ReviewDate: "2026-03-14" },
  { ReviewID: 4, BuyerID: 1, PropertyID: 4, Rating: 5, Comments: "Stunning villa, the garden is a real highlight.", ReviewDate: "2026-04-02" },
  { ReviewID: 5, BuyerID: 2, PropertyID: 5, Rating: 4, Comments: "The view is unbeatable. Pricey, but worth it.", ReviewDate: "2026-04-20" },
];

// A seller reply is its own row: Status "Reply", Message "[[R<enquiryId>]] text".
export const enquiries = [
  { InquiryID: 1, BuyerID: 1, PropertyID: 1, InquiryDate: "2026-02-05", Message: "Hi, is this flat still available? Can I visit this weekend?", Status: "Responded" },
  { InquiryID: 2, BuyerID: 1, PropertyID: 1, InquiryDate: "2026-02-05", Message: "[[R1]] Yes, it is available. Saturday 11 AM works for a visit.", Status: "Reply" },
  { InquiryID: 3, BuyerID: 2, PropertyID: 4, InquiryDate: "2026-04-08", Message: "Is the price negotiable for an immediate purchase?", Status: "Pending" },
  { InquiryID: 4, BuyerID: 3, PropertyID: 6, InquiryDate: "2026-05-02", Message: "Is the rent inclusive of maintenance charges?", Status: "Pending" },
];
