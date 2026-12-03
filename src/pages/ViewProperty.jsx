import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import client, { errorMessage } from "../api/client";
import { API, imageUrl, LISTING } from "../config";
import Icon from "../components/Icon";
import EnquiryForm from "../components/EnquiryForm";
import EmiCalculator from "../components/EmiCalculator";
import PropertyCard from "../components/PropertyCard";
import ReviewSection from "../components/ReviewSection";
import { Empty } from "../components/ui";
import useLookups from "../hooks/useLookups";
import useFavorites from "../hooks/useFavorites";
import useToast from "../hooks/useToast";
import { addRecent } from "../utils/recent";
import { formatDate, formatPrice, pick } from "../utils/session";
import fallback from "../assets/img1.jpg";

function ViewProperty() {
    const { id } = useParams();
    const { types, locations } = useLookups();
    const { isSaved, toggle } = useFavorites();
    const toast = useToast();

    const [all, setAll] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let alive = true;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);
        client.get(API.property)
            .then((res) => { if (alive) { setAll(Array.isArray(res.data) ? res.data : []); setError(""); } })
            .catch((err) => { console.log(err); if (alive) setError(errorMessage(err, "Unable to load property details.")); })
            .finally(() => alive && setLoading(false));
        addRecent(id);
        return () => { alive = false; };
    }, [id]);

    const property = all.find((p) => String(pick(p, "PropertyID")) === String(id));

    const similar = useMemo(() => {
        if (!property) return [];
        return all
            .filter((p) => String(pick(p, "PropertyID")) !== String(id))
            .map((p) => ({
                p,
                score: (p.typeId === property.typeId ? 2 : 0) + (p.locId === property.locId ? 2 : 0) + (p.ListingTypeId === property.ListingTypeId ? 1 : 0),
            }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map((x) => x.p);
    }, [all, property, id]);

    useEffect(() => {
        document.title = property ? `${property.Title} - EstateHub` : "EstateHub";
        return () => { document.title = "EstateHub - Find your next home"; };
    }, [property]);

    const share = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) await navigator.share({ title: property.Title, url });
            else { await navigator.clipboard.writeText(url); toast.success("Link copied to clipboard"); }
        } catch { /* share cancelled */ }
    };

    if (loading) {
        return (
            <div className="container vp-loading">
                <div className="skeleton" style={{ height: 24, width: 260, marginBottom: 20 }} />
                <div className="skeleton" style={{ height: 420, borderRadius: 20 }} />
            </div>
        );
    }

    if (error || !property) {
        return (
            <div className="container" style={{ padding: "80px 24px" }}>
                <Empty icon="alert" title={error ? "We couldn't load this property" : "Property not found"}
                    action={<Link to="/properties" className="btn btn-primary"><Icon name="arrow-left" size={16} /> Back to properties</Link>}>
                    {error || "It may have been sold or removed by the seller."}
                </Empty>
            </div>
        );
    }

    const pid = pick(property, "PropertyID");
    const rent = Number(property.ListingTypeId) === 2;
    const isPlot = Number(property.typeId) === 4;
    const saved = isSaved(pid);

    const facts = [
        ...(!isPlot ? [
            { icon: "bed", label: "Bedrooms", value: property.Bedrooms || "N/A" },
            { icon: "bath", label: "Bathrooms", value: property.Bathrooms || "N/A" },
        ] : []),
        { icon: "ruler", label: "Area", value: `${Number(property.Area || 0).toLocaleString("en-IN")} sq.ft` },
        { icon: "building", label: "Type", value: types[property.typeId] || "N/A" },
    ];

    return (
        <div className="vp">
            <div className="container">
                <nav className="breadcrumb dark" aria-label="Breadcrumb">
                    <Link to="/">Home</Link> / <Link to="/properties">Properties</Link> / <span>{property.Title}</span>
                </nav>

                <header className="vp-head">
                    <div>
                        <div className="vp-badges">
                            <span className={`badge ${rent ? "badge-rent" : "badge-sale"}`}>{LISTING[property.ListingTypeId] || "For Sale"}</span>
                            <span className="badge">{types[property.typeId] || "Property"}</span>
                        </div>
                        <h1>{property.Title}</h1>
                        <p className="prop-loc"><Icon name="pin" size={17} /> {property.Address}, {locations[property.locId]}</p>
                    </div>
                    <div className="vp-head-price">
                        <strong className="num">{formatPrice(property.Price)}</strong>
                        {rent && <small>per month</small>}
                    </div>
                </header>

                <div className="vp-photo">
                    <img src={imageUrl(property.ImageURL1) || fallback} alt={property.Title} onError={(e) => { e.currentTarget.src = fallback; }} />
                </div>

                <div className="vp-layout">
                    <div className="vp-main">
                        <div className="vp-facts">
                            {facts.map((f) => (
                                <div key={f.label}>
                                    <span className="fact-icon"><Icon name={f.icon} size={20} /></span>
                                    <div><small>{f.label}</small><strong className="num">{f.value}</strong></div>
                                </div>
                            ))}
                        </div>

                        <div className="vp-block">
                            <h2>About this property</h2>
                            <p className="vp-desc">{property.Description || "The seller has not added a description yet."}</p>
                        </div>

                        <div className="vp-block">
                            <h2>Property details</h2>
                            <dl className="details">
                                {[
                                    ["Reference", `#PROP-${pid}`],
                                    ["Listing", LISTING[property.ListingTypeId] || "For Sale"],
                                    ["Property type", types[property.typeId]],
                                    ["Location", locations[property.locId]],
                                    ["Address", property.Address],
                                    ["State", property.State],
                                    ["Zip code", property.ZipCode],
                                    ["Listed on", formatDate(property.ListedDate)],
                                ].map(([k, v]) => (
                                    <div key={k}><dt>{k}</dt><dd>{v || "N/A"}</dd></div>
                                ))}
                            </dl>
                        </div>

                        {!rent && Number(property.Price) > 0 && <EmiCalculator price={Number(property.Price)} />}

                        <div className="vp-block" id="enquiry">
                            <h2>Ask the seller</h2>
                            <EnquiryForm propertyId={pid} title={property.Title} />
                        </div>

                        <ReviewSection propertyId={pid} />
                    </div>

                    <aside className="vp-side">
                        <div className="side-card">
                            <small>{rent ? "Monthly rent" : "Asking price"}</small>
                            <strong className="num">{formatPrice(property.Price)}</strong>
                            <a href="#enquiry" className="btn btn-primary btn-block btn-lg"><Icon name="message" size={18} /> Message seller</a>
                            <div className="side-row">
                                <button className={`btn btn-outline ${saved ? "on" : ""}`} onClick={() => toggle(pid)} aria-pressed={saved}>
                                    <Icon name="heart" size={17} fill={saved} /> {saved ? "Saved" : "Save"}
                                </button>
                                <button className="btn btn-outline" onClick={share}><Icon name="share" size={17} /> Share</button>
                            </div>
                            <p className="muted side-note">Reference #PROP-{pid}</p>
                        </div>
                    </aside>
                </div>

                {similar.length > 0 && (
                    <section className="vp-similar">
                        <h2>Similar properties</h2>
                        <div className="prop-grid">
                            {similar.map((p) => (
                                <PropertyCard key={pick(p, "PropertyID")} property={p} types={types} locations={locations}
                                    saved={isSaved(pick(p, "PropertyID"))} onToggleSave={toggle} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

export default ViewProperty;
