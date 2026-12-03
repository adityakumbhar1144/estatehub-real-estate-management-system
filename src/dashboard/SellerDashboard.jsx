import { useCallback, useEffect, useState } from "react";
import client, { errorMessage, getList } from "../api/client";
import { API } from "../config";
import DashboardLayout from "./DashboardLayout";
import EnquiryThreads from "../components/EnquiryThreads";
import Icon from "../components/Icon";
import ProfileEditor from "../components/ProfileEditor";
import PropertyCards from "../components/PropertyCards";
import PropertyForm from "../components/PropertyForm";
import StatCard from "../components/StatCard";
import { Empty } from "../components/ui";
import useAuth from "../hooks/useAuth";
import useConfirm from "../hooks/useConfirm";
import useEnquiries from "../hooks/useEnquiries";
import useLookups from "../hooks/useLookups";
import useToast from "../hooks/useToast";
import { sellerId as getSellerId, sellerName, pick, formatDate, formatPrice } from "../utils/session";

function SellerDashboard() {
    const { seller } = useAuth();
    const toast = useToast();
    const confirm = useConfirm();
    const { types, locations } = useLookups();
    const myId = String(getSellerId(seller));

    const [tab, setTab] = useState("overview");
    const [properties, setProperties] = useState([]);
    const [editing, setEditing] = useState(null);

    const enq = useEnquiries("seller", myId);

    const loadProperties = useCallback(() => {
        getList(API.property)
            .then((rows) => setProperties(rows.filter((p) => String(pick(p, "SellerID")) === myId)))
            .catch(console.log);
    }, [myId]);

    useEffect(() => {
        loadProperties();
    }, [loadProperties]);

    const deleteProperty = async (p) => {
        const yes = await confirm({
            title: `Delete "${p.Title}"?`,
            message: "The listing, its enquiries and reviews will be removed. This can't be undone.",
        });
        if (!yes) return;
        try {
            const res = await client.delete(API.property, { data: { PropertyID: pick(p, "PropertyID") } });
            if (res.data.error) toast.error(res.data.error);
            else toast.success("Property deleted.");
            loadProperties();
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Could not delete the property."));
        }
    };

    const waiting = enq.threads.filter((t) => t.replies.length === 0).length;
    const forSale = properties.filter((p) => Number(p.ListingTypeId) !== 2).length;
    const forRent = properties.length - forSale;
    const totalValue = properties
        .filter((p) => Number(p.ListingTypeId) !== 2)
        .reduce((s, p) => s + Number(p.Price || 0), 0);

    // enquiries per property, for the "top listings" panel
    const countFor = (p) => enq.threads.filter((t) => t.propertyId === String(pick(p, "PropertyID"))).length;
    const top = [...properties].map((p) => ({ p, n: countFor(p) })).sort((a, b) => b.n - a.n).slice(0, 4);
    const maxN = Math.max(1, ...top.map((x) => x.n));

    const tabs = [
        { key: "overview", icon: "dashboard", label: "Overview" },
        { key: "properties", icon: "building", label: "My properties" },
        { key: "add", icon: "plus", label: "Add property" },
        { key: "enquiries", icon: "inbox", label: "Enquiries", badge: waiting || "" },
        { key: "profile", icon: "user", label: "Profile" },
    ];

    const go = (key) => { setEditing(null); setTab(key); };

    const actions = (p) => (
        <>
            <button className="btn btn-outline btn-sm" onClick={() => { setEditing(p); setTab("add"); }}><Icon name="edit" size={15} /> Edit</button>
            <button className="btn btn-danger-soft btn-sm" onClick={() => deleteProperty(p)}><Icon name="trash" size={15} /> Delete</button>
        </>
    );

    const titles = {
        overview: ["Dashboard", "Your listings and enquiries at a glance"],
        properties: ["My properties", "Every listing you have published"],
        add: [editing ? "Edit property" : "Add property", editing ? "Update the details of your listing" : "Publish a new listing for buyers to find"],
        enquiries: ["Buyer enquiries", "Read messages and reply to buyers"],
        profile: ["Profile", "Keep your contact details up to date"],
    };

    return (
        <DashboardLayout
            roleLabel="Seller" userName={sellerName(seller)} userEmail={pick(seller, "Email")}
            tabs={tabs} active={tab} onTab={go} title={titles[tab][0]} subtitle={titles[tab][1]}
            actions={tab === "properties" && <button className="btn btn-accent" onClick={() => go("add")}><Icon name="plus" size={16} /> Add property</button>}
        >
            {tab === "overview" && (
                <>
                    <div className="welcome">
                        <div>
                            <h2>Welcome back, {sellerName(seller).split(" ")[0]}</h2>
                            <p>{waiting > 0 ? `${waiting} buyer${waiting > 1 ? "s are" : " is"} waiting for your reply.` : "You're all caught up on enquiries."}</p>
                        </div>
                        <button className="btn btn-accent" onClick={() => go(waiting ? "enquiries" : "add")}>
                            {waiting ? "Reply to buyers" : "Add a property"} <Icon name="arrow-right" size={16} />
                        </button>
                    </div>

                    <div className="stat-grid">
                        <StatCard icon="building" label={`Listings · ${forSale} sale, ${forRent} rent`} value={properties.length} onClick={() => go("properties")} />
                        <StatCard icon="inbox" tone="info" label="Total enquiries" value={enq.threads.length} onClick={() => go("enquiries")} />
                        <StatCard icon="clock" tone="accent" label="Waiting for reply" value={waiting} onClick={() => go("enquiries")} />
                        <StatCard icon="trending" tone="ok" label="Value of listings for sale" value={formatPrice(totalValue)} />
                    </div>

                    <div className="two-col">
                        <div className="panel">
                            <div className="panel-head"><h2>Latest enquiries</h2></div>
                            {enq.threads.length === 0 ? (
                                <Empty icon="inbox" title="No enquiries yet" compact>Buyers' messages will show up here.</Empty>
                            ) : (
                                <div className="table-wrap">
                                    <table className="table">
                                        <thead><tr><th>Property</th><th>Date</th><th>Status</th></tr></thead>
                                        <tbody>
                                            {enq.threads.slice(0, 5).map((t) => (
                                                <tr key={t.id}>
                                                    <td className="clip">{t.property ? t.property.Title : `#${t.propertyId}`}</td>
                                                    <td>{formatDate(t.date)}</td>
                                                    <td><span className={`badge ${t.replies.length ? "badge-ok" : "badge-warn"}`}>{t.replies.length ? "Responded" : "Pending"}</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                        <div className="panel">
                            <div className="panel-head"><h2>Enquiries by listing</h2></div>
                            {properties.length === 0 ? (
                                <Empty icon="building" title="No listings yet" compact action={<button className="btn btn-primary" onClick={() => go("add")}>Add your first property</button>} />
                            ) : (
                                <div className="bars">
                                    {top.map(({ p, n }) => (
                                        <div className="bar-row" key={pick(p, "PropertyID")} style={{ gridTemplateColumns: "minmax(90px, 160px) 1fr 28px" }}>
                                            <span className="clip" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.Title}</span>
                                            <div className="bar-track"><div className="bar-fill accent" style={{ width: `${(n / maxN) * 100}%` }} /></div>
                                            <b>{n}</b>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            {tab === "properties" && (
                <div className="panel">
                    <PropertyCards properties={properties} types={types} locations={locations} actions={actions}
                        empty="You haven't listed any property yet"
                        emptyAction={<button className="btn btn-accent" onClick={() => go("add")}><Icon name="plus" size={16} /> Add property</button>} />
                </div>
            )}

            {tab === "add" && (
                <PropertyForm
                    key={editing ? pick(editing, "PropertyID") : "new"}
                    sellerId={myId} types={types} locations={locations} property={editing}
                    onCancel={() => go("properties")}
                    onDone={(msg) => { toast.success(msg); loadProperties(); go("properties"); }}
                />
            )}

            {tab === "enquiries" && (
                <div className="panel">
                    {enq.error && <div className="alert err">{enq.error}</div>}
                    {enq.loading ? <div className="skeleton" style={{ height: 120 }} /> : (
                        <EnquiryThreads role="seller" threads={enq.threads} buyers={enq.buyers} onReply={enq.sendReply} />
                    )}
                </div>
            )}

            {tab === "profile" && <ProfileEditor role="seller" user={seller} />}
        </DashboardLayout>
    );
}

export default SellerDashboard;
