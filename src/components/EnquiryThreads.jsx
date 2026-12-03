import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { Empty, Spinner } from "./ui";
import useConfirm from "../hooks/useConfirm";
import useToast from "../hooks/useToast";
import { MAX_LEN } from "../utils/enquiry";
import { pick, formatDate } from "../utils/session";

// Shows enquiry conversations.
// role="buyer"  : read replies, delete enquiry
// role="seller" : write replies
function EnquiryThreads({ role, threads, buyers = [], onReply, onDelete }) {
    const toast = useToast();
    const confirm = useConfirm();

    const [filter, setFilter] = useState("all");
    const [drafts, setDrafts] = useState({});
    const [busy, setBusy] = useState(null);

    const answered = (t) => t.replies.length > 0;

    const shown = threads.filter((t) =>
        filter === "all" ? true : filter === "pending" ? !answered(t) : answered(t)
    );

    const buyerOf = (t) => buyers.find((b) => String(pick(b, "BuyerID")) === t.buyerId);

    const reply = async (t) => {
        setBusy(t.id);
        try {
            const r = await onReply(t, drafts[t.id] || "");
            if (r.ok) {
                toast.success(r.msg);
                setDrafts((d) => ({ ...d, [t.id]: "" }));
            } else toast.error(r.msg);
        } catch (err) {
            console.log(err);
            toast.error("Could not send the reply.");
        }
        setBusy(null);
    };

    const remove = async (t) => {
        const yes = await confirm({
            title: "Delete this enquiry?",
            message: "The conversation and any replies will be removed for good.",
        });
        if (!yes) return;
        setBusy(t.id);
        try {
            await onDelete(t);
            toast.success("Enquiry deleted.");
        } catch (err) {
            console.log(err);
            toast.error("Could not delete the enquiry.");
        }
        setBusy(null);
    };

    if (threads.length === 0) {
        return role === "buyer" ? (
            <Empty icon="inbox" title="No enquiries yet" compact
                action={<Link to="/properties" className="btn btn-primary">Browse properties</Link>}>
                Open a property and send the seller a message. Replies will show up here.
            </Empty>
        ) : (
            <Empty icon="inbox" title="No enquiries yet" compact>
                When a buyer messages you about a listing, it will appear here.
            </Empty>
        );
    }

    return (
        <div>
            <div className="filter-tabs" role="tablist">
                {[["all", "All"], ["pending", "Waiting for reply"], ["done", "Answered"]].map(([k, l]) => (
                    <button key={k} role="tab" aria-selected={filter === k} className={`chip ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>
                        {l}
                    </button>
                ))}
            </div>

            {shown.length === 0 && <p className="muted">Nothing in this list.</p>}

            {shown.map((t) => {
                const b = buyerOf(t);
                const title = t.property ? pick(t.property, "Title") : `Property #${t.propertyId}`;
                return (
                    <div className="thread" key={t.id}>
                        <div className="thread-top">
                            <strong><Link to={`/properties/${t.propertyId}`}>{title}</Link></strong>
                            <span className={`badge ${answered(t) ? "badge-ok" : "badge-warn"}`}>
                                {answered(t) ? "Responded" : "Pending"}
                            </span>
                        </div>

                        <small>
                            {role === "seller" && (
                                <>
                                    From {b ? pick(b, "FullName") : `Buyer #${t.buyerId}`}
                                    {b && pick(b, "Email") ? ` · ${pick(b, "Email")}` : ""}
                                    {b && pick(b, "Phone") ? ` · ${pick(b, "Phone")}` : ""}
                                    {" · "}
                                </>
                            )}
                            {formatDate(t.date)}
                        </small>

                        <div className="bubble">{t.message}</div>

                        {t.replies.map((r) => (
                            <div className="bubble reply" key={r.id}>
                                <b>{role === "buyer" ? "Seller's reply" : "Your reply"}</b>
                                {r.text}
                                <small>{formatDate(r.date)}</small>
                            </div>
                        ))}

                        {role === "seller" && (
                            <div className="thread-respond">
                                <textarea
                                    className="textarea" rows={2} maxLength={MAX_LEN} aria-label="Reply"
                                    placeholder={answered(t) ? "Send another reply…" : "Write your reply…"}
                                    value={drafts[t.id] || ""}
                                    onChange={(e) => setDrafts({ ...drafts, [t.id]: e.target.value })}
                                />
                                <div className="form-actions">
                                    <button className="btn btn-primary btn-sm" disabled={busy === t.id || !(drafts[t.id] || "").trim()} onClick={() => reply(t)}>
                                        {busy === t.id ? <><Spinner /> Sending…</> : <><Icon name="send" size={15} /> Send reply</>}
                                    </button>
                                    <small className="muted num">{(drafts[t.id] || "").length}/{MAX_LEN}</small>
                                </div>
                            </div>
                        )}

                        {role === "buyer" && (
                            <div className="form-actions" style={{ marginTop: 12 }}>
                                <button className="btn btn-danger-soft btn-sm" disabled={busy === t.id} onClick={() => remove(t)}>
                                    <Icon name="trash" size={15} /> Delete
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export default EnquiryThreads;
