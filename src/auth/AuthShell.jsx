import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { Brand } from "../components/Navbar";

// Two-column layout shared by every login / register page.
function AuthShell({ icon, side, title, subtitle, points = [], children, footer }) {
    return (
        <div className="auth">
            <aside className={`auth-aside ${side}`}>
                <Brand />
                <div className="auth-aside-body">
                    <div className="auth-aside-icon"><Icon name={icon} size={28} /></div>
                    <h2>{title}</h2>
                    <p>{subtitle}</p>
                    <ul>
                        {points.map((p) => (
                            <li key={p}><Icon name="check-circle" size={18} /> {p}</li>
                        ))}
                    </ul>
                </div>
                <Link to="/" className="auth-back"><Icon name="arrow-left" size={16} /> Back to website</Link>
            </aside>
            <section className="auth-main">
                <div className="auth-card">{children}</div>
                {footer && <p className="auth-footer">{footer}</p>}
            </section>
        </div>
    );
}

export default AuthShell;
