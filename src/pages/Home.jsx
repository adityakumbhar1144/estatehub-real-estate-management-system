import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import PropertyCard from "../components/PropertyCard";
import { CardSkeletons } from "../components/ui";
import useLookups from "../hooks/useLookups";
import useProperties from "../hooks/useProperties";
import useFavorites from "../hooks/useFavorites";
import { formatPrice, pick } from "../utils/session";
import { imageUrl } from "../config";
import heroImg from "../assets/img4.jpg";
import sideImg from "../assets/img2.jpg";

const TYPE_ICONS = { 1: "building", 2: "home", 3: "layers", 4: "map", 5: "bed" };

function Home() {
    const navigate = useNavigate();
    const { types, locations } = useLookups();
    const { properties, loading } = useProperties();
    const { isSaved, toggle } = useFavorites();

    const [form, setForm] = useState({ listing: "1", search: "", type: "", location: "" });
    const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

    const search = (e) => {
        e.preventDefault();
        const q = new URLSearchParams();
        Object.entries(form).forEach(([k, v]) => v && q.set(k, v.trim ? v.trim() : v));
        navigate(`/properties?${q.toString()}`);
    };

    const latest = useMemo(
        () => [...properties]
            .sort((a, b) => new Date(b.ListedDate) - new Date(a.ListedDate) || Number(pick(b, "PropertyID")) - Number(pick(a, "PropertyID")))
            .slice(0, 6),
        [properties]
    );
    const spotlight = latest[0];

    const countByType = (id) => properties.filter((p) => Number(p.typeId) === Number(id)).length;
    const cities = new Set(properties.map((p) => p.locId)).size;
    const sellers = new Set(properties.map((p) => p.SellerID)).size;

    return (
        <>
            {/* ---------- Hero ---------- */}
            <section className="hero">
                <div className="container hero-grid">
                    <div className="hero-copy">
                        <h1>Find a place that already feels like home.</h1>
                        <p>
                            Flats, houses, villas and plots across Maharashtra, listed directly by their owners.
                            Compare, save and message sellers without a broker in between.
                        </p>
                        <div className="hero-actions">
                            <Link to="/properties" className="btn btn-primary btn-lg">Browse properties</Link>
                            <Link to="/register-seller" className="btn btn-outline btn-lg">List your property</Link>
                        </div>
                        <dl className="hero-stats">
                            <div><dt>Listings</dt><dd className="num">{loading ? "–" : properties.length}</dd></div>
                            <div><dt>Cities</dt><dd className="num">{loading ? "–" : cities}</dd></div>
                            <div><dt>Sellers</dt><dd className="num">{loading ? "–" : sellers}</dd></div>
                        </dl>
                    </div>

                    <div className="hero-visual" aria-hidden={!spotlight}>
                        <img className="hero-img" src={heroImg} alt="Modern home exterior at dusk" />
                        <img className="hero-img-2" src={sideImg} alt="" />
                        {spotlight && (
                            <Link to={`/properties/${pick(spotlight, "PropertyID")}`} className="hero-float">
                                <img src={imageUrl(spotlight.ImageURL1)} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                                <div>
                                    <small>Just listed</small>
                                    <strong>{spotlight.Title}</strong>
                                    <span className="num">{formatPrice(spotlight.Price)}{Number(spotlight.ListingTypeId) === 2 && " / month"}</span>
                                </div>
                            </Link>
                        )}
                    </div>
                </div>

                <div className="container">
                    <form className="finder hero-finder" onSubmit={search}>
                        <div className="seg" role="tablist" aria-label="Listing type">
                            {[["1", "Buy"], ["2", "Rent"]].map(([v, l]) => (
                                <button type="button" key={v} role="tab" aria-selected={form.listing === v} className={form.listing === v ? "on" : ""} onClick={() => set("listing", v)}>{l}</button>
                            ))}
                        </div>
                        <div className="finder-grid home">
                            <div className="field finder-search">
                                <label htmlFor="h-search">What are you looking for?</label>
                                <div className="input-icon">
                                    <Icon name="search" size={18} />
                                    <input id="h-search" className="input" placeholder="Title, area or keyword" value={form.search} onChange={(e) => set("search", e.target.value)} />
                                </div>
                            </div>
                            <div className="field">
                                <label htmlFor="h-type">Property type</label>
                                <select id="h-type" className="select" value={form.type} onChange={(e) => set("type", e.target.value)}>
                                    <option value="">All types</option>
                                    {Object.entries(types).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                                </select>
                            </div>
                            <div className="field">
                                <label htmlFor="h-loc">Location</label>
                                <select id="h-loc" className="select" value={form.location} onChange={(e) => set("location", e.target.value)}>
                                    <option value="">All locations</option>
                                    {Object.entries(locations).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                                </select>
                            </div>
                            <button className="btn btn-primary btn-lg finder-go"><Icon name="search" size={18} /> Search</button>
                        </div>
                    </form>
                </div>
            </section>

            {/* ---------- Browse by type ---------- */}
            <section className="section tight">
                <div className="container">
                    <div className="section-head">
                        <div>
                            <h2>Browse by property type</h2>
                            <p>Start with the kind of place you have in mind.</p>
                        </div>
                    </div>
                    <div className="type-grid">
                        {Object.entries(types).map(([id, name]) => (
                            <Link key={id} to={`/properties?type=${id}`} className="type-card">
                                <span className="type-icon"><Icon name={TYPE_ICONS[id] || "home"} size={24} /></span>
                                <strong>{name}</strong>
                                <small>{loading ? "…" : `${countByType(id)} listing${countByType(id) === 1 ? "" : "s"}`}</small>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ---------- Latest ---------- */}
            <section className="section alt">
                <div className="container">
                    <div className="section-head">
                        <div>
                            <h2>Latest listings</h2>
                            <p>Fresh on the market this month.</p>
                        </div>
                        <Link to="/properties" className="btn btn-outline">View all properties <Icon name="arrow-right" size={16} /></Link>
                    </div>
                    {loading ? <CardSkeletons count={3} /> : latest.length === 0 ? (
                        <p className="muted">No properties have been listed yet.</p>
                    ) : (
                        <div className="prop-grid">
                            {latest.map((p) => (
                                <PropertyCard key={pick(p, "PropertyID")} property={p} types={types} locations={locations}
                                    saved={isSaved(pick(p, "PropertyID"))} onToggleSave={toggle} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ---------- How it works (a real sequence) ---------- */}
            <section className="section">
                <div className="container">
                    <div className="section-head center">
                        <h2>From search to site visit in three steps</h2>
                        <p>No agents, no commission. You deal with the owner.</p>
                    </div>
                    <ol className="steps">
                        <li>
                            <span className="step-no">1</span>
                            <h3>Search and shortlist</h3>
                            <p>Filter by city, budget and bedrooms. Tap the heart to save the places you like.</p>
                        </li>
                        <li>
                            <span className="step-no">2</span>
                            <h3>Message the seller</h3>
                            <p>Send an enquiry from the property page. The reply appears in your dashboard.</p>
                        </li>
                        <li>
                            <span className="step-no">3</span>
                            <h3>Visit and decide</h3>
                            <p>Agree a time directly with the owner, then leave a review for the next buyer.</p>
                        </li>
                    </ol>
                </div>
            </section>

            {/* ---------- Why ---------- */}
            <section className="section alt">
                <div className="container split">
                    <div className="split-media">
                        <img src={sideImg} alt="Bright living room in a family home" loading="lazy" />
                    </div>
                    <div>
                        <h2>Built around buyers and sellers, not brokers</h2>
                        <ul className="feature-list">
                            <li><Icon name="shield" size={22} /><div><h4>Direct from the owner</h4><p>Every listing is posted and managed by its seller.</p></div></li>
                            <li><Icon name="message" size={22} /><div><h4>One inbox for enquiries</h4><p>Questions and replies stay together, so nothing gets lost.</p></div></li>
                            <li><Icon name="star" size={22} /><div><h4>Honest reviews</h4><p>Only registered buyers can review a property.</p></div></li>
                            <li><Icon name="calculator" size={22} /><div><h4>Know your EMI up front</h4><p>Every property for sale has a built-in loan calculator.</p></div></li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* ---------- CTA ---------- */}
            <section className="cta-band">
                <div className="container cta-inner">
                    <div>
                        <h2>Have a property to sell or rent?</h2>
                        <p>Create a free seller account and publish your first listing in minutes.</p>
                    </div>
                    <Link to="/register-seller" className="btn btn-accent btn-lg">Start listing <Icon name="arrow-right" size={18} /></Link>
                </div>
            </section>
        </>
    );
}

export default Home;
