import { useCallback, useState } from "react";
import useAuth from "./useAuth";
import useToast from "./useToast";
import { getFavorites, toggleFavorite } from "../utils/favorites";
import { buyerId } from "../utils/session";

// Favourite list of the logged-in buyer (stored in the browser)
export default function useFavorites() {
    const { buyer } = useAuth();
    const toast = useToast();
    const id = buyer ? String(buyerId(buyer)) : null;
    const [list, setList] = useState(() => (id ? getFavorites(id) : []));

    const toggle = useCallback((propertyId) => {
        if (!id) {
            toast.info("Log in as a buyer to save properties.");
            return;
        }
        const saved = toggleFavorite(id, propertyId);
        setList(getFavorites(id));
        toast.success(saved ? "Saved to your favorites" : "Removed from favorites");
    }, [id, toast]);

    return { favorites: list, isSaved: (pid) => list.includes(String(pid)), toggle };
}
