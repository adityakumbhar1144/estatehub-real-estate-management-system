import { useForm } from "react-hook-form";
import client, { errorMessage } from "../api/client";
import { API } from "../config";
import { Field, Spinner } from "./ui";
import PasswordInput from "./PasswordInput";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import { clean, EMAIL_RE, PHONE_RE, pick } from "../utils/session";

// Lets a buyer or seller see and update their own details
function ProfileEditor({ role, user }) {
    const auth = useAuth();
    const toast = useToast();
    const idKey = role === "buyer" ? "BuyerID" : "SellerID";

    const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset } = useForm({
        defaultValues: {
            FullName: pick(user, "FullName") || "",
            Email: pick(user, "Email") || "",
            Phone: pick(user, "Phone") || "",
            Password: pick(user, "Password") || "",
        },
    });

    const onSubmit = async (data) => {
        const body = {
            FullName: clean(data.FullName),
            Email: clean(data.Email),
            Phone: clean(data.Phone),
            Password: clean(data.Password),
        };
        try {
            const res = role === "buyer"
                ? await client.put(API.buyer, { ...body, BuyerId: pick(user, "BuyerID") })
                : await client.put(API.seller, { ...body, SellerID: pick(user, "SellerID") });

            if (res.data.status) {
                auth.updateUser(role, { ...user, ...body });
                reset(body);
                toast.success("Profile updated.");
            } else {
                toast.error(res.data.msg || "Update failed.");
            }
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Could not reach the server."));
        }
    };

    return (
        <div className="panel" style={{ maxWidth: 760 }}>
            <div className="panel-head"><h2>My profile</h2></div>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="form-grid">
                    <Field label={role === "buyer" ? "Buyer ID" : "Seller ID"}>
                        <input className="input" value={pick(user, idKey) ?? ""} disabled readOnly />
                    </Field>
                    <Field label="Full name" error={errors.FullName?.message}>
                        <input className={`input ${errors.FullName ? "invalid" : ""}`}
                            {...register("FullName", {
                                required: "Full name is required",
                                pattern: { value: /^[A-Za-z .'-]+$/, message: "Use letters only" },
                            })} />
                    </Field>
                    <Field label="Email" error={errors.Email?.message}>
                        <input type="email" className={`input ${errors.Email ? "invalid" : ""}`}
                            {...register("Email", {
                                required: "Email is required",
                                pattern: { value: EMAIL_RE, message: "Enter a valid email address" },
                            })} />
                    </Field>
                    <Field label="Mobile number" error={errors.Phone?.message}>
                        <input inputMode="numeric" maxLength={10} className={`input ${errors.Phone ? "invalid" : ""}`}
                            {...register("Phone", {
                                required: "Mobile number is required",
                                pattern: { value: PHONE_RE, message: "Enter exactly 10 digits" },
                            })} />
                    </Field>
                    <Field label="Password" error={errors.Password?.message} className="full">
                        <PasswordInput invalid={!!errors.Password} autoComplete="new-password"
                            {...register("Password", {
                                required: "Password is required",
                                
                            })} />
                    </Field>
                </div>
                <div className="form-actions" style={{ marginTop: 22 }}>
                    <button className="btn btn-primary" disabled={isSubmitting || !isDirty}>
                        {isSubmitting ? <><Spinner /> Saving…</> : "Save changes"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ProfileEditor;
