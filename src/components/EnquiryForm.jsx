import { useForm, useWatch } from "react-hook-form";
import { Link, useLocation } from "react-router-dom";
import client, { errorMessage } from "../api/client";
import { API } from "../config";
import { Field, Spinner } from "./ui";
import Icon from "./Icon";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import { MAX_LEN } from "../utils/enquiry";
import { clean, buyerId, today } from "../utils/session";

// Enquiry box on the property page (buyer -> seller)
function EnquiryForm({ propertyId, title }) {
    const { buyer } = useAuth();
    const toast = useToast();
    const location = useLocation();

    const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { Message: "" },
    });
    const length = (useWatch({ control, name: "Message" }) || "").length;

    const onSubmit = async (data) => {
        try {
            const res = await client.post(API.enquiry, {
                BuyerID: buyerId(buyer),
                PropertyID: propertyId,
                InquiryDate: today(),
                Message: clean(data.Message),
                Status: "Pending",
            });
            if (res.data.status) {
                reset();
                toast.success("Enquiry sent. You'll see the reply in My Enquiries.");
            } else {
                toast.error(res.data.msg || "Failed to send the enquiry.");
            }
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Unable to send the enquiry. Try again."));
        }
    };

    if (!buyer) {
        return (
            <div className="login-prompt">
                <Icon name="message" size={24} />
                <div>
                    <strong>Log in to message the seller</strong>
                    <p>Buyers can send enquiries and read replies from their dashboard.</p>
                </div>
                <Link to="/buyer-login" state={{ from: location.pathname }} className="btn btn-primary">Log in as buyer</Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Field
                label="Your message to the seller"
                error={errors.Message?.message}
                hint={<><span>Ask about availability, price or a visit.</span><span className="num">{length}/{MAX_LEN}</span></>}
            >
                <textarea
                    rows={4} maxLength={MAX_LEN}
                    className={`textarea ${errors.Message ? "invalid" : ""}`}
                    placeholder={`Hi, I'm interested in "${title || "this property"}". Is it still available? Can I visit this weekend?`}
                    {...register("Message", {
                        required: "Write a message first",
                        minLength: { value: 10, message: "Add a little more detail (10+ characters)" },
                        maxLength: { value: MAX_LEN, message: `Keep it under ${MAX_LEN} characters` },
                    })}
                />
            </Field>
            <button className="btn btn-primary" style={{ marginTop: 14 }} disabled={isSubmitting}>
                {isSubmitting ? <><Spinner /> Sending…</> : <><Icon name="send" size={16} /> Send enquiry</>}
            </button>
        </form>
    );
}

export default EnquiryForm;
