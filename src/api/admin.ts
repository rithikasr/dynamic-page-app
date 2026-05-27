import { API_ENDPOINTS, getAuthHeaders, getAuthHeadersWithoutContentType } from '../constants/apiConstants';

export const fetchOrders = async () => {
  try {
    const res = await fetch(API_ENDPOINTS.ADMIN.ORDERS, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const data = await res.json();

    console.log("RAW API RESPONSE:", data);
    console.log("ORDERS ARRAY:", data.orders);

    if (!data.orders) return [];

    return data.orders;
  } catch (err) {
    console.error("Error fetching orders", err);
    return [];
  }
};

export const requestOrderApproval = async (orderId: string, approvalImage: string | File) => {
  const formData = new FormData();
  if (approvalImage instanceof File) {
    formData.append("approvalImage", approvalImage);
  } else {
    formData.append("approvalImage", approvalImage); // fallback if it's still a string URL
  }

  const res = await fetch(API_ENDPOINTS.ADMIN.REQUEST_APPROVAL(orderId), {
    method: "PATCH",
    headers: getAuthHeadersWithoutContentType(),
    body: formData,
  });

  const responseText = await res.text();
  let data;
  try {
    data = JSON.parse(responseText);
  } catch (e) {
    console.error("Non-JSON response from server:", responseText);
    throw new Error("Server returned an invalid response (check backend logs).");
  }

  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Failed to request approval");
  }

  return data;
};

