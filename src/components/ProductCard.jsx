import PhotoUpload from "./PhotoUpload";

const CATEGORIES = [
  "Industrial Supplies", "Electrical & Lighting", "Packaging", "Plastics & Containers",
  "Textiles & Apparel", "Food & Beverages", "Other",
];

const box =
  "w-full min-w-0 bg-white text-[#1B1B20] text-[15px] py-2 px-[15px] rounded-lg border outline-none focus:border-[#1E2B7B]";

function Field({ label, error, children }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[#1B1B20] text-xs">{label}</span>
      {children}
      {error && <span role="alert" className="text-xs text-red-600">{error}</span>}
    </label>
  );
}

export default function ProductCard({ number, product, errors, onChange, onRemove }) {
  // Common props for every input, so we don't repeat them
  const bind = (name) => ({
    value: product[name],
    onChange: (e) => onChange(name, e.target.value),
    "aria-invalid": Boolean(errors[name]),
    className: `${box} ${errors[name] ? "border-red-500" : "border-slate-300"}`,
  });
  const [namePh, pricePh, moqPh, stockPh] = product.hints;

  return (
    <div className="flex flex-col bg-white p-4 sm:p-[21px] gap-4 rounded-xl border border-slate-300">
      <div className="flex items-center gap-2.5">
        <span className="bg-[#DFE0FF] text-[#000E5F] text-xs py-[3px] px-[9px] rounded-full">{number}</span>
        <span className="text-[#1E2B7B] text-base font-bold">Product {number} *</span>
        {onRemove && (
          <button type="button" onClick={onRemove} className="ml-auto text-xs font-bold text-red-600 cursor-pointer">
            Remove product
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start gap-5">
        <PhotoUpload photo={product.photo} onChange={(file) => onChange("photo", file)} />

        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <Field label="Product Name *" error={errors.name}>
              <input type="text" placeholder={namePh} {...bind("name")} />
            </Field>
          </div>
          <Field label="Product Category *" error={errors.category}>
            <select {...bind("category")}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Price (Optional, ₹)" error={errors.price}>
            <input type="text" inputMode="decimal" placeholder={pricePh} {...bind("price")} />
          </Field>
          <Field label="Minimum Order Quantity (MOQ) *" error={errors.moq}>
            <input type="text" inputMode="numeric" placeholder={moqPh} {...bind("moq")} />
          </Field>
          <Field label="Available Stock *" error={errors.stock}>
            <input type="text" inputMode="numeric" placeholder={stockPh} {...bind("stock")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Product Description">
              <textarea rows={2} placeholder="Material grade, dimensions, or bulk packaging details" {...bind("description")} />
            </Field>
          </div>
        </div>
      </div>
    </div>
  );
}