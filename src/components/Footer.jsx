import { Link } from "react-router-dom";
import Icon from "./Icon";
import { Brand } from "./Navbar";
import { SITE } from "../config";

function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div>
                        <Brand />
                        <p style={{ marginTop: 16 }}>
                            Browse homes, plots and rentals across Maharashtra and talk to the owner directly. No middlemen, no hidden fees.
                        </p>
                    </div>
                    <div>
                        <h4>Explore</h4>
                        <ul>
                            <li><Link to="/properties">All properties</Link></li>
                            <li><Link to="/properties?listing=1">Homes for sale</Link></li>
                            <li><Link to="/properties?listing=2">Homes for rent</Link></li>
                            <li><Link to="/about">About us</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Accounts</h4>
                        <ul>
                            <li><Link to="/buyer-login">Buyer login</Link></li>
                            <li><Link to="/seller-login">Seller login</Link></li>
                            <li><Link to="/register-buyer">Create a buyer account</Link></li>
                            <li><Link to="/register-seller">List your property</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Contact</h4>
                        <ul>
                            <li><Icon name="pin" size={16} /> {SITE.address}</li>
                            <li><Icon name="phone" size={16} /> {SITE.phone}</li>
                            <li><Icon name="mail" size={16} /> {SITE.email}</li>
                            <li><Icon name="clock" size={16} /> {SITE.hours}</li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
                    <span>Built with React, Vite and PHP</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
