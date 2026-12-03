import { pick } from "./session";

// ------------------------------------------------------------------
// How enquiries are stored (works with the existing Inquiry table):
//
//   Buyer's enquiry : Status = "Pending"  (or "Responded" once answered)
//                     Message = what the buyer wrote
//   Seller's reply  : its own row, Status = "Reply",
//                     Message = "[[R<enquiryId>]] reply text"
//
// So no database change is needed. A reply row is linked to the
// buyer's enquiry by the id inside the [[R..]] tag.
// ------------------------------------------------------------------

export const MAX_LEN = 230;
export const REPLY_STATUS = "Reply";

const TAG = /^\[\[R(\d+)\]\]\s*/;

export const makeReplyMessage = (enquiryId, text) =>
    `[[R${enquiryId}]] ${text}`;

// Turn the raw Inquiry rows into conversations
export const buildThreads = (rows, properties = []) => {

    const list = Array.isArray(rows) ? rows : [];

    const normal = (r) => ({
        id: Number(pick(r, "InquiryID")),
        buyerId: String(pick(r, "BuyerID")),
        propertyId: String(pick(r, "PropertyID")),
        date: pick(r, "InquiryDate"),
        message: pick(r, "Message") || "",
        status: pick(r, "Status") || "",
    });

    const all = list.map(normal);

    const replies = {};
    all.forEach((r) => {
        const m = r.message.match(TAG);
        if (r.status === REPLY_STATUS && m) {
            const parent = Number(m[1]);
            (replies[parent] = replies[parent] || []).push({
                id: r.id,
                date: r.date,
                text: r.message.replace(TAG, ""),
            });
        }
    });

    return all
        .filter((r) => !(r.status === REPLY_STATUS && TAG.test(r.message)))
        .map((r) => {
            const prop = properties.find(
                (p) => String(pick(p, "PropertyID")) === r.propertyId
            );
            return {
                ...r,
                replies: (replies[r.id] || []).sort((a, b) => a.id - b.id),
                property: prop || null,
                sellerId: prop ? String(pick(prop, "SellerID")) : "",
            };
        })
        .sort((a, b) => b.id - a.id);
};
