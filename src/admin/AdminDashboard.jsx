import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API } from "../config";
import { getList } from "../api/client";
import AdminShell from "./AdminShell";
import Icon from "../components/Icon";
import StatCard from "../components/StatCard";
import { Empty } from "../components/ui";
import useConfirm from "../hooks/useConfirm";
import useLookups from "../hooks/useLookups";
import useToast from "../hooks/useToast";
import { buildThreads } from "../utils/enquiry";
import { getMessages, markRead, removeMessage } from "../utils/messages";
import { pick, formatDate, formatPrice } from "../utils/session";

// Horizontal bar list
function Bars({ rows, accent }) {
    const max = Math.max(1, ...rows.map((r) => r.value));
    if (!rows.length) return <p className="muted">No data yet.</p>;
    return (
        <div className="bars">
            {rows.map((r) => (
                <div className="bar-row" key={r.label}>
                    <span>{r.label}</span>
                    <div className="bar-track"><div className={`bar-fill ${accent ? "accent" : ""}`} style={{ width: `${(r.value / max) * 100}%` }} /></div>
                    <b>{r.value}</b>
                </div>
            ))}
        </div>
    );
}

function AdminDashboard() {
    const [params] = useSearchParams();
    const tab = params.get("tab") || "overview";
    const { types, locations } = useLookups();
    const toast = useToast();
    const confirm = useConfirm();

    const [data, setData] = useState({ buyers: [], sellers: [], properties: [], enquiries: [], reviews: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [messages, setMessages] = useState(getMessages());

    const load = useCallback(() => {
        setLoading(true);
        Promise.all([
            getList(API.buyer), getList(API.seller), getList(API.property), getList(API.enquiry), getList(API.review),
        ])
            .then(([buyers, sellers, properties, enquiries, reviews]) => {
                setData({ buyers, sellers, properties, enquiries, reviews });
                setError("");
            })
            .catch((err) => { console.log(err); setError("Could not load data. Is the API running?"); })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    const threads = useMemo(() => buildThreads(data.enquiries, data.properties), [data]);

    const nameOf = (list, idKey, id) => {
        const row = list.find((x) => String(pick(x, idKey)) === String(id));
        return row ? pick(row, "FullName") : `#${id}`;
    };

    const byType = Object.entries(types).map(([id, label]) => ({ label, value: data.properties.filter((p) => String(p.typeId) === id).length }));
    const byLoc = Object.entries(locations).map(([id, label]) => ({ label, value: data.properties.filter((p) => String(p.locId) === id).length }));
    const rentals = data.properties.filter((p) => Number(p.ListingTypeId) === 2).length;
    const answered = threads.filter((t) => t.replies.length).length;
    const avg = data.reviews.length ? (data.reviews.reduce((s, r) => s + Number(r.Rating || 0), 0) / data.reviews.length).toFixed(1) : "–";

    const val = (n) => (loading ? "–" : n);

    const titles = {
        overview: ["Admin dashboard", "A live snapshot of the whole marketplace"],
        enquiries: ["All enquiries", "Every conversation between buyers and sellers"],
        messages: ["Contact messages", "Messages sent from the Contact page"],
    };
    const [title, subtitle] = titles[tab] || titles.overview;

    const openMessage = (m) => {
        if (!m.read) { markRead(m.id); setMessages(getMessages()); }
    };
    const deleteMessage = async (m) => {
        if (!(await confirm({ title: "Delete this message?", message: `From ${m.name}.` }))) return;
        removeMessage(m.id);
        setMessages(getMessages());
        toast.success("Message deleted.");
    };

    return (
        <AdminShell active={tab in titles ? tab : "overview"} title={title} subtitle={subtitle}
            actions={<button className="btn btn-outline" onClick={load}><Icon name="refresh" size={16} /> Refresh</button>}>

            {error && <div className="alert err"><Icon name="alert" size={18} /> {error}</div>}

            {tab === "overview" && (
                <>
                    <div className="stat-grid">
                        <StatCard icon="users" label="Buyers" value={val(data.buyers.length)} to="/buyer" />
                        <StatCard icon="building" tone="accent" label="Sellers" value={val(data.sellers.length)} to="/seller" />
                        <StatCard icon="home" tone="info" label={`Properties · ${rentals} for rent`} value={val(data.properties.length)} to="/property" />
                        <StatCard icon="inbox" tone="ok" label={`Enquiries · ${answered} answered`} value={val(threads.length)} to="/admin-dashboard?tab=enquiries" />
                        <StatCard icon="star" tone="accent" label="Average review rating" value={val(avg)} to="/review" />
                        <StatCard icon="mail" tone="info" label="Unread contact messages" value={messages.filter((m) => !m.read).length} to="/admin-dashboard?tab=messages" />
                    </div>

                    <div className="two-col">
                        <div className="panel"><div className="panel-head"><h2>Properties by type</h2></div><Bars rows={byType} /></div>
                        <div className="panel"><div className="panel-head"><h2>Properties by city</h2></div><Bars rows={byLoc} accent /></div>
                    </div>

                    <div className="panel">
                        <div className="panel-head">
                            <h2>Latest properties</h2>
                            <Link to="/property" className="btn btn-ghost btn-sm">Manage <Icon name="arrow-right" size={14} /></Link>
                        </div>
                        <div className="table-wrap">
                            <table className="table">
                                <thead><tr><th>ID</th><th>Title</th><th>Type</th><th>Location</th><th>Seller</th><th>Price</th></tr></thead>
                                <tbody>
                                    {[...data.properties].reverse().slice(0, 6).map((p) => (
                                        <tr key={pick(p, "PropertyID")}>
                                            <td className="num">{pick(p, "PropertyID")}</td>
                                            <td><Link to={`/properties/${pick(p, "PropertyID")}`}>{p.Title}</Link></td>
                                            <td>{types[p.typeId] || p.typeId}</td>
                                            <td>{locations[p.locId] || p.locId}</td>
                                            <td>{nameOf(data.sellers, "SellerID", pick(p, "SellerID"))}</td>
                                            <td className="num">{formatPrice(p.Price)}{Number(p.ListingTypeId) === 2 && "/mo"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {tab === "enquiries" && (
                <div className="panel">
                    {threads.length === 0 ? (
                        <Empty icon="inbox" title="No enquiries yet" compact>Conversations will show up when buyers message sellers.</Empty>
                    ) : threads.map((t) => (
                        <div className="thread" key={t.id}>
                            <div className="thread-top">
                                <strong>{t.property ? t.property.Title : `Property #${t.propertyId}`}</strong>
                                <span className={`badge ${t.replies.length ? "badge-ok" : "badge-warn"}`}>{t.replies.length ? "Responded" : "Pending"}</span>
                            </div>
                            <small>
                                Buyer: {nameOf(data.buyers, "BuyerID", t.buyerId)} · Seller: {t.sellerId ? nameOf(data.sellers, "SellerID", t.sellerId) : "-"} · {formatDate(t.date)}
                            </small>
                            <div className="bubble">{t.message}</div>
                            {t.replies.map((r) => (
                                <div className="bubble reply" key={r.id}><b>Seller's reply</b>{r.text}<small>{formatDate(r.date)}</small></div>
                            ))}
                        </div>
                    ))}
                </div>
            )}

            {tab === "messages" && (
                <div className="panel">
                    {messages.length === 0 ? (
                        <Empty icon="mail" title="No messages yet" compact>Messages sent through the Contact page will appear here.</Empty>
                    ) : messages.map((m) => (
                        <div className={`msg-item ${m.read ? "" : "unread"}`} key={m.id} onMouseEnter={() => openMessage(m)}>
                            <div className="thread-top">
                                <h4 style={{ margin: 0 }}>{m.subject} <span className="muted" style={{ fontWeight: 500 }}>from {m.name}</span></h4>
                                <small className="muted">{formatDate(m.date)}</small>
                            </div>
                            <small>
                                <a href={`mailto:${m.email}`}>{m.email}</a>{m.phone ? ` · ${m.phone}` : ""}
                            </small>
                            <p style={{ margin: "10px 0 12px" }}>{m.message}</p>
                            <div className="form-actions">
                                <a className="btn btn-soft btn-sm" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}><Icon name="mail" size={15} /> Reply by email</a>
                                <button className="btn btn-danger-soft btn-sm" onClick={() => deleteMessage(m)}><Icon name="trash" size={15} /> Delete</button>
                            </div>
                        </div>
                    ))}
                    <p className="muted" style={{ fontSize: "0.82rem", margin: "20px 0 0" }}>
                        These messages are stored in this browser only, because the PHP API has no table for them.
                    </p>
                </div>
            )}
        </AdminShell>
    );
}

export default AdminDashboard;
