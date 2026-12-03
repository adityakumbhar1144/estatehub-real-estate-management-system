import { Link } from "react-router-dom";
import Icon from "../components/Icon";

function NotFound() {
    return (
        <section className="container notfound">
            <p className="notfound-code num">404</p>
            <h1>This page has moved out</h1>
            <p>The address you opened doesn't exist, or the page was removed.</p>
            <div className="hero-actions" style={{ justifyContent: "center" }}>
                <Link to="/" className="btn btn-primary btn-lg"><Icon name="home" size={18} /> Go home</Link>
                <Link to="/properties" className="btn btn-outline btn-lg">Browse properties</Link>
            </div>
        </section>
    );
}

export default NotFound;
