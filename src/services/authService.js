const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function sendAuthRequest(endpoint, userData) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const rawBody = await response.text();

  let data = null;

  if (rawBody) {
    try {
      data = JSON.parse(rawBody);
    } catch {
      data = rawBody;
    }
  }

  if (!response.ok) {
    const message = Array.isArray(data)
      ? data.map((error) => `${error.field}: ${error.message}`).join(", ")
      : typeof data === "string"
        ? data
        : "Authentication request failed.";

    throw new Error(message);
  }

  return data;
}

export const registerUser = (userData) =>
  sendAuthRequest("/api/users", userData);

export const loginUser = (userData) =>
  sendAuthRequest("/api/users/login", userData);
