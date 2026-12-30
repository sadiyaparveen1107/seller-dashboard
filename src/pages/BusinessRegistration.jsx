
import React, { useState } from "react";
import Navbar from "../components/Navbar";

function BusinessRegistration({ onBackHome, onContinue, initialPhone = "" }) {
  

  const [type, setType] = useState("gst");
  const [number, setNumber] = useState("");
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({ 
    businessName: "",
    ownerName: "",
    pincode: "",
    city: "",
    state: "",
    email: "",
  });

  const updateField = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const changeType = (value) => {
    setType(value);
    setNumber("");
    setVerified(false);
    setMessage("");
  };

  const verifyNumber = () => {
    const value = number.trim().toUpperCase();

    const gstRegex =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

    const valid =
      type === "gst"
        ? gstRegex.test(value)
        : panRegex.test(value);

    setVerified(valid);

    setMessage(
      valid
        ? "Format verified successfully! (Demo verification)"
        : `Please enter a valid ${type === "gst" ? "15-character GSTIN" : "10-character PAN"}.`
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!verified) {
      alert("Please verify your GSTIN/PAN first.");
      return;
    }

    if (
      !form.businessName.trim() ||
      !form.ownerName.trim() ||
      !/^\d{6}$/.test(form.pincode) ||
      !form.city.trim() ||
      !form.state.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      alert("Please fill all the fields correctly.");
      return;
    }

    onContinue({
  ...form,
  phone,
  registrationType: type,
  registrationNumber: number.toUpperCase(),
});
 };

  const inputClass =
    "w-full h-10 border border-gray-300 rounded-lg px-3 text-sm outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 placeholder:text-gray-400";

  const labelClass =
    "block text-xs font-medium text-gray-700 mb-2";

  return (
    <div className="min-h-screen bg-[#f5f7fa] font-sans text-[#26345d]">

      {/* NAVBAR */}
      <Navbar />

      {/* REGISTRATION CONTENT */}
      <main className="max-w-[760px] mx-auto px-4 py-7">

        <button
          onClick={onBackHome}
          className="text-xs text-[#26345d] mb-5 hover:underline"
          type="button"
        >
          ← Back to Home
        </button>

        {/* MAIN CARD */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-7 sm:px-8">

          {/* HEADING */}
          <div className="border-b border-gray-100 pb-5 mb-5">
            <h1 className="text-xl font-semibold text-[#26345d]">
              Start Selling on Wholesaler
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Provide your business details to verify your seller account
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* GST / PAN SELECTION */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">

              {/* GST OPTION */}
              <label
                className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer transition ${
                  type === "gst"
                    ? "border-teal-700 bg-teal-50/30"
                    : "border-gray-200 hover:border-teal-500"
                }`}
              >
                <input
                  type="radio"
                  name="registrationType"
                  checked={type === "gst"}
                  onChange={() => changeType("gst")}
                  className="accent-teal-700"
                />

                <span className="text-xl">▤</span>

                <span className="flex-1">
                  <span className="block text-sm font-semibold text-gray-800">
                    I have GSTIN
                  </span>
                  <span className="block text-xs text-gray-500 mt-1">
                    Auto-verify & fill details
                  </span>
                </span>
              </label>

              {/* PAN OPTION */}
              <label
                className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer transition ${
                  type === "pan"
                    ? "border-teal-700 bg-teal-50/30"
                    : "border-gray-200 hover:border-teal-500"
                }`}
              >
                <input
                  type="radio"
                  name="registrationType"
                  checked={type === "pan"}
                  onChange={() => changeType("pan")}
                  className="accent-teal-700"
                />

                <span className="text-xl">▣</span>

                <span className="flex-1">
                  <span className="block text-sm font-semibold text-gray-800">
                    GST Exempt
                  </span>
                  <span className="block text-xs text-gray-500 mt-1">
                    Use PAN to register
                  </span>
                </span>
              </label>

            </div>

            {/* GSTIN / PAN INPUT */}
            <div className="mb-6">

              <label className={labelClass}>
                {type === "gst" ? "GSTIN NUMBER *" : "PAN NUMBER *"}
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={number}
                  onChange={(e) => {
                    setNumber(e.target.value.toUpperCase());
                    setVerified(false);
                    setMessage("");
                  }}
                  maxLength={type === "gst" ? 15 : 10}
                  placeholder={
                    type === "gst"
                      ? "ENTER GSTIN NUMBER"
                      : "ENTER PAN NUMBER"
                  }
                  className={`${inputClass} uppercase tracking-wide`}
                />

                <button
                  type="button"
                  onClick={verifyNumber}
                  className="bg-[#087966] hover:bg-[#066554] text-white text-sm font-medium px-5 rounded-lg whitespace-nowrap transition"
                >
                  {verified ? "Verified ✓" : "Verify →"}
                </button>
              </div>

              {message ? (
                <p
                  className={`text-xs mt-2 ${
                    verified ? "text-green-700" : "text-red-600"
                  }`}
                >
                  {message}
                </p>
              ) : (
                <p className="text-xs text-gray-500 mt-2">
                  ⓘ Select GSTIN or GST Exempt above and enter your registration number.
                </p>
              )}

            </div>

            {/* BUSINESS DETAILS DIVIDER */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-[11px] text-gray-600 font-medium">
                BUSINESS DETAILS
              </span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            {/* BUSINESS INPUT FIELDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">

              <div>
                <label className={labelClass}>
                  Business / Company Name *
                </label>
                <input
                  name="businessName"
                  value={form.businessName}
                  onChange={updateField}
                  placeholder="e.g. Apex Wholesale Traders"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Your Name *
                </label>
                <input
                  name="ownerName"
                  value={form.ownerName}
                  onChange={updateField}
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Pincode *</label>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  placeholder="6-digit pincode"
                  maxLength={6}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>City *</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={updateField}
                  placeholder="City"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>State *</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={updateField}
                  placeholder="State"
                  className={inputClass}
                />
              </div>

            </div>

            {/* CONTACT DETAILS */}
           <div className="mb-4">
              <label className={labelClass}>
             Mobile Number *
           </label>

          <input
         type="tel"
          inputMode="numeric"
         value={phone}
              onChange={(e) =>
        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
        }
           maxLength={10}
          placeholder="Enter 10-digit mobile number"
            className={inputClass}
       />
          </div>

            <div className="bg-[#f5f6f9] border border-gray-200 rounded-lg p-4">

              <label className={labelClass}>
                Business Email *
              </label>

              <div className="flex items-center gap-3 bg-white border border-gray-300 rounded-lg px-3 focus-within:border-teal-700">
                <span className="text-gray-500">✉</span>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="sales@company.com"
                  className="w-full h-10 outline-none text-sm bg-transparent"
                />
              </div>

            </div>

            {/* BOTTOM BUTTONS */}
            <div className="flex gap-3 mt-6">

              <button
                type="button"
                onClick={onBackHome}
              className="border border-gray-300 rounded-lg px-5 py-3 text-sm text-[#26345d] hover:bg-gray-50">
                Back
                </button>

              <button
                type="submit"
                className="flex-1 bg-[#087966] hover:bg-[#066554] text-white rounded-lg py-3 text-sm font-medium transition"
              >
                Continue to Add Products →
              </button>

            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

export default BusinessRegistration;
