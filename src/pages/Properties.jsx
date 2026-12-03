import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PropertyCard from "../components/PropertyCard";
import Icon from "../components/Icon";
import { CardSkeletons, Empty, PageHero, Pagination } from "../components/ui";
import useLookups from "../hooks/useLookups";
import useProperties from "../hooks/useProperties";
import useFavorites from "../hooks/useFavorites";
import { pick } from "../utils/session";

const PER_PAGE = 9;

// price ranges (in rupees). Sale and rent have their own scale.
const SALE_RANGES = [
    { key: "s1", label: "Under ₹25 Lakh", min: 0, max: 2500000 },
    { key: "s2", label: "₹25 - ₹50 Lakh", min: 2500000, max: 5000000 },
    { key: "s3", label: "₹50 Lakh - ₹1 Crore", min: 5000000, max: 10000000 },
    { key: "s4", label: "Above ₹1 Crore", min: 10000000, max: Infinity },
];
const RENT_RANGES = [
    { key: "r1", label: "Under ₹15,000", min: 0, max: 15000 },
    { key: "r2", label: "₹15,000 - ₹30,000", min: 15000, max: 30000 },
    { key: "r3", label: "₹30,000 - ₹60,000", min: 30000, max: 60000 },
    { key: "r4", label: "Above ₹60,000", min: 60000, max: Infinity },
];

function Properties() {
    const [params, setParams] = useSearchParams();
    const { types, locations } = useLookups();
    const { properties, loading, error, reload } = useProperties();
    const { isSaved, toggle } = useFavorites();
    const [view, setView] = useState("grid");

    // every filter lives in the URL, so results can be shared and the back button works
    const get = (k) => params.get(k) || "";
    const setParam = (k, v) => {
        const next = new URLSearchParams(params);
        if (v) next.set(k, v); else next.delete(k);
        if (k !== "page") next.delete("page");
        if (k === "listing") next.delete("price");
        setParams(next, { replace: true });
    };

    const search = get("search"), type = get("type"), location = get("location");
    const listing = get("listing"), price = get("price"), beds = get("beds");
    const sort = get("sort") || "newest";
    const page = Math.max(1, Number(get("page")) || 1);

    const ranges = listing === "2" ? RENT_RANGES : SALE_RANGES;

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const range = ranges.find((r) => r.key === price);

        const list = properties.filter((p) => {
            if (q) {
                const hay = [p.Title, p.Description, p.Address, locations[p.locId], types[p.typeId]]
                    .join(" ").toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (type && String(p.typeId) !== type) return false;
            if (location && String(p.locId) !== location) return false;
            if (listing && String(p.ListingTypeId) !== listing) return false;
            if (beds && Number(p.Bedrooms) < Number(beds)) return false;
            if (range) {
                const v = Number(p.Price);
                if (v < range.min || v >= range.max) return false;
            }
            return true;
        });

        const by = {
            "price-asc": (a, b) => Number(a.Price) - Number(b.Price),
            "price-desc": (a, b) => Number(b.Price) - Number(a.Price),
            newest: (a, b) => new Date(b.ListedDate) - new Date(a.ListedDate) || Number(pick(b, "PropertyID")) - Number(pick(a, "PropertyID")),
        };
        return [...list].sort(by[sort] || by.newest);
    }, [properties, search, type, location, listing, price, beds, sort, ranges, types, locations]);

    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const current = Math.min(page, pages);
    const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

    const activeFilters = [search, type, location, listing, price, beds].filter(Boolean).length;
    const clearAll = () => setParams({}, { replace: true });

    return (
        <>
            <PageHero title="Find your perfect property" crumbs={[<Link to="/" key="h">Home</Link>, "Properties"]}>
                Search by place, type, budget and bedrooms. Every listing comes straight from the owner.
            </PageHero>

            <section className="container finder-wrap">
                <div className="finder">
                    <div className="seg" role="tablist" aria-label="Listing type">
                        {[["", "All"], ["1", "Buy"], ["2", "Rent"]].map(([v, l]) => (
                            <button key={l} role="tab" aria-selected={listing === v} className={listing === v ? "on" : ""} onClick={() => setParam("listing", v)}>{l}</button>
                        ))}
                    </div>
                    <div className="finder-grid">
                        <div className="field finder-search">
                            <label htmlFor="f-search">Search</label>
                            <div className="input-icon">
                                <Icon name="search" size={18} />
                                <input id="f-search" className="input" placeholder="Title, area or keyword" value={search} onChange={(e) => setParam("search", e.target.value)} />
                            </div>
                        </div>
                        <div className="field">
                            <label htmlFor="f-type">Property type</label>
                            <select id="f-type" className="select" value={type} onChange={(e) => setParam("type", e.target.value)}>
                                <option value="">All types</option>
                                {Object.entries(types).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                            </select>
                        </div>
                        <div className="field">
                            <label htmlFor="f-loc">Location</label>
                            <select id="f-loc" className="select" value={location} onChange={(e) => setParam("location", e.target.value)}>
                                <option value="">All locations</option>
                                {Object.entries(locations).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                            </select>
                        </div>
                        <div className="field">
                            <label htmlFor="f-price">Budget</label>
                            <select id="f-price" className="select" value={price} disabled={!listing} onChange={(e) => setParam("price", e.target.value)}
                                title={!listing ? "Choose Buy or Rent to filter by budget" : undefined}>
                                <option value="">{listing ? "Any budget" : "Pick Buy or Rent first"}</option>
                                {listing && ranges.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
                            </select>
                        </div>
                        <div className="field">
                            <label htmlFor="f-beds">Bedrooms</label>
                            <select id="f-beds" className="select" value={beds} onChange={(e) => setParam("beds", e.target.value)}>
                                <option value="">Any</option>
                                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+ bedrooms</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            <section className="container" style={{ paddingBottom: 88 }}>
                <div className="results-bar">
                    <div>
                        <h2>{loading ? "Loading properties…" : `${filtered.length} ${filtered.length === 1 ? "property" : "properties"} found`}</h2>
                        {activeFilters > 0 && (
                            <button className="btn btn-ghost btn-sm" onClick={clearAll}><Icon name="x" size={14} /> Clear {activeFilters} filter{activeFilters > 1 ? "s" : ""}</button>
                        )}
                    </div>
                    <div className="results-tools">
                        <select className="select" aria-label="Sort properties" value={sort} onChange={(e) => setParam("sort", e.target.value)}>
                            <option value="newest">Newest first</option>
                            <option value="price-asc">Price: low to high</option>
                            <option value="price-desc">Price: high to low</option>
                        </select>
                        <div className="seg small" aria-label="Layout">
                            <button className={view === "grid" ? "on" : ""} onClick={() => setView("grid")} aria-label="Grid view"><Icon name="grid" size={16} /></button>
                            <button className={view === "row" ? "on" : ""} onClick={() => setView("row")} aria-label="List view"><Icon name="list" size={16} /></button>
                        </div>
                    </div>
                </div>

                {loading && <CardSkeletons count={6} />}

                {!loading && error && (
                    <Empty icon="alert" title="We couldn't load the properties" action={<button className="btn btn-primary" onClick={reload}><Icon name="refresh" size={16} /> Try again</button>}>
                        {error} Check that the API is running and try again.
                    </Empty>
                )}

                {!loading && !error && filtered.length === 0 && (
                    <Empty icon="search" title="No properties match these filters" action={activeFilters > 0 && <button className="btn btn-primary" onClick={clearAll}>Clear all filters</button>}>
                        Try a different location, a wider budget or fewer bedrooms.
                    </Empty>
                )}

                {!loading && !error && filtered.length > 0 && (
                    <>
                        <div className={view === "row" ? "prop-list" : "prop-grid"}>
                            {visible.map((p) => (
                                <PropertyCard
                                    key={pick(p, "PropertyID")} property={p} types={types} locations={locations}
                                    layout={view} saved={isSaved(pick(p, "PropertyID"))} onToggleSave={toggle}
                                />
                            ))}
                        </div>
                        <Pagination page={current} pages={pages} onChange={(n) => { setParam("page", String(n)); window.scrollTo({ top: 220, behavior: "smooth" }); }} />
                    </>
                )}
            </section>

            <section className="cta-band">
                <div className="container cta-inner">
                    <div>
                        <h2>Can't find the right property?</h2>
                        <p>Tell us what you need and our team will search for you.</p>
                    </div>
                    <Link to="/contact" className="btn btn-accent btn-lg">Talk to our team <Icon name="arrow-right" size={18} /></Link>
                </div>
            </section>
        </>
    );
}

export default Properties;
