import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const img = (id) => `https://storage.googleapis.com/tagjs-prod.appspot.com/v1/tRZyPx9aMt/${id}_expires_30_days.png`;
const shadow = { boxShadow: "0px 1px 2px #0000000D" };
const isValidMobile = (number) => /^[6-9]\d{9}$/.test(number);
const card = "bg-white rounded-xl border border-solid border-slate-300";

const features = [
  ["trending_up", "Grow Your Business", "Reach more potential buyers.", "pb-[42px]"],
  ["inventory_2", "Easy Product\nManagement", "Manage your wholesale\ncatalogue.", ""],
  ["forum", "Connect With Buyers", "Receive and\nmanage enquiries.", "pb-6"],
];
const leftOrders = [
  ["h4g4rgqy", "Sample Order · North India", "1,000 Tonnes of Steel", "Wholesale products reaching\ninfrastructure buyers from Mandi, Punjab\nto regional highway projects."],
  ["i2t94c8m", "Sample Order · West India", "4,500 Commercial LED & Solar\nUnits", "Businesses expanding into new\nmarkets across Rajasthan, Gujarat,\nand Maharashtra."],
];
const rightOrders = [
  ["mllgrw1s", "Sample Order · Healthcare", "12,000 Diagnostic Instruments", "Direct orders connecting Ambala\nmanufacturers with hospitals and\ndistributors in Mumbai."],
  ["zmr6izmf", "Sample Order · Manufacturing", "350+ CNC & Packaging Units", "Verified B2B bulk enquiries fulfilled\nacross Bengaluru, Chennai, and Pune\nindustrial corridors."],
];
const startingBrands = [
  ["ApexSteels", "text-[#1E2B7B]"], ["MedCore Labs", "text-[#006B5E]"], ["KisanEquip", "text-[#1B1B20]"],
  ["VoltGrid India", "text-[#1E2B7B]"], ["PackPro Co.", "text-[#454651]"],
];
const categories = [
  ["9ljdoop0", "Electronics and Electricals", "LED panels, switchgear, cables, and industrial power units."],
  ["v76wpsgf", "Industrial Machinery", "CNC machines, hydraulic presses, motors, and workshop\ntools."],
  ["8gelbdxx", "Construction Materials", "Steel TMT bars, cement, pipes, tiles, and structural\nhardware."],
  ["5y9mp0nu", "Medical Equipment", "Diagnostic monitors, lab instruments, and hospital supplies."],
  ["2llbeb13", "Packaging Materials", "Corrugated cartons, stretch film, kraft rolls, and bulk tapes."],
  ["yip06lmr", "Furniture and Home Supplies", "Commercial desks, ergonomic seating, storage, and\nfixtures."],
];
const benefits = [
  ["qa4l81ja", "Expand Your Business", "Reach wholesale buyers beyond\nyour local city and enter new\nregional markets."],
  ["zkpyc2wr", "Connect With More\nBuyers", "Get discovered by verified\nretailers, procurement teams, and\nbulk purchasers."],
  ["1p401wby", "Easy Product\nManagement", "Organize SKUs, minimum order\nquantities, stock levels, and pricing\nin minutes."],
  ["p5xcq9py", "Manage Enquiries\nEfficiently", "Track buyer leads, respond faster,\nand convert enquiries into repeat\nwholesale orders."],
];

function OrderColumn({ orders }) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      {orders.map(([image, region, title, text]) => (
        <div key={title} className={`flex items-start self-stretch p-[21px] gap-4 ${card}`} style={shadow}>
          <img src={img(image)} alt="" className="w-20 h-20 rounded-lg object-fill" />
          <div className="flex flex-1 flex-col gap-[3px] whitespace-pre-line">
            <span className="text-[#1E2B7B] text-xs">{region}</span>
            <span className="text-[#1B1B20] text-base font-bold">{title}</span>
            <span className="text-[#454651] text-[13px]">{text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Heading({ title, text }) {
  return (
    <div className="flex flex-col items-center text-center px-10 gap-2">
      <span className="text-[#1B1B20] text-[32px] font-bold">{title}</span>
      <span className="text-[#454651] text-[15px]">{text}</span>
    </div>
  );
}

export default function HomePage() {
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [brands, setBrands] = useState(startingBrands);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const focusInput = () => {
    inputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    inputRef.current.focus({ preventScroll: true });
  };

  const handleChange = (event) => {
    let digits = event.target.value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2); // pasted +91 number
    setMobile(digits.slice(0, 10));
    setError("");
  };

  // Used by BOTH Start Selling buttons
  const handleStartSelling = (event) => {
    event.preventDefault();
    if (!isValidMobile(mobile)) {
      setError(mobile ? "Enter a valid 10-digit number starting with 6, 7, 8 or 9." : "Please enter your mobile number.");
      focusInput();
      return;
    }
    navigate("/business-registration", { state: { mobile } });
  };

  const showPreviousBrand = () => setBrands((list) => [list[list.length - 1], ...list.slice(0, -1)]);
  const showNextBrand = () => setBrands((list) => [...list.slice(1), list[0]]);

  return (
    <div id="home" className="flex flex-col bg-white overflow-hidden">
      <Navbar onSignIn={focusInput} />

      <div className="flex items-center self-stretch bg-white py-14 px-6 gap-12">
        <img src={img("9zkl80sp")} alt="Wholesale business" className="flex-1 h-[430px] object-fill" />
        <div className="flex flex-1 flex-col gap-6">
          <div className="flex flex-col gap-[11px] whitespace-pre-line">
            <span className="text-[#1B1B20] text-[44px] font-bold">{"Grow Your Wholesale\nBusiness With Us"}</span>
            <span className="text-[#454651] text-lg">{"Connect with buyers, showcase your products and expand your\nbusiness through one powerful marketplace."}</span>
          </div>
          <form onSubmit={handleStartSelling} noValidate>
            <label htmlFor="mobile" className="block mb-[9px] text-[#1B1B20] text-[15px] font-bold">Free Seller Registration / Sign In</label>
            <div className={`flex items-center p-[1px] mb-2.5 ${card} ${error ? "!border-red-600" : ""}`} style={shadow}>
              <div className="flex shrink-0 items-center bg-[#F5F7FA] py-[13px] px-4 gap-3.5">
                <span className="text-[#1B1B20] text-[15px]">IN +91</span>
                <img src={img("yrluqlmw")} alt="" className="w-[22px] h-[22px] object-fill" />
              </div>
              <input id="mobile" ref={inputRef} type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} onChange={handleChange}
                placeholder="Enter 10 digit mobile number" aria-invalid={!!error} aria-describedby="mobile-help"
                className="flex-1 min-w-0 py-[15px] px-4 text-[#454651] text-[15px] outline-none focus:bg-slate-50" />
              <button type="submit" className="shrink-0 bg-[#006B5E] py-3.5 px-7 text-white text-[15px] font-bold cursor-pointer">Start Selling →</button>
            </div>
            <p id="mobile-help" role="alert" className={`text-[13px] ${error ? "text-red-600" : "text-[#454651]"}`}>
              {error || "Register in minutes with your mobile number and business details."}
            </p>
          </form>
          <div className="flex items-center pt-[17px] gap-6">
            {features.map(([icon, title, text, padding]) => (
              <div key={title} className={`flex flex-col items-center text-center w-[181px] gap-[7px] whitespace-pre-line ${padding}`}>
                <span className="material-symbols-outlined text-blue-700" style={{ fontSize: 32 }}>{icon}</span>
                <span className="text-[#1B1B20] text-base font-bold">{title}</span>
                <span className="text-[#454651] text-[13px]">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div id="how-it-works" className="flex flex-col items-center bg-[#F5F7FA] py-16 gap-12">
        <div className="flex flex-col items-center text-center w-[672px] gap-2">
          <span className="text-[#006B5E] text-xs">ILLUSTRATIVE PLATFORM ACTIVITY</span>
          <span className="text-[#1B1B20] text-[32px] font-bold">Business Happening on Our Platform</span>
          <span className="text-[#454651] text-[15px] w-[636px] whitespace-pre-line">{"Sample wholesale trade flows showing how manufacturers, distributors, and retailers connect\nacross India."}</span>
        </div>
        <div className="flex items-center self-stretch mx-6 gap-[35px]">
          <OrderColumn orders={leftOrders} />
          <div className={`flex flex-1 flex-col items-center py-[17px] !rounded-2xl ${card}`} style={shadow}>
            <img src={img("abq5b679")} alt="Trade network across India" className="w-[350px] h-[350px] rounded-lg object-fill" />
            <span className="pt-[13px] mx-[17px] text-[#454651] text-[13px]">Sample network connecting 28+ states & industrial hubs</span>
          </div>
          <OrderColumn orders={rightOrders} />
        </div>
      </div>

      <div className="flex flex-col bg-white py-14 px-6 gap-10">
        <div className="flex flex-col items-center gap-2">
          <span className="text-[#1B1B20] text-2xl font-bold">Trusted Businesses and Brands</span>
          <span className="text-[#454651] text-[15px]">Sample enterprise and wholesale partners showcasing catalogues on our marketplace</span>
        </div>
        <div className="flex items-center gap-4">
          <button type="button" onClick={showPreviousBrand} aria-label="Previous brand" className="cursor-pointer">
            <img src={img("yd5dvjhq")} alt="" className="w-10 h-10 rounded-full object-fill" />
          </button>
          <div className="flex flex-1 items-center gap-4">
            {brands.map(([name, colour]) => (
              <div key={name} className={`flex-1 text-center py-[26px] ${card}`} style={shadow}>
                <span className={`text-xl font-bold ${colour}`}>{name}</span>
              </div>
            ))}
          </div>
          <button type="button" onClick={showNextBrand} aria-label="Next brand" className="cursor-pointer">
            <img src={img("4mwfi5jh")} alt="" className="w-10 h-10 rounded-full object-fill" />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center bg-[#F5F7FA] py-16 gap-12">
        <Heading title="What Can You Sell?" text="List wholesale products across high-demand industrial and commercial categories." />
        <div className="grid grid-cols-3 self-stretch mx-6 gap-6">
          {categories.map(([image, title, text]) => (
            <div key={title} className={`flex flex-col items-center p-[1px] ${card}`} style={shadow}>
              <img src={img(image)} alt={title} className="w-[392px] h-48 rounded-xl object-fill" />
              <div className="flex flex-col self-stretch p-5 gap-1 whitespace-pre-line">
                <span className="text-[#1B1B20] text-xl font-bold">{title}</span>
                <span className="text-[#454651] text-[13px]">{text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div id="benefits" className="flex flex-col items-center bg-white py-16 gap-12">
        <Heading title="Why Sell With Us?" text="Built for Indian wholesalers, manufacturers, and B2B suppliers to scale with confidence." />
        <div className="grid grid-cols-4 self-stretch mx-6 gap-6">
          {benefits.map(([image, title, text]) => (
            <div key={title} className="flex flex-col items-start bg-[#F5F7FA] p-[25px] gap-3 rounded-xl border border-solid border-slate-300 whitespace-pre-line">
              <img src={img(image)} alt="" className="w-11 h-11 rounded-lg object-fill" />
              <span className="text-[#1B1B20] text-xl font-bold">{title}</span>
              <span className="text-[#454651] text-[15px]">{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center text-center bg-[#1E2B7B] py-14 px-48 gap-6">
        <span className="text-white text-[32px] font-bold">Ready to Grow Your Wholesale Business?</span>
        <span className="text-[#DFE0FF] text-lg">Complete your business profile and list your first wholesale products in just a few minutes.</span>
        <button type="button" onClick={handleStartSelling} className="bg-[#006B5E] py-4 px-8 rounded-lg text-white text-[15px] font-bold cursor-pointer" style={shadow}>
          Start Selling Today →
        </button>
      </div>

      <Footer />
    </div>
  );
}