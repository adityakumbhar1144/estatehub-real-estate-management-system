import { Link } from "react-router-dom";
import Icon from "./Icon";
import { imageUrl, LISTING } from "../config";
import { formatPrice, pick } from "../utils/session";
import fallback from "../assets/img1.jpg";

// One property tile. layout = "grid" | "row"
function PropertyCard({ property: p, types, locations, saved, onToggleSave, layout = "grid" }) {
    const id = pick(p, "PropertyID");
    const rent = Number(p.ListingTypeId) === 2;

    return (
        <article className={`prop-card ${layout === "row" ? "row" : ""}`}>
            <div className="prop-media">
                <img src={imageUrl(p.ImageURL1) || fallback} alt={p.Title} loading="lazy"
                    onError={(e) => { e.currentTarget.src = fallback; }} />
                <div className="prop-tags">
                    <span className={`badge ${rent ? "badge-rent" : "badge-sale"}`}>{LISTING[p.ListingTypeId] || "For Sale"}</span>
                    <span className="badge">{types[p.typeId] || "Property"}</span>
                </div>
                {onToggleSave && (
                    <button
                        className={`fav-btn ${saved ? "on" : ""}`}
                        onClick={() => onToggleSave(id)}
                        aria-label={saved ? "Remove from favorites" : "Save to favorites"}
                        aria-pressed={!!saved}
                    >
                        <Icon name="heart" size={18} fill={saved} />
                    </button>
                )}
            </div>
            <div className="prop-body">
                <div className="prop-price num">
                    {formatPrice(p.Price)}{rent && <small> / month</small>}
                </div>
                <h3 className="prop-title"><Link to={`/properties/${id}`}>{p.Title}</Link></h3>
                <div className="prop-loc">
                    <Icon name="pin" size={15} /> {p.Address ? `${p.Address}, ` : ""}{locations[p.locId] || ""}
                </div>
                {layout === "row" && p.Description && <p className="prop-desc">{p.Description}</p>}
                <div className="prop-specs num">
                    {Number(p.typeId) !== 4 && (
                        <>
                            <span><Icon name="bed" size={16} /> {p.Bedrooms || 0}</span>
                            <span><Icon name="bath" size={16} /> {p.Bathrooms || 0}</span>
                        </>
                    )}
                    <span><Icon name="ruler" size={16} /> {Number(p.Area || 0).toLocaleString("en-IN")} sq.ft</span>
                </div>
            </div>
        </article>
    );
}

export default PropertyCard;
