import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import AuthShell from "./AuthShell";
import { Field } from "../components/ui";
import PasswordInput from "../components/PasswordInput";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import { ADMIN } from "../config";

function AdminLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const auth = useAuth();
    const toast = useToast();
    const [serverError, setServerError] = useState("");

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { username: "", password: "" },
    });

    const onSubmit = (data) => {
        if (data.username.trim() === ADMIN.user && data.password === ADMIN.password) {
            auth.loginAdmin();
            toast.success("Welcome back, Administrator.");
            navigate(location.state?.from || "/admin-dashboard", { replace: true });
        } else {
            setServerError("Invalid admin username or password.");
        }
    };

    return (
        <AuthShell
            side="admin" icon="shield" title="Run the whole marketplace"
            subtitle="Manage buyers, sellers, listings, locations and every enquiry from one place."
            points={["Add, edit and remove records", "See marketplace stats at a glance", "Read messages from the contact form"]}
        >
            <h1>Admin log in</h1>
            <p className="auth-sub">Restricted area. Authorised staff only.</p>

            {serverError && <div className="alert err" role="alert">{serverError}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="auth-form">
                <Field label="Username" error={errors.username?.message}>
                    <input
                        autoComplete="username" placeholder="Admin username"
                        className={`input ${errors.username ? "invalid" : ""}`}
                        {...register("username", { required: "Username is required" })}
                    />
                </Field>
                <Field label="Password" error={errors.password?.message}>
                    <PasswordInput
                        autoComplete="current-password" placeholder="Password" invalid={!!errors.password}
                        {...register("password", { required: "Password is required" })}
                    />
                </Field>
                <button className="btn btn-primary btn-lg btn-block">Log in as admin</button>
            </form>
        </AuthShell>
    );
}

export default AdminLogin;
