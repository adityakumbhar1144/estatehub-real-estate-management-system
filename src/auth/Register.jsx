import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import client, { errorMessage } from "../api/client";
import { API } from "../config";
import AuthShell from "./AuthShell";
import { Field, Spinner } from "../components/ui";
import PasswordInput from "../components/PasswordInput";
import useToast from "../hooks/useToast";
import { clean, EMAIL_RE, PHONE_RE } from "../utils/session";

// Sign-up page for buyers and sellers. role = "buyer" | "seller"
function Register({ role }) {
    const navigate = useNavigate();
    const toast = useToast();
    const isBuyer = role === "buyer";
    const [serverError, setServerError] = useState("");

    const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { FullName: "", Email: "", Phone: "", Password: "", Confirm: "" },
    });

    const onSubmit = async (data) => {
        setServerError("");
        try {
            const res = await client.post(isBuyer ? API.buyer : API.seller, {
                FullName: clean(data.FullName),
                Email: clean(data.Email),
                Phone: clean(data.Phone),
                Password: clean(data.Password),
            });
            if (res.data.status) {
                toast.success("Account created. Please log in.");
                navigate(isBuyer ? "/buyer-login" : "/seller-login");
            } else {
                setServerError(res.data.msg || "Registration failed.");
            }
        } catch (err) {
            console.log(err);
            setServerError(errorMessage(err, "Unable to connect to the server."));
        }
    };

    return (
        <AuthShell
            side={role}
            icon={isBuyer ? "search" : "building"}
            title={isBuyer ? "Your next home starts here" : "Put your property in front of buyers"}
            subtitle={isBuyer
                ? "A free account lets you save properties and message sellers."
                : "A free seller account lets you list properties and reply to buyers."}
            points={isBuyer
                ? ["Free, takes under a minute", "Save as many favorites as you like", "Keep all seller replies together"]
                : ["Free, takes under a minute", "Upload photos and edit any time", "Get enquiries straight to your dashboard"]}
            footer={<>Already registered? <Link to={isBuyer ? "/buyer-login" : "/seller-login"}>Log in</Link></>}
        >
            <h1>{isBuyer ? "Create buyer account" : "Create seller account"}</h1>
            <p className="auth-sub">Fill in your details to get started.</p>

            {serverError && <div className="alert err" role="alert">{serverError}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="auth-form">
                <Field label="Full name" error={errors.FullName?.message}>
                    <input
                        autoComplete="name" placeholder="As on your ID"
                        className={`input ${errors.FullName ? "invalid" : ""}`}
                        {...register("FullName", {
                            required: "Full name is required",
                            pattern: { value: /^[A-Za-z .'-]+$/, message: "Use letters only" },
                            minLength: { value: 3, message: "Enter at least 3 characters" },
                        })}
                    />
                </Field>
                <div className="form-grid">
                    <Field label="Email address" error={errors.Email?.message}>
                        <input
                            type="email" autoComplete="email" placeholder="you@example.com"
                            className={`input ${errors.Email ? "invalid" : ""}`}
                            {...register("Email", {
                                required: "Email is required",
                                pattern: { value: EMAIL_RE, message: "Enter a valid email address" },
                            })}
                        />
                    </Field>
                    <Field label="Mobile number" error={errors.Phone?.message}>
                        <input
                            inputMode="numeric" autoComplete="tel" placeholder="10 digit number" maxLength={10}
                            className={`input ${errors.Phone ? "invalid" : ""}`}
                            {...register("Phone", {
                                required: "Mobile number is required",
                                pattern: { value: PHONE_RE, message: "Enter exactly 10 digits" },
                            })}
                        />
                    </Field>
                    <Field label="Password" error={errors.Password?.message}>
                        <PasswordInput
                            autoComplete="new-password" placeholder="At least 6 characters" invalid={!!errors.Password}
                            {...register("Password", {
                                required: "Password is required",
                                minLength: { value: 6, message: "Password must be at least 6 characters" },
                            })}
                        />
                    </Field>
                    <Field label="Confirm password" error={errors.Confirm?.message}>
                        <PasswordInput
                            autoComplete="new-password" placeholder="Repeat password" invalid={!!errors.Confirm}
                            {...register("Confirm", {
                                required: "Please confirm your password",
                                validate: (v) => v === getValues("Password") || "Passwords do not match",
                            })}
                        />
                    </Field>
                </div>
                <button className="btn btn-primary btn-lg btn-block" disabled={isSubmitting}>
                    {isSubmitting ? <><Spinner /> Creating account…</> : "Create account"}
                </button>
            </form>
        </AuthShell>
    );
}

export default Register;
