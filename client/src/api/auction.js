import axios from "axios";
const VITE_AUCTION_API = import.meta.env.VITE_AUCTION_API;

export const getAuctions = async () => {
    const res = await axios.get(`${VITE_AUCTION_API}`, { withCredentials: true });
    return res.data;
};

export const getMyAuctions = async () => {
    const res = await axios.get(`${VITE_AUCTION_API}/myauction`, { withCredentials: true });
    return res.data;
};

export const viewAuction = async (id) => {
    const res = await axios.get(`${VITE_AUCTION_API}/${id}`, { withCredentials: true });
    return res.data;
};

export const placeBid = async ({ bidAmount, id }) => {
    const res = await axios.post(`${VITE_AUCTION_API}/${id}`, { bidAmount }, { withCredentials: true });
    return res.data;
};

export const createAuction = async (data) => {
    // Accept either FormData or plain object
    let payload = data;
    if (!(data instanceof FormData)) {
        payload = new FormData();
        payload.append("itemName", data.itemName);
        payload.append("startingPrice", data.startingPrice);
        payload.append("itemDescription", data.itemDescription);
        payload.append("itemCategory", data.itemCategory);
        payload.append("itemStartDate", data.itemStartDate);
        payload.append("itemEndDate", data.itemEndDate);
        payload.append("itemPhoto", data.itemPhoto);
        if (data.variety) payload.append("variety", data.variety);
        if (data.quantity) payload.append("quantity", data.quantity);
        if (data.grade) payload.append("grade", data.grade);
        if (data.origin) payload.append("origin", data.origin);
        if (data.moistureContent) payload.append("moistureContent", data.moistureContent);
        if (data.harvestDate) payload.append("harvestDate", data.harvestDate);
    }

    const res = await axios.post(`${VITE_AUCTION_API}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
    });
    return res.data;
};

export const dashboardStats = async () => {
    const res = await axios.get(`${VITE_AUCTION_API}/stats`, { withCredentials: true });
    return res.data;
};
