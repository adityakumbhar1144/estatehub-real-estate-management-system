import { Link, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import { initials } from "../utils/session";

// Shared sidebar + header used by the buyer, seller and admin dashboards.
// tabs: [{ key, label, icon, badge?, to? }]  (`to` opens a route, otherwise onTab(key) is called)
// A tab with `group` starts a new group in the sidebar.
function DashboardLayout({ roleLabel, userName, userEmail, tabs, active, onTab, title, subtitle, actions, children }) {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const doLogout = () => {
        logout();
        toast.info("You have been logged out.");
        navigate("/");
    };

    const item = (t, mobile) => {
        const cls = mobile
            ? `chip ${active === t.key ? "on" : ""}`
            : `dash-link ${active === t.key ? "active" : ""}`;
        const content = (
            <>
                <Icon name={t.icon} size={18} /> {t.label}
                {!mobile && t.badge ? <span className="count">{t.badge}</span> : null}
            </>
        );
        return t.to ? (
            <Link key={t.key} to={t.to} className={cls} aria-current={active === t.key ? "page" : undefined}>{content}</Link>
        ) : (
            <button key={t.key} className={cls} onClick={() => onTab(t.key)} aria-current={active === t.key ? "page" : undefined}>{content}</button>
        );
    };

    return (
        <div className="dash">
            <aside className="dash-side" aria-label={`${roleLabel} navigation`}>
                <div className="dash-who">
                    <span className="avatar">{initials(userName)}</span>
                    <div>
                        <strong>{userName}</strong>
                        <small>{userEmail || roleLabel}</small>
                    </div>
                </div>
                {tabs.map((t) => (
                    <div key={t.key} style={{ display: "contents" }}>
                        {t.group && <div className="dash-group">{t.group}</div>}
                        {item(t, false)}
                    </div>
                ))}
                <div className="spacer" />
                <button className="dash-link" onClick={doLogout}><Icon name="logout" size={18} /> Log out</button>
            </aside>

            <div style={{ minWidth: 0 }}>
                <nav className="dash-mobile-tabs" aria-label={`${roleLabel} navigation`}>
                    {tabs.map((t) => item(t, true))}
                </nav>
                <main className="dash-main">
                    <div className="dash-head">
                        <div>
                            <h1>{title}</h1>
                            {subtitle && <p>{subtitle}</p>}
                        </div>
                        {actions}
                    </div>
                    {children}
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
