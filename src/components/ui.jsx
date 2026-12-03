import Icon from "./Icon";

// Small presentational helpers shared across the app.

export function Field({ label, error, hint, children, className = "" }) {
    return (
        <div className={`field ${className}`}>
            {label && <label>{label}</label>}
            {children}
            {error && (
                <span className="field-error" role="alert">
                    <Icon name="alert" size={14} /> {error}
                </span>
            )}
            {hint && !error && <span className="field-hint">{hint}</span>}
        </div>
    );
}

export function Stars({ value = 0 }) {
    const n = Math.round(Number(value) || 0);
    return (
        <span className="stars" aria-label={`${n} out of 5`}>
            {"★".repeat(n)}<span className="off">{"★".repeat(5 - n)}</span>
        </span>
    );
}

export function Empty({ icon = "search", title, children, action, compact }) {
    return (
        <div className={`empty ${compact ? "compact" : ""}`}>
            <div className="empty-icon"><Icon name={icon} size={28} /></div>
            <h3>{title}</h3>
            {children && <p>{children}</p>}
            {action}
        </div>
    );
}

export function Spinner() {
    return <span className="spinner" aria-hidden="true" />;
}

export function CardSkeletons({ count = 6 }) {
    return (
        <div className="prop-grid" aria-busy="true" aria-label="Loading properties">
            {Array.from({ length: count }).map((_, i) => (
                <div className="sk-card" key={i}>
                    <div className="skeleton sk-img" />
                    <div className="sk-body">
                        <div className="skeleton" style={{ height: 22, width: "45%" }} />
                        <div className="skeleton" style={{ height: 16, width: "80%" }} />
                        <div className="skeleton" style={{ height: 14, width: "60%" }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function Pagination({ page, pages, onChange }) {
    if (pages <= 1) return null;
    const nums = [];
    for (let i = 1; i <= pages; i++) {
        if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
        else if (nums[nums.length - 1] !== "…") nums.push("…");
    }
    return (
        <nav className="pagination" aria-label="Pagination">
            <button disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
                <Icon name="left" size={16} />
            </button>
            {nums.map((n, i) =>
                n === "…" ? <span key={`d${i}`} className="muted">…</span> : (
                    <button key={n} className={n === page ? "on" : ""} onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined}>
                        {n}
                    </button>
                )
            )}
            <button disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page">
                <Icon name="right" size={16} />
            </button>
        </nav>
    );
}

export function PageHero({ title, children, crumbs }) {
    return (
        <section className="page-hero">
            <div className="container">
                {crumbs && (
                    <div className="breadcrumb">
                        {crumbs.map((c, i) => (
                            <span key={i}>{c}{i < crumbs.length - 1 && " / "}</span>
                        ))}
                    </div>
                )}
                <h1>{title}</h1>
                {children && <p>{children}</p>}
            </div>
        </section>
    );
}
