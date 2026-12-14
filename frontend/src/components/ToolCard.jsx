import { useState } from "react";
import { Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ToolCard({ tool }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { isSaved, toggleWishlist } = useWishlist();
  const saved = isSaved(tool.id);
  const isSoilKit = tool.name.toLowerCase().includes("soil");
  const isDrone = tool.name.toLowerCase().includes("drone");

  return (
    <article className="overflow-hidden rounded-2xl border border-[#e4ebe4] bg-white shadow-[0_4px_16px_rgba(26,54,35,0.045)] transition-shadow hover:shadow-[0_12px_28px_rgba(26,54,35,0.1)]">
      <div className="relative h-48 overflow-hidden bg-[#eef2ed]">
        {imageFailed ? (
          <div role="img" aria-label={`Illustration of ${tool.name}`} className="relative flex h-full items-center justify-center overflow-hidden bg-[#eaf0e8]">
            <svg aria-hidden="true" viewBox="0 0 800 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
              <rect width="800" height="400" fill="#eaf0e8" />
              <circle cx="650" cy="84" r="42" fill="#d8e7d3" />
              <path d="M0 245c124-54 227-52 340 0s236 46 460-18v173H0Z" fill="#d3e1cf" />
              <path d="M0 295c150-48 300-37 450 5s233 26 350-14v114H0Z" fill="#a7c29f" />
              <path d="M0 348c166-42 320-21 452 11s254 10 348-15" fill="none" stroke="#8eae87" strokeWidth="4" opacity=".75" />
              {isSoilKit ? (
                <g transform="translate(274 125)">
                  <rect x="0" y="54" width="252" height="124" rx="16" fill="#496a50" />
                  <rect x="15" y="69" width="222" height="93" rx="10" fill="#f7f8f3" />
                  <rect x="31" y="91" width="87" height="54" rx="6" fill="#dce8d8" />
                  <path d="M44 130h60M44 116h47M44 102h35" stroke="#70946d" strokeWidth="6" strokeLinecap="round" />
                  <g fill="#b7c9ad" stroke="#6d8b69" strokeWidth="4">
                    <rect x="139" y="91" width="24" height="45" rx="6" />
                    <rect x="174" y="83" width="24" height="53" rx="6" />
                    <rect x="209" y="96" width="16" height="40" rx="5" />
                  </g>
                  <path d="M86 49V35a38 38 0 0 1 76 0v14" fill="none" stroke="#496a50" strokeWidth="12" strokeLinecap="round" />
                </g>
              ) : isDrone ? (
                <g transform="translate(400 205)" fill="none" stroke="#496a50" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M-82 0h164M-54-8l-67-51m-20 0h40m-27-12 27 24M54-8l67-51m20 0h-40m27-12-27 24M-54 8l-67 51m-20 0h40m-27 12 27-24M54 8l67 51m20 0h-40m27 12-27-24" strokeWidth="10" />
                  <rect x="-44" y="-24" width="88" height="48" rx="19" fill="#72946b" strokeWidth="7" />
                  <path d="M-20 30v32m40-32v32M-24 67h48" strokeWidth="7" />
                  <path d="M0 80v31m-10 0h20m-14 11h8m7-11h5m-1 11h-3" stroke="#668b5c" strokeWidth="5" />
                  <circle cx="0" cy="-1" r="8" fill="#eaf0e8" strokeWidth="5" />
                </g>
              ) : (
                <g transform="translate(240 151)" stroke="#496a50" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="93" cy="152" r="50" fill="#edf2e9" />
                  <circle cx="287" cy="159" r="31" fill="#edf2e9" />
                  <path d="M71 95h176l47 43H84Z" fill="#6f9068" />
                  <path d="M153 95V45h75l35 50" fill="#f4f6ef" />
                  <path d="M164 55h55l23 32h-78Z" fill="#bbd0b6" strokeWidth="6" />
                  <path d="M66 115H21v27h35m261-13h56" fill="none" />
                  <path d="M341 127v42m-12-3 12 13 12-13" fill="none" strokeWidth="7" />
                </g>
              )}
            </svg>
            <span className="absolute bottom-3 left-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold text-[#45644a] shadow-sm">{tool.name}</span>
          </div>
        ) : (
          <img
            src={tool.image}
            alt={tool.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/95 px-3 py-1 text-xs font-semibold text-[#34533c] shadow-sm">
          {tool.category}
        </span>
        <button
          type="button"
          onClick={() => toggleWishlist(tool.id)}
          aria-label={saved ? `Remove ${tool.name} from wishlist` : `Save ${tool.name} to wishlist`}
          aria-pressed={saved}
          title={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/95 text-[#1d6a3d] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6a3d]"
        >
          <Heart aria-hidden="true" size={18} className={saved ? "fill-current" : ""} />
        </button>
      </div>

      <div className="p-5">
        <h2 className="line-clamp-1 text-lg font-semibold tracking-[-0.02em] text-[#203729]" title={tool.name}>{tool.name}</h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#6d7b71]">{tool.description}</p>

        <div className="mt-4 flex items-center gap-1.5 text-sm text-[#68776d]">
          <MapPin aria-hidden="true" size={16} className="shrink-0 text-[#63806a]" />
          <span>{tool.location || "Location not specified"}</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#edf1ed] pt-4">
          <p className="text-xs text-[#718076]">
            <span className="block text-[11px] font-medium uppercase tracking-wide">Rental price</span>
            <span className="mt-1 inline-flex items-baseline gap-1">
              <strong className="text-xl font-bold tracking-tight text-[#1d6a3d]">{priceFormatter.format(tool.price)}</strong>
              <span>/{tool.displayValues?.pricingUnit || tool.pricingUnit}</span>
            </span>
          </p>
          <Link to={`/equipment/${tool.id}`} className="rounded-lg border border-[#dce6dc] px-3.5 py-2 text-sm font-semibold text-[#53705a] opacity-75" aria-label={`View details for ${tool.name}`}>
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
