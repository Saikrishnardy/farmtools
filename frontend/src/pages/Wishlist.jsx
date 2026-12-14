import { useEffect, useState } from "react";
import { AlertCircle, Heart, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import ToolCard from "../components/ToolCard";
import { tools } from "../data/tools";
import { useWishlist } from "../context/WishlistContext";
import { useFirestoreTools } from "../hooks/useFirestoreTools";
import { getFirestoreDocumentId } from "../utils/firestoreToolMapping";
import { createBackendToolId, getBackendEquipmentId } from "../utils/backendToolMapping";
import { EquipmentApiError, getEquipmentById } from "../services/equipmentService";

export default function Wishlist() {
  const { wishlistIds } = useWishlist();
  const hasSavedFirestoreIds = wishlistIds.some((id) => Boolean(getFirestoreDocumentId(id)));
  const backendIds = [...new Set(wishlistIds.map(getBackendEquipmentId).filter((id) => id !== null))];
  const backendIdsKey = backendIds.join(",");
  const hasSavedBackendIds = backendIds.length > 0;
  const { firestoreTools, loading: firestoreLoading, error: firestoreError } = useFirestoreTools(hasSavedFirestoreIds);
  const [backendResult, setBackendResult] = useState({ loading: false, tools: [], missingCount: 0, error: "" });

  useEffect(() => {
    if (!backendIdsKey) {
      setBackendResult({ loading: false, tools: [], missingCount: 0, error: "" });
      return undefined;
    }

    let isCurrent = true;
    const idsToFetch = backendIdsKey.split(",").map(Number);
    setBackendResult((current) => ({ ...current, loading: true, error: "", missingCount: 0 }));

    Promise.all(idsToFetch.map(async (backendId) => {
      try {
        const equipment = await getEquipmentById(backendId);
        return { equipment, missing: false, error: "" };
      } catch (error) {
        if (error instanceof EquipmentApiError && error.status === 404) {
          return { equipment: null, missing: true, error: "" };
        }
        return {
          equipment: null,
          missing: false,
          error: error instanceof Error ? error.message : "A saved backend listing could not be loaded.",
        };
      }
    })).then((results) => {
      if (!isCurrent) return;
      const loadedTools = results
        .filter((result) => result.equipment)
        .map(({ equipment }) => ({
          ...equipment,
          id: createBackendToolId(equipment.id),
          backendId: equipment.id,
          source: "backend",
        }));
      const errors = results.map((result) => result.error).filter(Boolean);
      setBackendResult({
        loading: false,
        tools: loadedTools,
        missingCount: results.filter((result) => result.missing).length,
        error: errors.length ? errors[0] : "",
      });
    });

    return () => {
      isCurrent = false;
    };
  }, [backendIdsKey]);

  const availableTools = [...tools, ...firestoreTools, ...backendResult.tools];
  const savedTools = wishlistIds
    .map((id) => availableTools.find((tool) => tool.id === id))
    .filter(Boolean);
  const isLoadingSavedListings = (hasSavedFirestoreIds && firestoreLoading)
    || (hasSavedBackendIds && backendResult.loading);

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

        {firestoreError && (
          <div role="status" className="mx-auto mt-8 flex max-w-2xl items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <AlertCircle aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
            <span>
              {firestoreError.code === "permission-denied"
                ? "Firestore denied access to saved community listings. Saved local equipment remains available."
                : "Saved community listings could not be loaded. Please try again later."}
            </span>
          </div>
        )}
        {backendResult.error && (
          <div role="status" className="mx-auto mt-4 flex max-w-2xl items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <AlertCircle aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
            <span>Saved backend listings could not be loaded. {backendResult.error}</span>
          </div>
        )}
        {backendResult.missingCount > 0 && !backendResult.loading && (
          <p role="status" className="mx-auto mt-4 max-w-2xl rounded-xl border border-[#e4ebe4] bg-white px-4 py-3 text-sm text-[#65746a]">
            {backendResult.missingCount === 1
              ? "One saved backend listing is no longer available."
              : `${backendResult.missingCount} saved backend listings are no longer available.`}
          </p>
        )}
        {isLoadingSavedListings && savedTools.length === 0 ? (
          <div role="status" className="mx-auto mt-9 flex max-w-2xl items-center justify-center gap-2 rounded-2xl border border-[#e4ebe4] bg-white px-5 py-12 text-sm text-[#46614d]">
            <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
            Loading your saved listings...
          </div>
        ) : savedTools.length ? (
          <section aria-label="Saved equipment" className="mt-9">
            {isLoadingSavedListings && (
              <p role="status" className="mb-4 flex items-center gap-2 text-sm text-[#65746a]">
                <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />
                Checking saved listings...
              </p>
            )}
            <p className="mb-4 text-sm text-[#65746a]" aria-live="polite">
              <strong className="font-semibold text-[#2e4635]">{savedTools.length}</strong>{" "}
              {savedTools.length === 1 ? "saved listing" : "saved listings"}
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {savedTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
            </div>
          </section>
        ) : firestoreError || backendResult.error ? (
          <section className="mx-auto mt-9 max-w-2xl rounded-2xl border border-[#e4ebe4] bg-white px-5 py-12 text-center">
            <h2 className="text-lg font-semibold text-[#294331]">Saved listings are unavailable</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718076]">
              Your saved equipment IDs are still stored on this device. Browse listings and try again later.
            </p>
            <Link
              to="/browse"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1d6a3d] px-4 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-[#165832]"
            >
              Browse equipment
            </Link>
          </section>
        ) : wishlistIds.length > 0 ? (
          <section className="mx-auto mt-9 max-w-2xl rounded-2xl border border-[#e4ebe4] bg-white px-5 py-12 text-center">
            <h2 className="text-lg font-semibold text-[#294331]">Saved equipment is no longer available</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718076]">
              The saved listing may have been removed. Your saved IDs remain on this device.
            </p>
            <Link
              to="/browse"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1d6a3d] px-4 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-[#165832]"
            >
              Browse equipment
            </Link>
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
