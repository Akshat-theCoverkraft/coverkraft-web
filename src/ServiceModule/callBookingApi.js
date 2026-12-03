const CALL_BOOKING_BASE_URL = "https://api.thecoverkraft.com/api/call-booking/public/COVERCRAFT";

const readResponse = async (response, fallbackMessage) => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.status === "error") {
    throw new Error(body.message || fallbackMessage);
  }
  return body.data;
};

const get = async (path) => readResponse(
  await fetch(`${CALL_BOOKING_BASE_URL}${path}`),
  "We could not load availability. Please try again."
);

export const callBookingApi = {
  getProducts: async () => (await get("/products") || []).filter((item) => item.active !== false),
  getLanguages: async (productId) => (await get(`/languages?productId=${encodeURIComponent(productId)}`) || []).filter((item) => item.active !== false),
  getExperts: (productId, languageId) => get(`/experts?productId=${encodeURIComponent(productId)}&languageId=${encodeURIComponent(languageId)}`),
  getSlots: (offeringId) => get(`/slots?offeringId=${encodeURIComponent(offeringId)}`),
  getAvailability: async (productId, languageId) => {
    const data = await get(`/availability?productId=${encodeURIComponent(productId)}&languageId=${encodeURIComponent(languageId)}`);
    return Array.isArray(data) ? data : data?.slots || [];
  },
  createBooking: async (payload) => {
    const response = await fetch(`${CALL_BOOKING_BASE_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      },
      body: JSON.stringify(payload),
    });
    return readResponse(response, "That time is no longer available. Please select another slot.");
  },
};
