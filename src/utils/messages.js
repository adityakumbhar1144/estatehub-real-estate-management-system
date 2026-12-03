// "Contact us" messages. The PHP API has no table for them, so they are kept
// in the browser and shown in the admin dashboard (Messages tab).
const KEY = "contact_messages";

export const getMessages = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
        return [];
    }
};

const save = (list) => localStorage.setItem(KEY, JSON.stringify(list));

export const addMessage = (msg) => {
    const list = getMessages();
    list.unshift({ id: Date.now(), date: new Date().toISOString(), read: false, ...msg });
    save(list);
};

export const markRead = (id) => save(getMessages().map((m) => (m.id === id ? { ...m, read: true } : m)));
export const removeMessage = (id) => save(getMessages().filter((m) => m.id !== id));
