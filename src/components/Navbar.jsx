import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import Icon from "./Icon";
import useAuth from "../hooks/useAuth";
import useTheme from "../hooks/useTheme";
import useToast from "../hooks/useToast";
import { buyerName, initials, sellerName } from "../utils/session";
import { SITE } from "../config";

export function Brand({ to = "/" }) {
    return (
        <Link to={to} className="brand" aria-label={`${SITE.name} home`}>
            <span className="brand-mark"><Icon name="home" size={20} /></span>
            <span>Estate<b>Hub</b></span>
        </Link>
    );
}

function Navbar() {
    const { admin, buyer, seller, loggedIn, logout } = useAuth();
    const { theme, toggle } = useTheme();
    const toast = useToast();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [open, setOpen] = useState(false);
    const [menu, setMenu] = useState(null); // "login" | "user"
    const ref = useRef(null);

    // close menus on navigation
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setOpen(false);
        setMenu(null);
    }, [pathname]);

    // close dropdown when clicking elsewhere
    useEffect(() => {
        const onClick = (e) => ref.current && !ref.current.contains(e.target) && setMenu(null);
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    const name = admin ? "Administrator" : seller ? sellerName(seller) : buyer ? buyerName(buyer) : "";
    const role = admin ? "Admin" : seller ? "Seller" : "Buyer";
    const dashboard = admin ? "/admin-dashboard" : seller ? "/seller-dashboard" : "/buyer-dashboard";

    const doLogout = () => {
        logout();
        toast.info("You have been logged out.");
        navigate("/");
    };

    return (
        <header className={`nav ${open ? "open" : ""}`} ref={ref}>
            <div className="container nav-inner">
                <Brand />

                <nav className="nav-links" aria-label="Main">
                    <NavLink to="/" end>Home</NavLink>
                    <NavLink to="/properties">Properties</NavLink>
                    <NavLink to="/about">About</NavLink>
                    <NavLink to="/contact">Contact</NavLink>
                </nav>

                <div className="nav-right">
                    <a className="nav-phone" href={`tel:${SITE.phone.replace(/\s/g, "")}`}>
                        <Icon name="phone" size={16} /> {SITE.phone}
                    </a>

                    <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
                        <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
                    </button>

                    {loggedIn ? (
                        <div className={`dropdown ${menu === "user" ? "open" : ""}`}>
                            <button className="icon-btn" style={{ border: 0, background: "none" }} onClick={() => setMenu(menu === "user" ? null : "user")} aria-haspopup="menu" aria-expanded={menu === "user"} aria-label="Account menu">
                                <span className="avatar">{initials(name)}</span>
                            </button>
                            <div className="dropdown-menu" role="menu">
                                <div className="dropdown-label">{role} · {name}</div>
                                <Link to={dashboard}><Icon name="dashboard" size={17} /> Dashboard</Link>
                                {admin && <Link to="/property"><Icon name="database" size={17} /> Manage tables</Link>}
                                <hr />
                                <button onClick={doLogout}><Icon name="logout" size={17} /> Log out</button>
                            </div>
                        </div>
                    ) : (
                        <div className={`dropdown ${menu === "login" ? "open" : ""}`}>
                            <button className="btn btn-primary btn-sm" onClick={() => setMenu(menu === "login" ? null : "login")} aria-haspopup="menu" aria-expanded={menu === "login"}>
                                <Icon name="user" size={16} /> Log in <Icon name="down" size={14} />
                            </button>
                            <div className="dropdown-menu" role="menu">
                                <div className="dropdown-label">Log in as</div>
                                <Link to="/buyer-login"><Icon name="search" size={17} /> Buyer</Link>
                                <Link to="/seller-login"><Icon name="building" size={17} /> Seller</Link>
                                <Link to="/admin-login"><Icon name="shield" size={17} /> Admin</Link>
                            </div>
                        </div>
                    )}

                    <button className="icon-btn menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
                        <Icon name={open ? "x" : "menu"} size={20} />
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
