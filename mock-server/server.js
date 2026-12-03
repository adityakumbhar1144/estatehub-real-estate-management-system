// Mock of the PHP "RealEstateAPI" — zero dependencies, in-memory data.
// Run:  node server.js   (PORT env var, default 4000)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as seed from "./seed.js";

const PORT = process.env.PORT || 4000;
const BASE = "/RealEstateAPI/";
const UPLOADS = path.join(path.dirname(fileURLToPath(import.meta.url)), "uploads");

// In-memory tables (copied so a restart resets everything)
const db = Object.fromEntries(
  ["locations", "types", "sellers", "buyers", "properties", "reviews", "enquiries"].map(
    (k) => [k, structuredClone(seed[k])]
  )
);

// ---------- helpers ----------
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

const send = (res, data, status = 200) => {
  res.writeHead(status, { ...CORS, "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

const readBody = (req) =>
  new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });

const readJson = async (req) => {
  try {
    return JSON.parse((await readBody(req)).toString() || "{}");
  } catch {
    return {};
  }
};

const nextId = (rows, key) => rows.reduce((m, r) => Math.max(m, Number(r[key])), 0) + 1;
const blank = (v) => v === undefined || v === null || String(v).trim() === "";

// Minimal multipart/form-data parser -> { fields, files }
function parseMultipart(buf, contentType) {
  const boundary = /boundary=(?:"([^"]+)"|([^;]+))/.exec(contentType || "");
  const out = { fields: {}, files: {} };
  if (!boundary) return out;
  const sep = Buffer.from("--" + (boundary[1] || boundary[2]));
  let pos = buf.indexOf(sep);
  while (pos !== -1) {
    const start = pos + sep.length;
    const next = buf.indexOf(sep, start);
    if (next === -1) break;
    let part = buf.subarray(start, next);
    if (part.subarray(0, 2).toString() === "\r\n") part = part.subarray(2);
    if (part.subarray(-2).toString() === "\r\n") part = part.subarray(0, -2);
    const split = part.indexOf("\r\n\r\n");
    if (split !== -1) {
      const head = part.subarray(0, split).toString();
      const body = part.subarray(split + 4);
      const name = /name="([^"]*)"/.exec(head)?.[1];
      const filename = /filename="([^"]*)"/.exec(head)?.[1];
      if (name) {
        if (filename !== undefined) {
          if (filename) out.files[name] = { filename, data: body };
        } else out.fields[name] = body.toString();
      }
    }
    pos = next;
  }
  return out;
}

// ---------- generic CRUD for the "simple" tables ----------
// cfg: table, id (primary key), fields (writable columns), required, label
function crud(cfg) {
  const rows = () => db[cfg.table];
  return async (req, res) => {
    const m = req.method;
    if (m === "GET") return send(res, rows());
    const b = await readJson(req);
    const fail = (msg) => send(res, { status: false, msg });

    if (m === "POST") {
      const missing = cfg.required.find((f) => blank(b[f]));
      if (missing) return fail(`${missing} is required`);
      if (cfg.validate) {
        const err = cfg.validate(b);
        if (err) return fail(err);
      }
      const row = { [cfg.id]: cfg.autoId === false ? Number(b[cfg.id]) : nextId(rows(), cfg.id) };
      cfg.fields.forEach((f) => (row[f] = b[f] ?? ""));
      rows().push(row);
      return send(res, { status: true, msg: `${cfg.label} added successfully` });
    }

    const row = rows().find((r) => String(r[cfg.id]) === String(b[cfg.id]));
    if (!row) return fail(`${cfg.label} not found`);

    if (m === "PUT") {
      if (cfg.validate) {
        const err = cfg.validate(b, row);
        if (err) return fail(err);
      }
      cfg.fields.forEach((f) => {
        if (b[f] !== undefined) row[f] = b[f];
      });
      return send(res, { status: true, msg: `${cfg.label} updated successfully` });
    }
    if (m === "DELETE") {
      db[cfg.table] = rows().filter((r) => r !== row);
      cfg.onDelete?.(row);
      return send(res, { status: true, msg: `${cfg.label} deleted successfully` });
    }
    return send(res, { status: false, msg: "Method not allowed" }, 405);
  };
}

const emailTaken = (table) => (b, self) =>
  db[table].some((r) => r !== self && r.Email.toLowerCase() === String(b.Email ?? "").toLowerCase())
    ? "Email already registered"
    : null;

// ---------- login ----------
const login = (table, key) => async (req, res) => {
  if (req.method !== "POST") return send(res, { status: false, msg: "Method not allowed" }, 405);
  const { Email, Password } = await readJson(req);
  const user = db[table].find(
    (r) => r.Email.toLowerCase() === String(Email ?? "").toLowerCase() && r.Password === Password
  );
  return user
    ? send(res, { status: true, msg: "Login successful", [key]: user })
    : send(res, { status: false, msg: "Invalid email or password" });
};

// ---------- properties (multipart POST, JSON PUT/DELETE) ----------
const PROP_FIELDS = ["SellerID", "Title", "Description", "typeId", "locId", "ListingTypeId",
  "Address", "State", "ZipCode", "Price", "Area", "Bedrooms", "Bathrooms", "ListedDate"];
const PROP_NUMERIC = ["SellerID", "typeId", "locId", "ListingTypeId", "Price", "Area", "Bedrooms", "Bathrooms"];
const PROP_REQUIRED = ["SellerID", "Title", "typeId", "locId", "Address", "Price"];

const coerce = (src) => {
  const out = {};
  PROP_FIELDS.forEach((f) => {
    if (src[f] === undefined) return;
    out[f] = PROP_NUMERIC.includes(f) ? Number(src[f]) || 0 : String(src[f]);
  });
  return out;
};

async function properties(req, res) {
  const m = req.method;
  if (m === "GET") return send(res, db.properties);

  if (m === "POST") {
    const { fields, files } = parseMultipart(await readBody(req), req.headers["content-type"]);
    const missing = PROP_REQUIRED.find((f) => blank(fields[f]));
    if (missing) return send(res, { error: `${missing} is required` }, 400);
    const file = files.ImageURL1;
    if (!file) return send(res, { error: "Property image is required" }, 400);
    if (!/\.(jpe?g|png|gif|webp)$/i.test(file.filename))
      return send(res, { error: "Only JPG, PNG, GIF or WEBP images are allowed" }, 400);

    const name = `${Date.now()}_${crypto.randomBytes(3).toString("hex")}${path.extname(file.filename).toLowerCase()}`;
    fs.writeFileSync(path.join(UPLOADS, name), file.data);
    db.properties.push({
      PropertyID: nextId(db.properties, "PropertyID"),
      ...coerce(fields),
      ListedDate: fields.ListedDate || new Date().toISOString().slice(0, 10),
      ImageURL1: name,
    });
    return send(res, { message: "Property added" });
  }

  const b = await readJson(req);
  const row = db.properties.find((r) => String(r.PropertyID) === String(b.PropertyID));
  if (blank(b.PropertyID)) return send(res, { error: "PropertyID is required" }, 400);
  if (!row) return send(res, { error: "Property not found" }, 404);

  if (m === "PUT") {
    Object.assign(row, coerce(b)); // ImageURL1 is deliberately never touched
    return send(res, { message: "Property updated" });
  }
  if (m === "DELETE") {
    db.properties = db.properties.filter((r) => r !== row);
    db.enquiries = db.enquiries.filter((e) => String(e.PropertyID) !== String(row.PropertyID));
    db.reviews = db.reviews.filter((r) => String(r.PropertyID) !== String(row.PropertyID));
    return send(res, { message: "Property deleted" });
  }
  return send(res, { error: "Method not allowed" }, 405);
}

// ---------- route table ----------
const person = ["FullName", "Email", "Password", "Phone"];
const routes = {
  "buyer.php": crud({ table: "buyers", id: "BuyerId", fields: person, required: person, label: "Buyer", validate: emailTaken("buyers") }),
  "sellerapi.php": crud({ table: "sellers", id: "SellerID", fields: person, required: person, label: "Seller", validate: emailTaken("sellers") }),
  "buyerlogin.php": login("buyers", "buyer"),
  "sellerlogin.php": login("sellers", "seller"),
  "Propertiesapi.php": properties,
  "locationapi.php": crud({ table: "locations", id: "locId", fields: ["locName"], required: ["locName"], label: "Location" }),
  "propertytype.php": crud({ table: "types", id: "typeId", fields: ["typeNm"], required: ["typeNm"], label: "Property type" }),
  "reviewapi.php": crud({
    table: "reviews", id: "ReviewID", label: "Review",
    fields: ["BuyerID", "PropertyID", "Rating", "Comments", "ReviewDate"],
    required: ["BuyerID", "PropertyID", "Rating", "Comments"],
  }),
  "enquiryapi.php": crud({
    table: "enquiries", id: "InquiryID", label: "Enquiry",
    fields: ["BuyerID", "PropertyID", "InquiryDate", "Message", "Status"],
    required: ["BuyerID", "PropertyID", "Message"],
    validate: (b) => (String(b.Message ?? "").length > 230 ? "Message must be 230 characters or less" : null),
  }),
};

// ---------- server ----------
http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, CORS);
      return res.end();
    }
    const { pathname } = new URL(req.url, "http://localhost");
    if (!pathname.startsWith(BASE)) return send(res, { error: "Not found" }, 404);
    const rest = decodeURIComponent(pathname.slice(BASE.length));

    if (rest.startsWith("uploads/")) {
      const file = path.join(UPLOADS, path.basename(rest));
      if (!fs.existsSync(file)) return send(res, { error: "Not found" }, 404);
      const ext = path.extname(file).slice(1).toLowerCase();
      res.writeHead(200, { ...CORS, "Content-Type": `image/${ext === "jpg" ? "jpeg" : ext}` });
      return fs.createReadStream(file).pipe(res);
    }

    const handler = routes[rest];
    if (!handler) return send(res, { error: "Not found" }, 404);
    try {
      await handler(req, res);
    } catch (err) {
      console.error(err);
      send(res, { status: false, msg: "Server error" }, 500);
    }
  })
  .listen(PORT, () => console.log(`Mock RealEstateAPI running at http://localhost:${PORT}${BASE}`));
