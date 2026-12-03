import { Link } from "react-router-dom";
import Icon from "./Icon";
import { Empty } from "./ui";
import { imageUrl, LISTING } from "../config";
import { formatPrice, pick } from "../utils/session";
import fallback from "../assets/img1.jpg";

// Grid of compact property cards for dashboards. `actions(property)` returns extra buttons.
function PropertyCards({ properties, types, locations, actions, empty = "No properties found.", emptyAction }) {

    if (!properties.length) {
        return <Empty icon="home" title={empty} compact>{emptyAction}</Empty>;
    }

    return (
        <div className="dash-props">
            {properties.map((p) => {
                const id = pick(p, "PropertyID");
                const rent = Number(p.ListingTypeId) === 2;
                return (
                    <article className="prop-card" key={id}>
                        <div className="prop-media">
                            <img src={imageUrl(p.ImageURL1) || fallback} alt={p.Title} loading="lazy" onError={(e) => { e.currentTarget.src = fallback; }} />
                            <div className="prop-tags">
                                <span className={`badge ${rent ? "badge-rent" : "badge-sale"}`}>{LISTING[p.ListingTypeId] || "For Sale"}</span>
                            </div>
                        </div>
                        <div className="prop-body">
                            <div className="prop-price num">{formatPrice(p.Price)}{rent && <small> / month</small>}</div>
                            <h3 className="prop-title">{p.Title}</h3>
                            <div className="prop-loc"><Icon name="pin" size={15} /> {types[p.typeId] || "Property"} · {locations[p.locId] || "-"}</div>
                            <div className="prop-actions">
                                <Link to={`/properties/${id}`} className="btn btn-soft btn-sm">View</Link>
                                {actions && actions(p)}
                            </div>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

export default PropertyCards;
