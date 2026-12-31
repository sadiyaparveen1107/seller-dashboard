import { useEffect, useRef, useState } from "react";

const CAMERA_ICON =
  "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/tRZyPx9aMt/391dv842_expires_30_days.png";
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 10;

export default function PhotoUpload({ photo, onChange }) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  // Make a temporary URL for the preview and free it afterwards
  useEffect(() => {
    if (!photo) return setPreview("");
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("Use a JPG, PNG or WEBP image.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image must be under ${MAX_MB} MB.`);
    setError("");
    onChange(file);
  };

  // Phones get a Camera / Gallery choice; computers open the file picker
  const choose = () => {
    if (window.matchMedia("(pointer: coarse)").matches) setShowMenu(!showMenu);
    else galleryRef.current.click();
  };

  const open = (ref) => {
    setShowMenu(false);
    ref.current.click();
  };

  const small = "text-xs font-bold text-[#1E2B7B] cursor-pointer py-1";

  return (
    <div className="flex flex-col items-center gap-1 w-full sm:w-[150px] shrink-0">
      <button
        type="button"
        onClick={choose}
        className="flex flex-col items-center justify-center gap-1.5 w-full h-[128px] overflow-hidden bg-[#F5F7FA] rounded-lg border border-[#767682] cursor-pointer"
      >
        {preview ? (
          <img src={preview} alt="Product preview" className="w-full h-full object-cover" />
        ) : (
          <>
            <img src={CAMERA_ICON} alt="" className="w-6 h-6" />
            <span className="text-[#454651] text-xs">Add Photo</span>
          </>
        )}
      </button>

      {showMenu && (
        <div className="flex gap-4">
          <button type="button" className={small} onClick={() => open(cameraRef)}>Take photo</button>
          <button type="button" className={small} onClick={() => open(galleryRef)}>Gallery</button>
        </div>
      )}
      {photo && (
        <div className="flex gap-4">
          <button type="button" className={small} onClick={choose}>Change</button>
          <button type="button" className={`${small} !text-red-600`} onClick={() => onChange(null)}>Remove</button>
        </div>
      )}
      {error && <p role="alert" className="text-xs text-red-600 text-center">{error}</p>}

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
      <input ref={galleryRef} type="file" accept={TYPES.join(",")} onChange={handleFile} className="hidden" />
    </div>
  );
}
