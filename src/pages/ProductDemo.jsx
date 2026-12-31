import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";

const img = (id) =>
  `https://storage.googleapis.com/tagjs-prod.appspot.com/v1/tRZyPx9aMt/${id}_expires_30_days.png`;

const HINTS = [
  ["e.g. Industrial Safety Gloves", "e.g. 240", "e.g. 50", "e.g. 1200"],
  ["e.g. HDPE Storage Tank", "e.g. 4800", "e.g. 10", "e.g. 85"],
  ["e.g. Commercial LED Panel 36W", "e.g. 850", "e.g. 25", "e.g. 400"],
];

const newProduct = (id) => ({
  id, hints: HINTS[(id - 1) % 3], photo: null,
  name: "", category: "", price: "", moq: "", stock: "", description: "",
});

function validate(p) {
  const errors = {};
  const price = p.price.trim();
  if (!p.name.trim()) errors.name = "Enter the product name.";
  if (!p.category) errors.category = "Choose a category.";
  if (price && !(/^\d+(\.\d{1,2})?$/.test(price) && Number(price) > 0))
    errors.price = "Enter a price above 0, like 240 or 99.50.";
  if (!/^\d+$/.test(p.moq.trim()) || Number(p.moq) < 1)
    errors.moq = "Enter a whole number, 1 or more.";
  if (!/^\d+$/.test(p.stock.trim()))
    errors.stock = "Enter a whole number, 0 or more.";
  return errors;
}

export default function ProductDemo() {
  const navigate = useNavigate();
  const [products, setProducts] = useState(() => [1, 2, 3].map(newProduct));
  const [errors, setErrors] = useState({}); // { productId: { field: message } }
  const [agreed, setAgreed] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const nextId = useRef(4);

  const updateProduct = (id, field, value) => {
    setProducts((list) => list.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
    setErrors((all) => ({ ...all, [id]: { ...all[id], [field]: "" } }));
  };

  const addProduct = () => {
    const id = nextId.current++;
    setProducts((list) => [...list, newProduct(id)]);
  };

  const removeProduct = (id) =>
    setProducts((list) => list.filter((p) => p.id !== id));

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = {};
    products.forEach((p) => {
      const result = validate(p);
      if (Object.keys(result).length) found[p.id] = result;
    });
    setErrors(found);

    if (Object.keys(found).length)
      return setFormError("Some product details need attention. Check the fields marked in red.");
    if (!agreed) return setFormError("Tick the confirmation box to continue.");
    setFormError("");
    setDone(true);
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F7FA] text-left">
      <Navbar step="Step 2 of 2" />

      <main className="w-full max-w-[800px] mx-auto py-6 md:py-10 px-4 flex flex-col gap-5">
        {done ? (
          <div role="status" className="bg-white p-8 rounded-2xl border border-slate-300 text-center">
            <h1 className="text-[#1E2B7B] text-2xl font-bold">Registration complete</h1>
            <p className="text-[#454651] mt-3">
              The frontend registration process is complete with {products.length} product(s).
              Nothing has been sent to a server yet.
            </p>
            <button type="button" onClick={() => navigate("/")} className="mt-6 py-3 px-6 rounded-lg bg-[#006B5E] text-white font-bold cursor-pointer">
              Go to Home
            </button>
          </div>
        ) : (
          <>
            <button type="button" onClick={() => navigate("/business-registration")} className="flex items-center gap-1.5 self-start cursor-pointer">
              <img src={img("mp7qb8ws")} alt="" className="w-4 h-4" />
              <span className="text-[#1E2B7B] text-[13px]">Back to Business Registration</span>
            </button>

            <form noValidate onSubmit={handleSubmit} className="flex flex-col bg-white p-4 sm:p-[33px] gap-6 rounded-2xl border border-slate-300 shadow-sm">
              <h1 className="text-[#1E2B7B] text-2xl font-bold m-0">Add Your Products</h1>
              <div className="flex items-start bg-[#F5F7FA] py-[13px] px-[17px] gap-2.5 rounded-lg border border-[#B453094D]">
                <img src={img("41aokpzy")} alt="" className="w-5 h-[22px]" />
                <p className="flex-1 text-[#1B1B20] text-[13px]">
                  <b>Adding 3 Product Names is recommended</b> to launch your catalogue. Photos, MOQ, and
                  stock details help increase verified buyer enquiries.
                </p>
              </div>

              <div className="flex flex-col gap-5">
                {products.map((p, index) => (
                  <ProductCard
                    key={p.id}
                    number={index + 1}
                    product={p}
                    errors={errors[p.id] || {}}
                    onChange={(field, value) => updateProduct(p.id, field, value)}
                    onRemove={products.length > 1 ? () => removeProduct(p.id) : null}
                  />
                ))}
              </div>

              <button type="button" onClick={addProduct} className="flex items-center self-start py-[11px] px-[17px] gap-2 rounded-lg border border-[#1E2B7B] cursor-pointer">
                <img src={img("rsu98h5a")} alt="" className="w-4 h-4" />
                <span className="text-[#1E2B7B] text-[15px] font-bold">Add Another Product</span>
              </button>

              <label className="flex items-start gap-3 text-[13px] text-[#454651]">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="w-4 h-4 mt-0.5 accent-[#006B5E]" />
                <span>
                  I/we confirm that the listed products will not infringe any third-party rights and
                  comply with TradeBridge <span className="text-[#1E2B7B] underline">Terms of Use</span>.
                </span>
              </label>

              {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}

              <div className="flex gap-4">
                <button type="button" onClick={() => navigate("/business-registration")} className="py-[13px] px-[21px] rounded-lg border border-slate-300 text-[#1E2B7B] text-[15px] font-bold cursor-pointer">
                  Back
                </button>
                <button type="submit" className="flex-1 py-3.5 rounded-lg bg-[#006B5E] text-white text-[15px] font-bold cursor-pointer">
                  Complete Registration →
                </button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}