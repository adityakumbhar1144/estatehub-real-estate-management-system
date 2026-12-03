import { useContext } from "react";
import { ConfirmContext } from "../context/contexts";

// const confirm = useConfirm(); if (await confirm({ title, message })) { ... }
export default function useConfirm() {
    return useContext(ConfirmContext);
}
