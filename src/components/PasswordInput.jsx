import { forwardRef, useState } from "react";
import Icon from "./Icon";

// Password box with a show / hide button. Works with react-hook-form's register().
const PasswordInput = forwardRef(function PasswordInput({ invalid, ...props }, ref) {
    const [show, setShow] = useState(false);
    return (
        <div className="pw-wrap">
            <input ref={ref} type={show ? "text" : "password"} className={`input ${invalid ? "invalid" : ""}`} {...props} />
            <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
                <Icon name={show ? "eye-off" : "eye"} size={18} />
            </button>
        </div>
    );
});

export default PasswordInput;
