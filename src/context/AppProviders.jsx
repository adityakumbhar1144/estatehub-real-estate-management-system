import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthContext, ConfirmContext, ThemeContext, ToastContext } from "./contexts";
import Icon from "../components/Icon";
import { getBuyer, getSeller, isAdmin, logoutAll } from "../utils/session";

/* ---------------- Theme (light / dark) ---------------- */

function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem("theme");
            if (saved) return saved;
        } catch { /* ignore */ }
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem("theme", theme); } catch { /* ignore */ }
    }, [theme]);

    const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
    const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/* ---------------- Toasts ---------------- */

function ToastProvider({ children }) {
    const [items, setItems] = useState([]);
    const nextId = useRef(1);

    const remove = useCallback((id) => setItems((l) => l.filter((t) => t.id !== id)), []);

    const push = useCallback((type, text) => {
        const id = nextId.current++;
        setItems((l) => [...l.slice(-3), { id, type, text }]);
        setTimeout(() => remove(id), type === "error" ? 6000 : 3800);
    }, [remove]);

    const api = useMemo(() => ({
        success: (t) => push("success", t),
        error: (t) => push("error", t),
        info: (t) => push("info", t),
    }), [push]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="toasts" role="status" aria-live="polite">
                {items.map((t) => (
                    <div className={`toast ${t.type}`} key={t.id}>
                        <Icon name={t.type === "error" ? "alert" : t.type === "success" ? "check-circle" : "info"} size={20} />
                        <span>{t.text}</span>
                        <button aria-label="Dismiss" onClick={() => remove(t.id)}>
                            <Icon name="x" size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

/* ---------------- Confirm dialog ---------------- */

function ConfirmProvider({ children }) {
    const [dialog, setDialog] = useState(null);

    const confirm = useCallback(
        (options) => new Promise((resolve) => setDialog({ ...options, resolve })),
        []
    );

    const close = (answer) => {
        dialog.resolve(answer);
        setDialog(null);
    };

    useEffect(() => {
        if (!dialog) return;
        const onKey = (e) => e.key === "Escape" && (dialog.resolve(false), setDialog(null));
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [dialog]);

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            {dialog && (
                <div className="modal-backdrop" onMouseDown={() => close(false)}>
                    <div
                        className="modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="confirm-title"
                        onMouseDown={(e) => e.stopPropagation()}
                    >
                        <div className={`modal-icon ${dialog.danger === false ? "" : "danger"}`}>
                            <Icon name={dialog.danger === false ? "help" : "trash"} size={22} />
                        </div>
                        <h3 id="confirm-title">{dialog.title || "Are you sure?"}</h3>
                        {dialog.message && <p>{dialog.message}</p>}
                        <div className="modal-actions">
                            <button className="btn btn-ghost" onClick={() => close(false)}>Cancel</button>
                            <button
                                autoFocus
                                className={`btn ${dialog.danger === false ? "btn-primary" : "btn-danger"}`}
                                onClick={() => close(true)}
                            >
                                {dialog.confirmText || "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}

/* ---------------- Auth (buyer / seller / admin) ---------------- */

function AuthProvider({ children }) {
    const [state, setState] = useState(() => ({
        buyer: getBuyer(),
        seller: getSeller(),
        admin: isAdmin(),
    }));

    const value = useMemo(() => ({
        ...state,
        loggedIn: !!(state.buyer || state.seller || state.admin),
        loginBuyer: (buyer) => {
            logoutAll();
            localStorage.setItem("buyer", JSON.stringify(buyer));
            setState({ buyer, seller: null, admin: false });
        },
        loginSeller: (seller) => {
            logoutAll();
            localStorage.setItem("seller", JSON.stringify(seller));
            setState({ buyer: null, seller, admin: false });
        },
        loginAdmin: () => {
            logoutAll();
            localStorage.setItem("admin", "true");
            setState({ buyer: null, seller: null, admin: true });
        },
        updateUser: (role, user) => {
            localStorage.setItem(role, JSON.stringify(user));
            setState((s) => ({ ...s, [role]: user }));
        },
        logout: () => {
            logoutAll();
            setState({ buyer: null, seller: null, admin: false });
        },
    }), [state]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default function AppProviders({ children }) {
    return (
        <ThemeProvider>
            <ToastProvider>
                <ConfirmProvider>
                    <AuthProvider>{children}</AuthProvider>
                </ConfirmProvider>
            </ToastProvider>
        </ThemeProvider>
    );
}
