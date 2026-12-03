import { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useLocation } from "react-router-dom";
import client, { errorMessage, getList } from "../api/client";
import { API } from "../config";
import { Field, Spinner, Stars } from "./ui";
import Icon from "./Icon";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import { clean, buyerId, pick, today, formatDate, initials } from "../utils/session";

// Clickable 1-5 star picker
function StarPicker({ value, onChange }) {
    return (
        <div className="star-picker" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
                <button
                    type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    className={n <= value ? "on" : ""} onClick={() => onChange(n)}
                >
                    <Icon name="star" size={26} fill={n <= value} />
                </button>
            ))}
        </div>
    );
}

// Reviews of one property + form for a logged-in buyer to add one
function ReviewSection({ propertyId }) {
    const { buyer } = useAuth();
    const toast = useToast();
    const location = useLocation();
    const myId = buyer ? String(buyerId(buyer)) : null;

    const [reviews, setReviews] = useState([]);
    const [buyers, setBuyers] = useState([]);
    const [loading, setLoading] = useState(true);

    const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { Rating: 0, Comments: "" },
    });

    const load = useCallback(async () => {
        try {
            const [r, b] = await Promise.all([getList(API.review), getList(API.buyer)]);
            setReviews(r.filter((x) => String(pick(x, "PropertyID")) === String(propertyId)).reverse());
            setBuyers(b);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    }, [propertyId]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    const nameOf = (id) => {
        const b = buyers.find((x) => String(pick(x, "BuyerID")) === String(id));
        return b ? pick(b, "FullName") : `Buyer #${id}`;
    };

    const alreadyReviewed = reviews.some((r) => String(pick(r, "BuyerID")) === myId);

    const onSubmit = async (data) => {
        try {
            const res = await client.post(API.review, {
                BuyerID: myId,
                PropertyID: propertyId,
                Rating: data.Rating,
                Comments: clean(data.Comments).slice(0, 250),
                ReviewDate: today(),
            });
            if (res.data.status) {
                reset();
                toast.success("Thanks for your review!");
                load();
            } else {
                toast.error(res.data.msg || "Could not save the review.");
            }
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Could not save the review."));
        }
    };

    const average = reviews.length
        ? reviews.reduce((s, r) => s + Number(r.Rating || 0), 0) / reviews.length
        : 0;

    return (
        <div className="vp-block" id="reviews">
            <div className="panel-head">
                <h2>Buyer reviews</h2>
                {reviews.length > 0 && (
                    <div className="rating-sum">
                        <strong className="num">{average.toFixed(1)}</strong>
                        <Stars value={average} />
                        <span className="muted">({reviews.length})</span>
                    </div>
                )}
            </div>

            {loading ? <div className="skeleton" style={{ height: 80 }} /> : reviews.length === 0 ? (
                <p className="muted">No reviews yet. Be the first to share your experience.</p>
            ) : (
                <div className="reviews">
                    {reviews.map((r, i) => (
                        <div className="review" key={pick(r, "ReviewID") ?? i}>
                            <span className="avatar">{initials(nameOf(pick(r, "BuyerID")))}</span>
                            <div>
                                <div className="review-top">
                                    <strong>{nameOf(pick(r, "BuyerID"))}</strong>
                                    <Stars value={r.Rating} />
                                    <small className="muted">{formatDate(r.ReviewDate)}</small>
                                </div>
                                <p>{r.Comments}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="review-form">
                {!buyer ? (
                    <p><Link to="/buyer-login" state={{ from: location.pathname }}>Log in as a buyer</Link> to write a review.</p>
                ) : alreadyReviewed ? (
                    <div className="alert ok"><Icon name="check-circle" size={18} /> You have already reviewed this property. You can delete it from your dashboard.</div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} noValidate>
                        <h3>Write a review</h3>
                        <Field label="Your rating" error={errors.Rating?.message}>
                            <Controller
                                name="Rating" control={control}
                                rules={{ validate: (v) => v >= 1 || "Choose a star rating" }}
                                render={({ field }) => <StarPicker value={field.value} onChange={field.onChange} />}
                            />
                        </Field>
                        <Field label="Your review" error={errors.Comments?.message} className="mt">
                            <textarea
                                rows={3} maxLength={250} placeholder="What was it like? Mention the area, the condition, the seller…"
                                className={`textarea ${errors.Comments ? "invalid" : ""}`}
                                {...register("Comments", {
                                    required: "Write a short comment",
                                    minLength: { value: 10, message: "Add a little more detail (10+ characters)" },
                                })}
                            />
                        </Field>
                        <button className="btn btn-primary" style={{ marginTop: 14 }} disabled={isSubmitting}>
                            {isSubmitting ? <><Spinner /> Posting…</> : "Post review"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default ReviewSection;
