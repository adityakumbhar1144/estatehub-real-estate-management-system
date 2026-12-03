import { Link } from "react-router-dom";
import Icon from "./Icon";

// Number tile used on the dashboards. Pass `to` (link) or `onClick` to make it clickable.
function StatCard({ icon, label, value, tone = "", to, onClick }) {
    const body = (
        <>
            <span className={`stat-icon ${tone}`}><Icon name={icon} size={22} /></span>
            <div><strong className="num">{value}</strong><span>{label}</span></div>
        </>
    );
    if (to) return <Link to={to} className="stat">{body}</Link>;
    if (onClick) return <button className="stat" onClick={onClick}>{body}</button>;
    return <div className="stat">{body}</div>;
}

export default StatCard;
