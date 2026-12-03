import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import client, { errorMessage } from "../api/client";
import { API } from "../config";
import AuthShell from "./AuthShell";
import { Field, Spinner } from "../components/ui";
import PasswordInput from "../components/PasswordInput";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import { buyerName, EMAIL_RE, sellerName } from "../utils/session";

const ROLES = {
    buyer: {
        url: API.buyerLogin, key: "buyer", dashboard: "/buyer-dashboard", register: "/register-buyer",
        icon: "search", title: "Find a home you'll love",
        subtitle: "Save favourites, message sellers and keep every reply in one place.",
        points: ["Save properties to your favorites", "Chat with sellers about a listing", "Review homes you have visited"],
    },
    seller: {
        url: API.sellerLogin, key: "seller", dashboard: "/seller-dashboard", register: "/register-seller",
        icon: "building", title: "Sell or rent out faster",
        subtitle: "List properties with photos and answer buyer enquiries from one dashboard.",
        points: ["Add and edit listings in minutes", "Reply to enquiries from buyers", "See how your listings are doing"],
    },
};

// Login page for buyers and sellers. role = "buyer" | "seller"
function UserLogin({ role }) {
    const cfg = ROLES[role];
    const navigate = useNavigate();
    const location = useLocation();
    const auth = useAuth();
    const toast = useToast();
    const [serverError, setServerError] = useState("");

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { Email: "", Password: "" },
    });

    const onSubmit = async (data) => {
        setServerError("");
        try {
            const res = await client.post(cfg.url, { Email: data.Email.trim(), Password: data.Password });
            if (res.data.status) {
                const user = res.data[cfg.key];
                if (role === "buyer") auth.loginBuyer(user); else auth.loginSeller(user);
                toast.success(`Welcome back, ${(role === "buyer" ? buyerName(user) : sellerName(user)).split(" ")[0]}!`);
                navigate(location.state?.from || cfg.dashboard, { replace: true });
            } else {
                setServerError(res.data.msg || "Invalid email or password.");
            }
        } catch (err) {
            console.log(err);
            setServerError(errorMessage(err, "Unable to connect to the server."));
        }
    };

    const label = role === "buyer" ? "Buyer" : "Seller";

    return (
        <AuthShell
            side={role} icon={cfg.icon} title={cfg.title} subtitle={cfg.subtitle} points={cfg.points}
            footer={<>New here? <Link to={cfg.register}>Create a {role} account</Link></>}
        >
            <h1>{label} log in</h1>
            <p className="auth-sub">Enter your details to open your dashboard.</p>

            {location.state?.from && <div className="alert info">Please log in to continue.</div>}
            {serverError && <div className="alert err" role="alert">{serverError}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="auth-form">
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
                <Field label="Password" error={errors.Password?.message}>
                    <PasswordInput
                        autoComplete="current-password" placeholder="Your password" invalid={!!errors.Password}
                        {...register("Password", {
                            required: "Password is required",
            
                        })}
                    />
                </Field>
                <button className="btn btn-primary btn-lg btn-block" disabled={isSubmitting}>
                    {isSubmitting ? <><Spinner /> Logging in…</> : `Log in as ${label.toLowerCase()}`}
                </button>
            </form>
        </AuthShell>
    );
}

export default UserLogin;
