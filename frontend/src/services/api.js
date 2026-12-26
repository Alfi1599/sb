const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api";

async function request(path, options = {}) {
  const { headers: extraHeaders = {}, ...fetchOptions } = options;

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...extraHeaders,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export const getBranches = () => request("/branches");

export const getBranchMenu = (branchId) =>
  request(`/menu?branch_id=${encodeURIComponent(branchId)}`);

export const getReviews = () => request("/reviews");

export const submitReview = (review) =>
  request("/reviews", {
    method: "POST",
    body: JSON.stringify(review),
  });

export const submitEnquiry = (enquiry) =>
  request("/enquiries", {
    method: "POST",
    body: JSON.stringify(enquiry),
  });

export const recordEvent = (event) =>
  request("/analytics/events", {
    method: "POST",
    body: JSON.stringify(event),
  });

export async function adminLogin(username, password) {
  return request("/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function adminChangePassword(accessToken, currentPassword, newPassword) {
  return request("/admin/change-password", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });
}

// Public: retrieve the latest saved bilingual announcement.
export const getSiteSettings = () => request("/site-settings");

// Owner: save bilingual announcement settings.
export async function saveSiteSettings(accessToken, settings) {
  return request("/admin/site-settings", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      announcement_en: settings.announcement_en,
      announcement_ta: settings.announcement_ta,
      announcement_enabled: settings.announcement_enabled,
    }),
  });
}

export async function getAdminProducts(accessToken) {
  return request("/admin/products", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function createAdminProduct(accessToken, product) {
  return request("/admin/products", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(product),
  });
}

export async function updateAdminProduct(accessToken, productId, changes) {
  return request(`/admin/products/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(changes),
  });
}

export async function deleteAdminProduct(accessToken, productId) {
  return request(`/admin/products/${encodeURIComponent(productId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function uploadAdminProductImage(accessToken, file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE}/admin/product-images`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Image upload failed");
  return data;
}
