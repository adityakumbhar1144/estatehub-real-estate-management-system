import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client, { getList } from "../api/client";
import { API } from "../config";
import DashboardLayout from "./DashboardLayout";
import EnquiryThreads from "../components/EnquiryThreads";
import Icon from "../components/Icon";
import ProfileEditor from "../components/ProfileEditor";
import PropertyCards from "../components/PropertyCards";
import StatCard from "../components/StatCard";
import { Empty, Stars } from "../components/ui";
import useAuth from "../hooks/useAuth";
import useConfirm from "../hooks/useConfirm";
import useEnquiries from "../hooks/useEnquiries";
import useLookups from "../hooks/useLookups";
import useToast from "../hooks/useToast";
import { getFavorites, toggleFavorite } from "../utils/favorites";
import { getRecent } from "../utils/recent";
import { buyerId as getBuyerId, buyerName, pick, formatDate } from "../utils/session";

function BuyerDashboard() {
    const { buyer } = useAuth();
    const toast = useToast();
    const confirm = useConfirm();
    const navigate = useNavigate();
    const { types, locations } = useLookups();
    const myId = String(getBuyerId(buyer));

    const [tab, setTab] = useState("overview");
    const [properties, setProperties] = useState([]);
    const [search, setSearch] = useState("");
    const [favorites, setFavorites] = useState(getFavorites(myId));
    const [reviews, setReviews] = useState([]);

    const enq = useEnquiries("buyer", myId);

    const loadReviews = useCallback(() => {
        getList(API.review)
            .then((rows) => setReviews(rows.filter((x) => String(pick(x, "BuyerID")) === myId)))
            .catch(console.log);
    }, [myId]);

    useEffect(() => {
        getList(API.property).then(setProperties).catch(console.log);
        loadReviews();
    }, [loadReviews]);

    const toggleFav = (p) => {
        const saved = toggleFavorite(myId, pick(p, "PropertyID"));
        setFavorites(getFavorites(myId));
        toast.success(saved ? "Saved to favorites" : "Removed from favorites");
    };

    const deleteReview = async (r) => {
        const yes = await confirm({ title: "Delete this review?", message: "Your review will be removed from the property page." });
        if (!yes) return;
        try {
            await client.delete(API.review, { data: { ReviewID: pick(r, "ReviewID") } });
            toast.success("Review deleted.");
            loadReviews();
        } catch (err) {
            console.log(err);
            toast.error("Could not delete the review.");
        }
    };

    const answered = enq.threads.filter((t) => t.replies.length > 0).length;
    const waiting = enq.threads.length - answered;

    const tabs = [
        { key: "overview", icon: "dashboard", label: "Overview" },
        { key: "properties", icon: "search", label: "Browse properties" },
        { key: "favorites", icon: "heart", label: "Favorites", badge: favorites.length || "" },
        { key: "enquiries", icon: "inbox", label: "My enquiries", badge: answered || "" },
        { key: "reviews", icon: "star", label: "My reviews" },
        { key: "profile", icon: "user", label: "Profile" },
    ];

    const query = search.trim().toLowerCase();
    const filtered = properties.filter((p) =>
        !query || [p.Title, p.Address, types[p.typeId], locations[p.locId]].join(" ").toLowerCase().includes(query)
    );
    const favProps = properties.filter((p) => favorites.includes(String(pick(p, "PropertyID"))));
    const recent = getRecent()
        .map((id) => properties.find((p) => String(pick(p, "PropertyID")) === id))
        .filter(Boolean)
        .slice(0, 3);

    const heart = (p) => {
        const on = favorites.includes(String(pick(p, "PropertyID")));
        return (
            <button className={`btn btn-sm ${on ? "btn-danger-soft" : "btn-outline"}`} onClick={() => toggleFav(p)}>
                <Icon name="heart" size={15} fill={on} /> {on ? "Saved" : "Save"}
            </button>
        );
    };

    const titles = {
        overview: ["Dashboard", "Your property activity at a glance"],
        properties: ["Browse properties", "Search every listing and save the ones you like"],
        favorites: ["Favorites", "Properties you have saved"],
        enquiries: ["My enquiries", "Messages you sent to sellers and their replies"],
        reviews: ["My reviews", "What you have said about properties"],
        profile: ["Profile", "Keep your contact details up to date"],
    };

    return (
        <DashboardLayout
            roleLabel="Buyer" userName={buyerName(buyer)} userEmail={pick(buyer, "Email")}
            tabs={tabs} active={tab} onTab={setTab} title={titles[tab][0]} subtitle={titles[tab][1]}
        >
            {tab === "overview" && (
                <>
                    <div className="welcome">
                        <div>
                            <h2>Welcome back, {buyerName(buyer).split(" ")[0]}</h2>
                            <p>
                                {answered > 0
                                    ? `${answered} seller${answered > 1 ? "s have" : " has"} replied to your enquiries.`
                                    : "Find your perfect property and track the replies to your enquiries."}
                            </p>
                        </div>
                        <Link to="/properties" className="btn btn-accent">Browse properties <Icon name="arrow-right" size={16} /></Link>
                    </div>

                    <div className="stat-grid">
                        <StatCard icon="building" label="Properties available" value={properties.length} onClick={() => setTab("properties")} />
                        <StatCard icon="heart" tone="accent" label="Saved favorites" value={favorites.length} onClick={() => setTab("favorites")} />
                        <StatCard icon="inbox" tone="info" label={`Enquiries · ${answered} answered`} value={enq.threads.length} onClick={() => setTab("enquiries")} />
                        <StatCard icon="star" tone="ok" label="Reviews written" value={reviews.length} onClick={() => setTab("reviews")} />
                    </div>

                    <div className="panel">
                        <div className="panel-head">
                            <h2>Recent enquiries</h2>
                            {enq.threads.length > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setTab("enquiries")}>View all</button>}
                        </div>
                        {enq.loading ? <div className="skeleton" style={{ height: 90 }} /> : enq.threads.length === 0 ? (
                            <Empty icon="inbox" title="No enquiries yet" compact action={<Link to="/properties" className="btn btn-primary">Browse properties</Link>}>
                                Message a seller from any property page.
                            </Empty>
                        ) : (
                            <div className="table-wrap">
                                <table className="table">
                                    <thead><tr><th>Property</th><th>Date</th><th>Message</th><th>Status</th></tr></thead>
                                    <tbody>
                                        {enq.threads.slice(0, 5).map((t) => (
                                            <tr key={t.id}>
                                                <td>{t.property ? t.property.Title : `#${t.propertyId}`}</td>
                                                <td>{formatDate(t.date)}</td>
                                                <td className="clip">{t.message}</td>
                                                <td><span className={`badge ${t.replies.length ? "badge-ok" : "badge-warn"}`}>{t.replies.length ? "Responded" : "Pending"}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        {waiting > 0 && <p className="muted" style={{ margin: "34px 0 0" }}>{waiting} enquir{waiting > 1 ? "ies are" : "y is"} waiting for the seller.</p>}
                    </div>

                    {recent.length > 0 && (
                        <div className="panel">
                            <div className="panel-head"><h2>Recently viewed</h2></div>
                            <PropertyCards properties={recent} types={types} locations={locations} actions={heart} />
                        </div>
                    )}
                </>
            )}

            {tab === "properties" && (
                <div className="panel">
                    <div className="crud-toolbar">
                        <div className="input-icon">
                            <Icon name="search" size={18} />
                            <input className="input" placeholder="Search by title, address, type or location…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search properties" />
                        </div>
                        <span className="muted">{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
                    </div>
                    <PropertyCards properties={filtered} types={types} locations={locations} actions={heart} empty="No properties match your search." />
                </div>
            )}

            {tab === "favorites" && (
                <div className="panel">
                    <PropertyCards properties={favProps} types={types} locations={locations} actions={heart}
                        empty="No saved properties yet"
                        emptyAction={<button className="btn btn-primary" onClick={() => setTab("properties")}>Browse properties</button>} />
                </div>
            )}

            {tab === "enquiries" && (
                <div className="panel">
                    {enq.error && <div className="alert err">{enq.error}</div>}
                    {enq.loading ? <div className="skeleton" style={{ height: 120 }} /> : (
                        <EnquiryThreads role="buyer" threads={enq.threads} onDelete={enq.removeThread} />
                    )}
                </div>
            )}

            {tab === "reviews" && (
                <div className="panel">
                    {reviews.length === 0 ? (
                        <Empty icon="star" title="You haven't written any reviews" compact
                            action={<button className="btn btn-primary" onClick={() => navigate("/properties")}>Find a property to review</button>}>
                            Open a property and share your experience.
                        </Empty>
                    ) : (
                        <div className="table-wrap" style={{ margin: 0, border: 0 }}>
                            <table className="table">
                                <thead><tr><th>Property</th><th>Rating</th><th>Comment</th><th>Date</th><th /></tr></thead>
                                <tbody>
                                    {reviews.map((r, i) => {
                                        const p = properties.find((x) => String(pick(x, "PropertyID")) === String(pick(r, "PropertyID")));
                                        return (
                                            <tr key={pick(r, "ReviewID") ?? i}>
                                                <td>{p ? <Link to={`/properties/${pick(p, "PropertyID")}`}>{p.Title}</Link> : `#${pick(r, "PropertyID")}`}</td>
                                                <td><Stars value={r.Rating} /></td>
                                                <td>{r.Comments}</td>
                                                <td>{formatDate(r.ReviewDate)}</td>
                                                <td><div className="row-actions"><button className="btn btn-danger-soft btn-sm" onClick={() => deleteReview(r)}><Icon name="trash" size={15} /> Delete</button></div></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {tab === "profile" && <ProfileEditor role="buyer" user={buyer} />}
        </DashboardLayout>
    );
}

export default BuyerDashboard;
