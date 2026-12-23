import { useEffect, useState } from "react";
import { getBranches, getBranchMenu } from "../services/api";
import { openWhatsAppEnquiry } from "../services/whatsapp";

export default function BranchMenuExample() {
  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState("");
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getBranches().then((items) => {
      setBranches(items);
      if (items.length) setBranchId(String(items[0].id));
    }).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!branchId) return;
    setLoading(true);
    getBranchMenu(branchId)
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [branchId]);

  const selectedBranch = branches.find((b) => String(b.id) === branchId);

  return (
    <section>
      <label htmlFor="branch-select">Choose a branch</label>
      <select id="branch-select" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
        {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
      {error && <p role="alert">{error}</p>}
      {loading ? <p>Loading menu…</p> : (
        <div className="product-grid">
          {products.map((p) => (
            <article key={p.id}>
              {p.image_url && <img src={p.image_url} alt={p.name} loading="lazy" />}
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <strong>₹{p.price.toFixed(2)}</strong>
              <p>{p.is_available ? "Available" : "Currently unavailable"}</p>
              <button
                type="button"
                disabled={!p.is_available || !selectedBranch?.whatsapp_number}
                onClick={() => openWhatsAppEnquiry(
                  selectedBranch.whatsapp_number,
                  `Hello ${selectedBranch.name}, I would like to enquire about ${p.name} (₹${p.price.toFixed(2)}). Is it available?`
                )}
              >
                Enquire on WhatsApp
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
