// Recently viewed properties (per browser)
const KEY = "recently_viewed";

export const getRecent = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
        return [];
    }
};

export const addRecent = (id) => {
    const list = [String(id), ...getRecent().filter((x) => x !== String(id))].slice(0, 6);
    localStorage.setItem(KEY, JSON.stringify(list));
};
