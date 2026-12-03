import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { Field, PageHero, Spinner } from "../components/ui";
import useToast from "../hooks/useToast";
import { addMessage } from "../utils/messages";
import { EMAIL_RE, PHONE_RE } from "../utils/session";
import { SITE } from "../config";

const FAQ = [
    { q: "Do I need an account to browse properties?", a: "No. Anyone can browse and search. You need a free buyer account to save properties, send enquiries and write reviews." },
    { q: "Do you charge a commission?", a: "No. Sellers list their own properties and buyers talk to them directly." },
    { q: "How do I list my property?", a: "Create a seller account, open your dashboard and choose Add property. You will need a title, price, address and one photo." },
    { q: "How quickly will a seller reply?", a: "It depends on the seller. You will see every reply in the My Enquiries tab of your buyer dashboard." },
];

function Contact() {
    const toast = useToast();
    const [sent, setSent] = useState(false);
    const [open, setOpen] = useState(0);

    const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
    });

    const msg = useWatch({ control, name: "message" });

    const onSubmit = async (data) => {
        // small delay so the button shows its loading state
        await new Promise((r) => setTimeout(r, 400));
        addMessage(data);
        reset();
        setSent(true);
        toast.success("Message sent. We'll get back to you soon.");
    };

    const info = [
        { icon: "pin", title: "Visit us", lines: [SITE.address] },
        { icon: "phone", title: "Call us", lines: [SITE.phone, "+91 87654 32109"] },
        { icon: "mail", title: "Email us", lines: [SITE.email, "support@estatehub.com"] },
        { icon: "clock", title: "Opening hours", lines: [SITE.hours] },
    ];

    return (
        <>
            <PageHero title="Get in touch" crumbs={[<Link to="/" key="h">Home</Link>, "Contact"]}>
                Questions about a property, a listing or your account? Send us a note and we'll reply within one working day.
            </PageHero>

            <section className="section tight">
                <div className="container">
                    <div className="info-grid">
                        {info.map((c) => (
                            <div className="info-card" key={c.title}>
                                <span className="type-icon"><Icon name={c.icon} size={22} /></span>
                                <h3>{c.title}</h3>
                                {c.lines.map((l) => <p key={l}>{l}</p>)}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section" style={{ paddingTop: 24 }}>
                <div className="container contact-grid">
                    <div>
                        <h2>Send us a message</h2>
                        <p className="muted" style={{ maxWidth: "46ch" }}>
                            Tell us what you're looking for or what went wrong. The more detail you add, the faster we can help.
                        </p>

                        <h3 style={{ marginTop: 40 }}>Common questions</h3>
                        <div className="faq">
                            {FAQ.map((f, i) => (
                                <div className={`faq-item ${open === i ? "open" : ""}`} key={f.q}>
                                    <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                                        {f.q}<Icon name="down" size={18} />
                                    </button>
                                    {open === i && <p>{f.a}</p>}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="panel contact-form">
                        {sent && (
                            <div className="alert ok">
                                <Icon name="check-circle" size={18} />
                                <span>Thanks, your message is in. We'll reply by email or phone.</span>
                            </div>
                        )}
                        <form onSubmit={handleSubmit(onSubmit)} noValidate>
                            <div className="form-grid">
                                <Field label="Your name" error={errors.name?.message}>
                                    <input className={`input ${errors.name ? "invalid" : ""}`} placeholder="Full name" autoComplete="name"
                                        {...register("name", {
                                            required: "Your name is required",
                                            pattern: { value: /^[A-Za-z .'-]+$/, message: "Use letters only" },
                                        })} />
                                </Field>
                                <Field label="Email" error={errors.email?.message}>
                                    <input type="email" className={`input ${errors.email ? "invalid" : ""}`} placeholder="you@example.com" autoComplete="email"
                                        {...register("email", {
                                            required: "Email is required",
                                            pattern: { value: EMAIL_RE, message: "Enter a valid email address" },
                                        })} />
                                </Field>
                                <Field label="Phone (optional)" error={errors.phone?.message}>
                                    <input inputMode="numeric" maxLength={10} className={`input ${errors.phone ? "invalid" : ""}`} placeholder="10 digit number" autoComplete="tel"
                                        {...register("phone", {
                                            validate: (v) => !v || PHONE_RE.test(v) || "Enter exactly 10 digits",
                                        })} />
                                </Field>
                                <Field label="Subject" error={errors.subject?.message}>
                                    <select className={`select ${errors.subject ? "invalid" : ""}`}
                                        {...register("subject", { required: "Choose a subject" })}>
                                        <option value="">Select a subject</option>
                                        <option>Buying a property</option>
                                        <option>Renting a property</option>
                                        <option>Listing my property</option>
                                        <option>Account help</option>
                                        <option>Something else</option>
                                    </select>
                                </Field>
                                <Field label="Message" error={errors.message?.message} className="full"
                                    hint={<><span>Include a property reference if you have one.</span><span className="num">{(msg || "").length}/500</span></>}>
                                    <textarea rows={5} maxLength={500} className={`textarea ${errors.message ? "invalid" : ""}`} placeholder="How can we help?"
                                        {...register("message", {
                                            required: "Write a message",
                                            minLength: { value: 10, message: "Add a little more detail (10+ characters)" },
                                        })} />
                                </Field>
                            </div>
                            <button className="btn btn-primary btn-lg" style={{ marginTop: 20 }} disabled={isSubmitting}>
                                {isSubmitting ? <><Spinner /> Sending…</> : <><Icon name="send" size={18} /> Send message</>}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Contact;
