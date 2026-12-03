import { useState } from "react";
import { formatPrice } from "../utils/session";

// Home-loan EMI estimate for properties that are for sale
function EmiCalculator({ price }) {
    const [down, setDown] = useState(20);   // % of price paid upfront
    const [rate, setRate] = useState(8.5);  // % per year
    const [years, setYears] = useState(20);

    const loan = price * (1 - down / 100);
    const r = rate / 12 / 100;
    const n = years * 12;
    const emi = r === 0 ? loan / n : (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    const interest = total - loan;
    const interestShare = total ? Math.round((interest / total) * 100) : 0;

    const money = (v) => "₹" + Math.round(v).toLocaleString("en-IN");

    return (
        <div className="vp-block">
            <h2>Estimate your monthly EMI</h2>
            <div className="emi">
                <div className="emi-inputs">
                    <label>
                        <span>Down payment <b className="num">{down}% · {formatPrice(price * down / 100)}</b></span>
                        <input type="range" min="0" max="80" step="5" value={down} onChange={(e) => setDown(Number(e.target.value))} />
                    </label>
                    <label>
                        <span>Interest rate <b className="num">{rate}% per year</b></span>
                        <input type="range" min="6" max="14" step="0.1" value={rate} onChange={(e) => setRate(Number(Number(e.target.value).toFixed(1)))} />
                    </label>
                    <label>
                        <span>Loan tenure <b className="num">{years} years</b></span>
                        <input type="range" min="5" max="30" step="1" value={years} onChange={(e) => setYears(Number(e.target.value))} />
                    </label>
                </div>
                <div className="emi-result">
                    <small>Monthly EMI</small>
                    <strong className="num">{money(emi)}</strong>
                    <div className="emi-bar" aria-hidden="true"><span style={{ width: `${100 - interestShare}%` }} /></div>
                    <dl>
                        <div><dt>Loan amount</dt><dd className="num">{money(loan)}</dd></div>
                        <div><dt>Total interest</dt><dd className="num">{money(interest)}</dd></div>
                        <div><dt>Total payable</dt><dd className="num">{money(total)}</dd></div>
                    </dl>
                </div>
            </div>
            <p className="muted" style={{ fontSize: "0.82rem", margin: "12px 0 0" }}>Indicative figures only. Your bank's final offer may differ.</p>
        </div>
    );
}

export default EmiCalculator;
