import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import ToolCard from "../components/ToolCard";
import { tools } from "../data/tools";
import { useWishlist } from "../context/WishlistContext";

export default function Wishlist() {
  const { wishlistIds } = useWishlist();
  const savedTools = wishlistIds
    .map((id) => tools.find((tool) => tool.id === id))
    .filter(Boolean);

  return (
    <main className="min-h-[70vh] bg-[#f7f9f6]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <header className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eaf2e8] text-[#397449]">
            <Heart aria-hidden="true" size={22} />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-[#53815b]">
            Keep your options close
          </p>
          <h1 className="font-display mt-2 text-3xl tracking-[-0.035em] text-[#1c3325] sm:text-4xl lg:text-5xl">
            Your Wishlist
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#6a786e] sm:text-base">
            Equipment you save will be ready to revisit here.
          </p>
        </header>

        {savedTools.length ? (
          <section aria-label="Saved equipment" className="mt-9">
            <p className="mb-4 text-sm text-[#65746a]" aria-live="polite">
              <strong className="font-semibold text-[#2e4635]">{savedTools.length}</strong>{" "}
              {savedTools.length === 1 ? "saved listing" : "saved listings"}
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {savedTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
            </div>
          </section>
        ) : (
          <section className="mx-auto mt-9 max-w-2xl rounded-2xl border border-dashed border-[#d5e1d6] bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f5ef] text-[#63806a]">
              <Heart aria-hidden="true" size={21} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#294331]">Your wishlist is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718076]">
              Save equipment you are interested in, and it will appear here.
            </p>
            <Link
              to="/browse"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1d6a3d] px-4 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-[#165832]"
            >
              Browse equipment
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
