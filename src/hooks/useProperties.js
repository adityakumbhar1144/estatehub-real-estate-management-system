import { useCallback, useEffect, useState } from "react";
import { API } from "../config";
import { errorMessage, getList } from "../api/client";

// Loads every property once. Used by the public pages and dashboards.
export default function useProperties() {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setProperties(await getList(API.property));
            setError("");
        } catch (err) {
            console.log(err);
            setError(errorMessage(err, "Unable to load properties."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    return { properties, loading, error, reload: load };
}
