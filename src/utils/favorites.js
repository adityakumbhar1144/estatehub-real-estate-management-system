// Favourite properties are saved in the browser, one list per buyer.
const key = (buyerId) => `favorites_${buyerId}`;

export const getFavorites = (buyerId) => {
    try {
        return JSON.parse(localStorage.getItem(key(buyerId))) || [];
    } catch {
        return [];
    }
};

export const isFavorite = (buyerId, propertyId) =>
    getFavorites(buyerId).includes(String(propertyId));

export const toggleFavorite = (buyerId, propertyId) => {
    const id = String(propertyId);
    const list = getFavorites(buyerId);
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    localStorage.setItem(key(buyerId), JSON.stringify(next));
    return next.includes(id);
};
