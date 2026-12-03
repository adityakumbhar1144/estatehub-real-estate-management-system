import { useCallback, useEffect, useState } from "react";
import client, { errorMessage, getList } from "../api/client";
import { API } from "../config";
import { buildThreads, makeReplyMessage, REPLY_STATUS } from "../utils/enquiry";
import { clean, today } from "../utils/session";

// Loads every enquiry + property (+ buyers) and groups them into conversations.
// role "buyer"  -> only this buyer's conversations
// role "seller" -> only enquiries about this seller's properties
export default function useEnquiries(role, id) {

    const [threads, setThreads] = useState([]);
    const [buyers, setBuyers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        try {
            const [inq, prop, buy] = await Promise.all([
                getList(API.enquiry),
                getList(API.property),
                role === "seller" ? getList(API.buyer) : Promise.resolve([]),
            ]);

            const all = buildThreads(inq, prop);

            const mine = all.filter((t) =>
                role === "buyer"
                    ? t.buyerId === String(id)
                    : t.sellerId === String(id)
            );

            setThreads(mine);
            setBuyers(buy);
            setError("");
        } catch (err) {
            console.log(err);
            setError(errorMessage(err, "Could not load enquiries."));
        } finally {
            setLoading(false);
        }
    }, [role, id]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    // seller answers an enquiry
    const sendReply = async (thread, text) => {
        const reply = clean(text);
        if (!reply) return { ok: false, msg: "Please write a reply." };

        const post = await client.post(API.enquiry, {
            BuyerID: thread.buyerId,
            PropertyID: thread.propertyId,
            InquiryDate: today(),
            Message: makeReplyMessage(thread.id, reply),
            Status: REPLY_STATUS,
        });
        if (!post.data.status) return { ok: false, msg: post.data.msg || "Reply failed" };

        // mark the buyer's enquiry as answered
        await client.put(API.enquiry, {
            InquiryID: thread.id,
            BuyerID: thread.buyerId,
            PropertyID: thread.propertyId,
            InquiryDate: thread.date,
            Message: thread.message,
            Status: "Responded",
        });

        await load();
        return { ok: true, msg: "Reply sent to the buyer." };
    };

    // buyer removes an enquiry (and the replies to it)
    const removeThread = async (thread) => {
        for (const r of thread.replies) {
            await client.delete(API.enquiry, { data: { InquiryID: r.id } });
        }
        await client.delete(API.enquiry, { data: { InquiryID: thread.id } });
        await load();
    };

    return { threads, buyers, loading, error, reload: load, sendReply, removeThread };
}
