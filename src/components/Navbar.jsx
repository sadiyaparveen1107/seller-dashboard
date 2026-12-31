import { useNavigate } from "react-router-dom";

const img = (id) =>
  `https://storage.googleapis.com/tagjs-prod.appspot.com/v1/tRZyPx9aMt/${id}_expires_30_days.png`;

const links = [
  ["Home", "home"],
  ["How It Works", "how-it-works"],
  ["Benefits", "benefits"],
  ["Help", "help"],
];

const scrollTo = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// Pass `step` to show "Step 2 of 2" in place of the Sign In button.
export default function Navbar({ onSignIn, step }) {
  const navigate = useNavigate();

  const handleLink = (id) => {
    if (document.getElementById(id)) return scrollTo(id);
    navigate("/");
    setTimeout(() => scrollTo(id), 100); // wait for HomePage to appear
  };

  return (
    <nav className="flex flex-wrap justify-between items-center gap-x-6 gap-y-3 self-stretch bg-[#1E2B7B] py-4 px-4 md:px-8">
      <div className="flex shrink-0 items-center gap-3">
        <img src={img("s3bkxfal")} alt="" className="w-9 h-9 rounded-lg" />
        <span className="text-white text-xl font-bold">Wholesaler</span>
        <span className="text-[#DFE0FF] text-xs">Seller Portal</span>
      </div>

      <div className="flex flex-wrap items-center gap-5 md:gap-10">
        {links.map(([label, id]) => (
          <button
            key={id}
            type="button"
            onClick={() => handleLink(id)}
            className="text-white text-[15px] font-bold whitespace-nowrap cursor-pointer"
          >
            {label}
          </button>
        ))}
      </div>

      {step ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <img src={img("d4v0aptm")} alt="" className="w-4 h-4" />
          <span className="text-[#DFE0FF] text-[13px]">{step}</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={onSignIn}
          className="flex shrink-0 items-center gap-2 py-2 px-5 rounded-lg border border-[#FFFFFF4D] cursor-pointer"
        >
          <img src={img("r0igcc0z")} alt="" className="w-4 h-4" />
          <span className="text-white text-[15px] font-bold">Sign In</span>
        </button>
      )}
    </nav>
  );
}