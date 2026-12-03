import { useEffect, useState } from "react";
import { API } from "../config";
import { getList } from "../api/client";

// Names for property types and locations.
// Starts with the built-in names and adds whatever is in the database.
const defaultTypes = { 1: "Flat", 2: "House", 3: "Villa", 4: "Plot", 5: "Guesthouse" };
const defaultLocations = { 1: "Kolhapur", 2: "Pune", 3: "Mumbai", 8: "Sangli" };

export default function useLookups() {

    const [types, setTypes] = useState(defaultTypes);
    const [locations, setLocations] = useState(defaultLocations);

    useEffect(() => {

        getList(API.propertyType).then((rows) => {
            if (!rows.length) return;
            const map = {};
            rows.forEach((t) => {
                if (t.typeId !== undefined && t.typeNm) map[t.typeId] = t.typeNm;
            });
            if (Object.keys(map).length) setTypes(map);
        }).catch(() => {});

        getList(API.location).then((rows) => {
            if (!rows.length) return;
            const map = {};
            rows.forEach((l) => {
                if (l.locId !== undefined && l.locName) map[l.locId] = l.locName;
            });
            if (Object.keys(map).length) setLocations(map);
        }).catch(() => {});

    }, []);

    return { types, locations };
}
