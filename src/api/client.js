import axios from "axios";

// One axios instance for the whole app: timeout + friendly errors.
const client = axios.create({ timeout: 15000 });

// Pull a readable message out of any axios error
export const errorMessage = (err, fallback = "Something went wrong. Please try again.") => {
    if (err?.response?.data?.error) return err.response.data.error;
    if (err?.response?.data?.msg) return err.response.data.msg;
    if (err?.code === "ECONNABORTED") return "The server took too long to respond.";
    if (err?.message === "Network Error") return "Unable to reach the server. Is the API running?";
    return fallback;
};

// GET that always gives back an array (the PHP API sometimes returns text on errors)
export const getList = async (url) => {
    const res = await client.get(url);
    return Array.isArray(res.data) ? res.data : [];
};

export default client;
