import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const img = (id) => `https://storage.googleapis.com/tagjs-prod.appspot.com/v1/tRZyPx9aMt/${id}_expires_30_days.png`;
const shadow = { boxShadow: "0px 1px 2px #0000000D" };
const inputStyle = "w-full text-gray-500 bg-white text-[15px] py-3 px-[17px] rounded-lg border border-solid";

const options = [
  { type: "GSTIN", icon: "j95w2vo2", title: "I have GSTIN", text: "Auto-verify & fill details", length: 15,
    pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/ },
  { type: "PAN", icon: "3hz5as0r", title: "GST Exempt", text: "Use PAN to register", length: 10,
    pattern: /^[A-Z]{5}\d{4}[A-Z]$/ },
];

// Each rule returns true when the value is valid
const rules = {
  businessName: [(v) => v.trim().length >= 2, "Enter your business name."],
  yourName: [(v) => /^[\p{L}\p{M} .'-]{2,}$/u.test(v.trim()), "Enter your name using letters only."],
  pincode: [(v) => /^[1-9]\d{5}$/.test(v), "Enter a valid 6-digit pincode."],
  city: [(v) => v.trim().length >= 2, "Enter your city."],
  state: [(v) => v.trim().length >= 2, "Enter your state."],
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), "Enter a valid email address."],
};

const emptyForm = { businessName: "", yourName: "", pincode: "", city: "", state: "", email: "" };

function Field({ label, name, value, error, onChange, className, ...inputProps }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={name} className="text-[#1B1B20] text-[13px]">{label}</label>
      <input id={name} name={name} value={value} onChange={onChange} aria-invalid={!!error}
        className={`${inputStyle} ${error ? "border-red-600" : "border-slate-300"}`} {...inputProps} />
      {error && <span className="text-red-600 text-xs">{error}</span>}
    </div>
  );
}

function Divider({ title }) {
  return (
    <div className="flex items-center self-stretch">
      <div className="bg-[#CBD5E1B0] flex-1 h-[1px] mr-3" />
      <span className="text-[#454651] text-xs mr-[13px]">{title}</span>
      <div className="bg-[#CBD5E1B0] flex-1 h-[1px]" />
    </div>
  );
}

export default function BusinessRegistration({ onBackToHome, onContinue }) {
  const navigate = useNavigate();
  const mobile = useLocation().state?.mobile || ""; // sent by HomePage

  const [idType, setIdType] = useState("GSTIN");
  const [idNumber, setIdNumber] = useState("");
  const [verified, setVerified] = useState(false);
  const [idError, setIdError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const selected = options.find((option) => option.type === idType);
  const goHome = () => (onBackToHome ? onBackToHome() : navigate("/"));

  const resetId = () => {
    setIdNumber("");
    setVerified(false);
    setIdError("");
  };

  const chooseType = (type) => {
    if (type === idType) return;
    setIdType(type);
    resetId();
  };

  const handleIdChange = (event) => {
    setIdNumber(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, selected.length));
    setVerified(false);
    setIdError("");
  };

  // Simulated: checks the format only, no government API is called
  const verifyId = () => {
    const valid = selected.pattern.test(idNumber);
    setVerified(valid);
    setIdError(valid ? "" : `Enter a valid ${selected.length}-character ${idType}.`);
    return valid;
  };

  const handleChange = (event) => {
    const { name } = event.target;
    let { value } = event.target;
    if (name === "pincode") value = value.replace(/\D/g, "").slice(0, 6);
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = {};
    Object.entries(rules).forEach(([name, [isValid, message]]) => {
      if (!isValid(form[name])) found[name] = message;
    });
    setErrors(found);

    if (!verified) {
      setIdError(selected.pattern.test(idNumber) ? "Click Verify before continuing." : `Enter a valid ${idType} and click Verify.`);
    }
    if (!verified || Object.keys(found).length > 0) return;

    const data = { ...form, idType, idNumber, mobile };
    if (onContinue) onContinue(data);
    else navigate("/product-demo", { state: data });
  };

  const fieldProps = (name) => ({ name, value: form[name], error: errors[name], onChange: handleChange });

  const stepBadge = (
    <div className="flex shrink-0 items-center gap-1.5">
      <img src={img("iwqhm0jm")} alt="" className="w-4 h-4 object-fill" />
      <span className="text-[#DFE0FF] text-[13px]">Step 1 of 2</span>
    </div>
  );

  return (
    <div className="flex flex-col bg-white">
      <Navbar rightContent={stepBadge} onLinkClick={goHome} />

      <div className="flex flex-col items-center self-stretch py-[42px] px-4">
        <div className="flex flex-col w-full max-w-[672px] gap-5">
          <button type="button" onClick={goHome} className="flex items-center self-start py-[3px] gap-1.5 cursor-pointer">
            <img src={img("4rrzrgwk")} alt="" className="w-4 h-4 object-fill" />
            <span className="text-[#1E2B7B] text-[13px]">Back to Home</span>
          </button>

          <form onSubmit={handleSubmit} noValidate style={shadow}
            className="flex flex-col self-stretch bg-white p-[33px] gap-6 rounded-2xl border border-solid border-slate-300">
            <div className="flex flex-col pb-[21px] gap-1">
              <span className="text-[#1E2B7B] text-2xl font-bold">Start Selling on Wholesaler</span>
              <span className="text-[#454651] text-[15px]">Provide your business details to verify your seller account</span>
            </div>

            <div className="flex items-center self-stretch gap-4">
              {options.map((option) => (
                <label key={option.type}
                  className={`flex flex-1 justify-between items-center bg-white p-[17px] rounded-lg border border-solid cursor-pointer ${idType === option.type ? "border-[#1E2B7B]" : "border-slate-300"}`}>
                  <div className="flex items-center gap-3">
                    <img src={img(option.icon)} alt="" className="w-5 h-5 object-fill" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[#1B1B20] text-[15px] font-bold">{option.title}</span>
                      <span className="text-[#454651] text-[13px]">{option.text}</span>
                    </div>
                  </div>
                  <input type="radio" name="idType" checked={idType === option.type}
                    onChange={() => chooseType(option.type)} className="w-4 h-4 accent-[#1E2B7B]" />
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="idNumber" className="text-[#1B1B20] text-[13px]">{idType} NUMBER *</label>
              <div className="flex items-center gap-3">
                <input id="idNumber" value={idNumber} onChange={handleIdChange} placeholder={`ENTER ${idType} NUMBER`}
                  onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); verifyId(); } }}
                  className={`flex-1 min-w-0 self-stretch text-gray-500 bg-white text-sm py-3 px-[17px] rounded-lg border border-solid ${idError ? "border-red-600" : "border-slate-300"}`} />
                <button type="button" onClick={verifyId} className="shrink-0 bg-[#006B5E] py-[11px] px-5 rounded-lg text-white text-[15px] font-bold cursor-pointer">
                  Verify →
                </button>
              </div>
              <div role="status" className="flex items-center gap-1.5">
                <img src={img("jxxcfshn")} alt="" className="w-4 h-4 object-fill" />
                <span className={`text-[13px] ${idError ? "text-red-600" : verified ? "text-green-700" : "text-[#454651]"}`}>
                  {idError || (verified
                    ? `${idType} format is valid (simulated check, not government verification).`
                    : "Select GSTIN or GST Exempt above and enter your registration number.")}
                </span>
              </div>
            </div>

            <Divider title="BUSINESS DETAILS" />
            <div className="flex items-start gap-4">
              <Field label="Business / Company Name *" placeholder="e.g. Apex Wholesale Traders" className="flex-1" {...fieldProps("businessName")} />
              <Field label="Your Name *" placeholder="Enter full name" className="flex-1" {...fieldProps("yourName")} />
            </div>
            <div className="flex items-start gap-4">
              <Field label="Pincode *" placeholder="6-digit pincode" inputMode="numeric" className="flex-1 min-w-0" {...fieldProps("pincode")} />
              <Field label="City *" placeholder="City" className="flex-1 min-w-0" {...fieldProps("city")} />
              <Field label="State *" placeholder="State" className="flex-1 min-w-0" {...fieldProps("state")} />
            </div>

            <Divider title="CONTACT DETAILS" />
            <div className="flex flex-col bg-[#F5F7FA] p-[17px] rounded-lg border border-solid border-slate-300">
              <Field label="Business Email *" type="email" placeholder="sales@company.com" className="" {...fieldProps("email")} />
            </div>

            <div className="flex items-center py-2 gap-4">
              <button type="button" onClick={goHome} className="shrink-0 bg-white py-[13px] px-[21px] rounded-lg border border-solid border-slate-300 text-[#1E2B7B] text-[15px] font-bold cursor-pointer">
                Back
              </button>
              <button type="submit" className="flex-1 bg-[#006B5E] py-3.5 rounded-lg text-white text-[15px] font-bold cursor-pointer">
                Continue to Add Products →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

