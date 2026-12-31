import { useState } from "react";

const img = (id) => `https://storage.googleapis.com/tagjs-prod.appspot.com/v1/tRZyPx9aMt/${id}_expires_30_days.png`;
const links = [["About Us", "mr-6"], ["Contact", "mr-[25px]"], ["Help", "mr-[25px]"], ["Privacy Policy", "mr-6"], ["Terms", ""]];

export default function Footer() {
  const [message, setMessage] = useState("");

  return (
    <div id="help">
      <div className="flex justify-between items-center self-stretch bg-white py-10 px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <img src={img("d1g0cr2j")} alt="" className="w-8 h-8 rounded-lg object-fill" />
          <div className="flex shrink-0 items-center gap-[9px]">
            <span className="text-[#1E2B7B] text-base font-bold">TradeBridge</span>
            <span className="text-[#454651] text-[13px]">B2B Wholesale Marketplace</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center">
          {links.map(([label, space]) => (
            <button key={label} type="button" onClick={() => setMessage(`${label} page is coming soon.`)} className={`text-[#454651] text-[13px] cursor-pointer ${space}`}>
              {label}
            </button>
          ))}
        </div>
        <span className="text-[#454651] text-[13px]">© 2026 TradeBridge Seller Portal</span>
      </div>
      {message && <p role="status" className="text-center text-[#454651] text-[13px] pb-4">{message}</p>}
    </div>
  );
}
