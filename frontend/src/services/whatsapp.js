// Store the real business WhatsApp number in a public configuration file or API.
// International format: country code + number, digits only (India = 91).
export function openWhatsAppEnquiry(number, message) {
  const digits = String(number || "").replace(/\D/g, "");
  if (!digits) throw new Error("WhatsApp number has not been configured.");
  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
