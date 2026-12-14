import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Heart, ImageOff, LoaderCircle, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { tools } from "../data/tools";
import { useWishlist } from "../context/WishlistContext";
import { getFirestoreDocumentId, mapFirestoreTool } from "../utils/firestoreToolMapping";
import { getBackendEquipmentId } from "../utils/backendToolMapping";
import { EquipmentApiError, getEquipmentById } from "../services/equipmentService";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function hasValue(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

function formatEnumLabel(value) {
  if (!hasValue(value)) return "";
  return String(value)
    .trim()
    .replace(/[_-]+/g, " ")
    .toLocaleLowerCase()
    .replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase());
}

function DetailField({ label, value }) {
  if (!hasValue(value)) return null;

  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-[#718076]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-[#304638]">{value}</dd>
    </div>
  );
}

export default function EquipmentDetails() {
  const { id } = useParams();
  const mockTool = tools.find((item) => String(item.id) === id);
  const isBackendRoute = id?.startsWith("backend-") || false;
  const backendId = getBackendEquipmentId(id);
  const firestoreId = mockTool || isBackendRoute ? null : getFirestoreDocumentId(id);
  const [firestoreResult, setFirestoreResult] = useState({ routeId: null, status: "idle", tool: null, error: null });
  const [backendResult, setBackendResult] = useState({ routeId: null, status: "idle", tool: null, error: null });
  const [imageFailed, setImageFailed] = useState(false);
  const { isSaved, toggleWishlist } = useWishlist();
  const currentResult = firestoreResult.routeId === id ? firestoreResult : null;
  const firestoreStatus = currentResult?.status || (firestoreId ? "loading" : "idle");
  const firestoreError = currentResult?.error || null;
  const currentFirestoreTool = currentResult?.tool?.id === id ? currentResult.tool : null;
  const currentBackendResult = backendResult.routeId === id ? backendResult : null;
  const backendStatus = currentBackendResult?.status || (isBackendRoute && backendId !== null ? "loading" : "idle");
  const backendError = currentBackendResult?.error || null;
  const currentBackendTool = currentBackendResult?.tool?.id === id ? currentBackendResult.tool : null;
  const tool = mockTool || currentFirestoreTool || currentBackendTool;
  const saved = tool ? isSaved(tool.id) : false;
  const condition = tool?.displayValues?.condition || formatEnumLabel(tool?.condition);
  const pricingUnit = tool?.displayValues?.pricingUnit || formatEnumLabel(tool?.pricingUnit);
  const availability = tool?.displayValues?.availability || formatEnumLabel(tool?.availability);
  const price = hasValue(tool?.price) && Number.isFinite(Number(tool.price))
    ? priceFormatter.format(Number(tool.price))
    : null;
  const deposit = hasValue(tool?.deposit) && Number.isFinite(Number(tool.deposit))
    ? priceFormatter.format(Number(tool.deposit))
    : null;
  const backendListingStatus = String(tool?.status || "").toLocaleUpperCase();
  const backendListingAvailability = String(tool?.availability || "").toLocaleUpperCase();
  const isPubliclyRentable = tool?.source !== "backend"
    || (backendListingStatus === "ACTIVE" && backendListingAvailability === "AVAILABLE");

  useEffect(() => {
    setImageFailed(false);

    if (isBackendRoute) {
      setFirestoreResult({ routeId: id, status: "idle", tool: null, error: null });
      if (backendId === null) {
        setBackendResult({ routeId: id, status: "not-found", tool: null, error: null });
        return undefined;
      }

      let isCurrent = true;
      setBackendResult({ routeId: id, status: "loading", tool: null, error: null });
      getEquipmentById(backendId)
        .then((equipment) => {
          if (!isCurrent) return;
          setBackendResult({
            routeId: id,
            status: "ready",
            tool: {
              ...equipment,
              id,
              backendId: equipment.id,
              source: "backend",
            },
            error: null,
          });
        })
        .catch((error) => {
          if (!isCurrent) return;
          setBackendResult({
            routeId: id,
            status: error instanceof EquipmentApiError && error.status === 404 ? "not-found" : "error",
            tool: null,
            error,
          });
        });

      return () => {
        isCurrent = false;
      };
    }

    setBackendResult({ routeId: id, status: "idle", tool: null, error: null });

    if (!firestoreId) {
      setFirestoreResult({ routeId: id, status: "idle", tool: null, error: null });
      return undefined;
    }

    setFirestoreResult({ routeId: id, status: "loading", tool: null, error: null });

    const unsubscribe = onSnapshot(
      doc(db, "tools", firestoreId),
      (snapshot) => {
        if (snapshot.exists()) {
          setFirestoreResult({ routeId: id, status: "ready", tool: mapFirestoreTool(snapshot), error: null });
        } else {
          setFirestoreResult({ routeId: id, status: "not-found", tool: null, error: null });
        }
      },
      (error) => {
        console.error("Could not load equipment details:", error);
        setFirestoreResult({ routeId: id, status: "error", tool: null, error });
      },
    );

    return unsubscribe;
  }, [backendId, firestoreId, id, isBackendRoute]);

  if (!tool && (firestoreStatus === "loading" || backendStatus === "loading")) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#f7f9f6] px-5 py-16">
        <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-[#46614d]">
          <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
          Loading equipment details...
        </p>
      </main>
    );
  }

  if (!tool && (firestoreStatus === "error" || backendStatus === "error")) {
    return (
      <main className="flex min-h-[65vh] items-center bg-[#f7f9f6] px-5 py-16">
        <section className="mx-auto w-full max-w-xl rounded-2xl border border-amber-200 bg-white px-6 py-12 text-center shadow-[0_4px_16px_rgba(26,54,35,0.045)] sm:px-10">
          <AlertCircle aria-hidden="true" size={28} className="mx-auto text-amber-700" />
          <h1 className="font-display mt-3 text-3xl tracking-[-0.035em] text-[#1c3325] sm:text-4xl">
            Equipment could not be loaded
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#6a786e] sm:text-base">
            {firestoreError?.code === "permission-denied"
              ? "Firestore denied access to this listing."
              : backendError?.message || "There was a problem loading this listing. Please try again later."}
          </p>
          <Link to="/browse" className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#1d6a3d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#165832]">
            <ArrowLeft aria-hidden="true" size={16} />
            Back to Browse Equipment
          </Link>
        </section>
      </main>
    );
  }

  if (!tool) {
    return (
      <main className="flex min-h-[65vh] items-center bg-[#f7f9f6] px-5 py-16">
        <section className="mx-auto w-full max-w-xl rounded-2xl border border-[#e4ebe4] bg-white px-6 py-12 text-center shadow-[0_4px_16px_rgba(26,54,35,0.045)] sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#53815b]">
            FarmTools equipment
          </p>
          <h1 className="font-display mt-3 text-3xl tracking-[-0.035em] text-[#1c3325] sm:text-4xl">
            Equipment not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#6a786e] sm:text-base">
            This equipment listing may no longer be available.
          </p>
          <Link
            to="/browse"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#1d6a3d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#165832]"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Back to Browse Equipment
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#f7f9f6]">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
        <Link
          to="/browse"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#46614d] transition hover:text-[#1d6a3d]"
        >
          <ArrowLeft aria-hidden="true" size={17} />
          Back to equipment
        </Link>

        <section className="mt-6 overflow-hidden rounded-2xl border border-[#e4ebe4] bg-white shadow-[0_4px_16px_rgba(26,54,35,0.045)]">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            <div className="relative min-h-64 bg-[#eef2ed] sm:min-h-96 lg:min-h-[520px]">
              {imageFailed || !tool.image ? (
                <div className="flex h-full min-h-64 items-center justify-center bg-[#eaf0e8] text-[#789078] sm:min-h-96 lg:min-h-[520px]">
                  <div className="flex flex-col items-center gap-3">
                    <ImageOff aria-hidden="true" size={34} strokeWidth={1.5} />
                    <span className="text-sm font-medium">Image unavailable</span>
                  </div>
                </div>
              ) : (
                <img
                  src={tool.image}
                  alt={tool.name}
                  onError={() => setImageFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              {hasValue(tool.category) && (
                <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#34533c] shadow-sm sm:left-6 sm:top-6">
                  {tool.category}
                </span>
              )}
            </div>

            <div className="flex flex-col p-6 sm:p-8 lg:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#53815b]">Equipment Overview</p>
              <h1 className="font-display mt-3 text-3xl leading-tight tracking-[-0.035em] text-[#1c3325] sm:text-4xl">
                {tool.name}
              </h1>
              {hasValue(tool.category) && (
                <p className="mt-3 inline-flex self-start rounded-full bg-[#eff5ed] px-3 py-1 text-xs font-semibold text-[#45644a]">
                  {tool.category}
                </p>
              )}

              {hasValue(tool.location) && (
                <div className="mt-5 flex items-center gap-2 text-sm text-[#68776d]">
                  <MapPin aria-hidden="true" size={17} className="shrink-0 text-[#63806a]" />
                  <span>{tool.location}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(tool.id)}
                aria-label={saved ? `Remove ${tool.name} from wishlist` : `Save ${tool.name} to wishlist`}
                aria-pressed={saved}
                title={saved ? "Remove from wishlist" : "Save to wishlist"}
                className="mt-5 inline-flex min-h-10 self-start items-center gap-2 rounded-lg border border-[#dce6dc] px-3.5 py-2 text-sm font-semibold text-[#397449] transition hover:bg-[#f5f8f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6a3d]"
              >
                <Heart aria-hidden="true" size={17} className={saved ? "fill-current" : ""} />
                {saved ? "Saved to wishlist" : "Save to wishlist"}
              </button>

              <section className="mt-7 border-t border-[#edf1ed] pt-6" aria-labelledby="specifications-heading">
                <h2 id="specifications-heading" className="text-base font-semibold text-[#294331]">Specifications</h2>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
                  <DetailField label="Brand" value={tool.brand} />
                  <DetailField label="Model" value={tool.model} />
                  <DetailField label="Condition" value={condition} />
                  <DetailField label="Availability" value={availability} />
                  <DetailField label="Quantity" value={tool.quantity} />
                </dl>
              </section>

              {(price || deposit) && (
                <section className="mt-7 rounded-xl border border-[#e5ece4] bg-[#f8faf7] p-4 sm:p-5" aria-labelledby="rental-heading">
                  <h2 id="rental-heading" className="text-base font-semibold text-[#294331]">Rental Information</h2>
                  <dl className="mt-4 grid grid-cols-2 gap-4">
                    {price && (
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-wide text-[#718076]">Rental price</dt>
                        <dd className="mt-1 text-xl font-bold tracking-tight text-[#1d6a3d]">
                          {price}{pricingUnit ? <span className="text-sm font-medium text-[#68776d]"> / {pricingUnit}</span> : null}
                        </dd>
                      </div>
                    )}
                    <DetailField label="Security deposit" value={deposit} />
                  </dl>
                </section>
              )}

              {hasValue(tool.description) && (
                <section className="mt-7" aria-labelledby="description-heading">
                  <h2 id="description-heading" className="text-base font-semibold text-[#294331]">Description</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#6d7b71] sm:text-base sm:leading-7">
                    {tool.description}
                  </p>
                </section>
              )}

              {isPubliclyRentable ? (
                <div className="mt-8 border-t border-[#edf1ed] pt-6 lg:mt-auto lg:pt-8">
                  <button
                    type="button"
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#1d6a3d] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#165832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6a3d]"
                  >
                    Rent Equipment / Contact Owner
                  </button>
                </div>
              ) : (
                <p role="status" className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
                  This equipment is not currently available for rent.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
