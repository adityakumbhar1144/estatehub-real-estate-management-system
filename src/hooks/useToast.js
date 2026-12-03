import { useContext } from "react";
import { ToastContext } from "../context/contexts";

// const toast = useToast(); toast.success("Saved"); toast.error("Failed");
export default function useToast() {
    return useContext(ToastContext);
}
