import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { PageHero } from "../components/ui";
import useProperties from "../hooks/useProperties";
import img from "../assets/img3.jpg";

const VALUES = [
    { icon: "shield", title: "Direct from owners", text: "Sellers publish and manage their own listings, so what you read is what the owner wrote." },
    { icon: "message", title: "Clear communication", text: "Enquiries and replies live in one thread. Buyers and sellers always know where things stand." },
    { icon: "star", title: "Reviews that count", text: "Only registered buyers can review a property, which keeps feedback genuine." },
    { icon: "trending", title: "Fair and transparent", text: "No commission, no paid placement. Listings appear in the order they are posted." },
];

function About() {
    const { properties, loading } = useProperties();
    const unique = (key) => new Set(properties.map((p) => p[key]).filter((v) => v !== null && v !== undefined)).size;

    const stats = [
        { label: "Properties listed", value: properties.length },
        { label: "Cities covered", value: unique("locId") },
        { label: "Property types", value: unique("typeId") },
        { label: "Active sellers", value: unique("SellerID") },
    ];

    return (
        <>
            <PageHero title="A simpler way to buy, sell and rent" crumbs={[<Link to="/" key="h">Home</Link>, "About"]}>
                EstateHub connects people who have a property with people who are looking for one, without a middleman.
            </PageHero>

            <section className="section">
                <div className="container split">
                    <div className="split-media"><img src={img} alt="A comfortable family home" loading="lazy" /></div>
                    <div>
                        <h2>Why we built EstateHub</h2>
                        <p>
                            Finding a home usually means calling several agents, repeating the same questions and paying a commission
                            for introductions you could have made yourself. We wanted a place where a buyer can read a listing,
                            ask the owner a question and get an answer in the same afternoon.
                        </p>
                        <p>
                            Today buyers browse and save properties, sellers publish and update listings, and everyone can follow
                            an enquiry from the first message to the reply, all in one dashboard.
                        </p>
                        <div className="hero-actions">
                            <Link to="/properties" className="btn btn-primary">Browse properties</Link>
                            <Link to="/contact" className="btn btn-outline">Contact us</Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section alt tight">
                <div className="container">
                    <div className="stat-strip">
                        {stats.map((s) => (
                            <div key={s.label}>
                                <strong className="num">{loading ? "–" : s.value}</strong>
                                <span>{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="section-head center">
                        <h2>What we stand for</h2>
                        <p>Four principles guide every feature we build.</p>
                    </div>
                    <div className="value-grid">
                        {VALUES.map((v) => (
                            <div className="value-card" key={v.title}>
                                <span className="type-icon"><Icon name={v.icon} size={24} /></span>
                                <h3>{v.title}</h3>
                                <p>{v.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="cta-band">
                <div className="container cta-inner">
                    <div>
                        <h2>Ready to find your next home?</h2>
                        <p>Create a free account and start saving the places you love.</p>
                    </div>
                    <Link to="/register-buyer" className="btn btn-accent btn-lg">Create an account <Icon name="arrow-right" size={18} /></Link>
                </div>
            </section>
        </>
    );
}

export default About;
