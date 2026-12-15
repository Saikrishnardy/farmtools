import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowDownUp, LoaderCircle, Search, SlidersHorizontal, X } from "lucide-react";
import ToolCard from "../components/ToolCard";
import { EQUIPMENT_CATEGORIES, tools } from "../data/tools";
import { useFirestoreTools } from "../hooks/useFirestoreTools";
import { getEquipment } from "../services/equipmentService";
import { combineEquipmentPageContent } from "../services/equipmentPageUtils.mjs";
import { filterTools } from "../utils/filterTools";

const initialFilters = {
  search: "",
  category: "All Equipment",
  location: "",
  minPrice: "",
  maxPrice: "",
};

const categoryOptions = ["All Equipment", ...EQUIPMENT_CATEGORIES];
const BACKEND_PAGE_SIZE = 100;

async function getAllBackendEquipment() {
  const firstPage = await getEquipment({ page: 0, size: BACKEND_PAGE_SIZE });
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) =>
      getEquipment({ page: index + 1, size: BACKEND_PAGE_SIZE }),
    ),
  );

  return {
    ...firstPage,
    content: combineEquipmentPageContent([firstPage, ...remainingPages]),
  };
}

export default function BrowseTools() {
  const [filters, setFilters] = useState(initialFilters);
  const [backendPage, setBackendPage] = useState(null);
  const [backendLoading, setBackendLoading] = useState(true);
  const [backendError, setBackendError] = useState(null);
  const {
    firestoreTools,
    loading: firestoreLoading,
    error: firestoreError,
  } = useFirestoreTools(import.meta.env.DEV);

  useEffect(() => {
    let isCurrent = true;

    getAllBackendEquipment()
      .then((page) => {
        if (isCurrent) setBackendPage(page);
      })
      .catch((error) => {
        if (isCurrent) setBackendError(error);
      })
      .finally(() => {
        if (isCurrent) setBackendLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const backendTools = useMemo(() => {
    const seenBackendIds = new Set();
    return (backendPage?.content || []).reduce((listings, equipment) => {
      if (seenBackendIds.has(equipment.id)) return listings;
      seenBackendIds.add(equipment.id);
      listings.push({
        ...equipment,
        id: `backend-${equipment.id}`,
        backendId: equipment.id,
        source: "backend",
      });
      return listings;
    }, []);
  }, [backendPage]);

  const allTools = useMemo(() => {
    const listings = [...backendTools];
    if (import.meta.env.DEV) {
      listings.unshift(...tools, ...firestoreTools);
    }
    return listings;
  }, [firestoreTools, backendTools]);
  const filteredTools = useMemo(() => filterTools(allTools, filters), [allTools, filters]);
  const locations = useMemo(
    () => [...new Set(allTools.map((tool) => tool.location).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [allTools],
  );
  const availableCategories = useMemo(() => {
    const categories = new Map(EQUIPMENT_CATEGORIES.map((category) => [category.toLocaleLowerCase(), category]));
    [...(import.meta.env.DEV ? firestoreTools : []), ...backendTools].forEach((tool) => {
      const category = tool.category?.trim();
      if (category && !categories.has(category.toLocaleLowerCase())) {
        categories.set(category.toLocaleLowerCase(), category);
      }
    });
    return [...categoryOptions, ...[...categories.values()].filter((category) => !EQUIPMENT_CATEGORIES.includes(category))];
  }, [firestoreTools, backendTools]);
  const hasActiveFilters = Object.entries(filters).some(([key, value]) => value !== initialFilters[key]);

  const updateFilter = (key, value) => {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
  };

  const clearFilters = () => setFilters(initialFilters);

  return (
    <main className="min-h-[70vh] bg-[#f7f9f6]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#53815b]">The right tools for your farm</p>
          <h1 className="font-display mt-2 text-3xl tracking-[-0.035em] text-[#1c3325] sm:text-4xl lg:text-5xl">Browse Agricultural Equipment</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#6a786e] sm:text-base">
            Find dependable equipment available to rent from farmers and owners in your area.
          </p>

          <div className="relative mx-auto mt-7 max-w-2xl">
            <Search aria-hidden="true" size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#758379]" />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="Search by name, category, brand or model"
              aria-label="Search equipment by name, category, brand or model"
              className="h-12 w-full rounded-xl border border-[#dfe7df] bg-white pl-11 pr-12 text-sm text-[#24382b] shadow-[0_3px_12px_rgba(26,54,35,0.04)] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10"
            />
            {filters.search && (
              <button type="button" onClick={() => updateFilter("search", "")} aria-label="Clear search" className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#77867b] hover:bg-[#f1f5f0] hover:text-[#2b4532]">
                <X aria-hidden="true" size={17} />
              </button>
            )}
          </div>
        </header>

        <section aria-label="Equipment filters" className="mt-9 rounded-2xl border border-[#e4ebe4] bg-white p-4 shadow-[0_4px_16px_rgba(26,54,35,0.035)] sm:p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#40584a]">
            <SlidersHorizontal aria-hidden="true" size={17} className="text-[#53815b]" />
            Filter equipment
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
            {availableCategories.map((category) => {
              const selected = filters.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFilter("category", category)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${selected ? "border-[#1d6a3d] bg-[#1d6a3d] text-white" : "border-[#e1e9e1] bg-white text-[#596a5e] hover:border-[#b8cdbb] hover:bg-[#f7faf6]"}`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#edf1ed] pt-4 md:flex-row md:items-end">
            <label className="flex-1 text-xs font-semibold text-[#5f7064]">
              Location
              <select value={filters.location} onChange={(event) => updateFilter("location", event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3 text-sm font-normal text-[#304638] outline-none focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10">
                <option value="">All locations</option>
                {locations.map((location) => <option key={location} value={location}>{location}</option>)}
              </select>
            </label>

            <div className="grid flex-[1.5] grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-[#5f7064]">
                Minimum price <span className="font-normal text-[#89968c]">(₹/day)</span>
                <div className="relative mt-1.5">
                  <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#86938a]">₹</span>
                  <input type="number" min="0" value={filters.minPrice} onChange={(event) => updateFilter("minPrice", event.target.value)} placeholder="Any" aria-label="Minimum rental price per day" className="h-11 w-full rounded-lg border border-[#dfe7df] bg-white pl-7 pr-3 text-sm font-normal text-[#304638] outline-none placeholder:text-[#a2ada4] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10" />
                </div>
              </label>
              <label className="text-xs font-semibold text-[#5f7064]">
                Maximum price <span className="font-normal text-[#89968c]">(₹/day)</span>
                <div className="relative mt-1.5">
                  <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#86938a]">₹</span>
                  <input type="number" min="0" value={filters.maxPrice} onChange={(event) => updateFilter("maxPrice", event.target.value)} placeholder="Any" aria-label="Maximum rental price per day" className="h-11 w-full rounded-lg border border-[#dfe7df] bg-white pl-7 pr-3 text-sm font-normal text-[#304638] outline-none placeholder:text-[#a2ada4] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10" />
                </div>
              </label>
            </div>

            <button type="button" onClick={clearFilters} disabled={!hasActiveFilters} className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-[#397449] transition hover:bg-[#f1f6f0] disabled:cursor-not-allowed disabled:text-[#a0aba2] disabled:hover:bg-transparent">
              <X aria-hidden="true" size={16} />
              Clear all filters
            </button>
          </div>
        </section>

        <section aria-labelledby="equipment-results-heading" className="mt-8">
          {backendLoading && (
            <div role="status" aria-live="polite" className="mb-4 flex items-center gap-2 rounded-xl border border-[#dce8dc] bg-white px-4 py-3 text-sm text-[#46614d]">
              <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
              {import.meta.env.DEV
                ? "Loading FarmTools equipment. Local and community listings remain available."
                : "Loading equipment from the FarmTools catalog..."}
            </div>
          )}
          {backendError && (
            <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertCircle aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
              <span>
                {import.meta.env.DEV
                  ? "Backend listings could not be loaded. Local and community listings are still available."
                  : "Equipment could not be loaded from the FarmTools catalog."}{" "}
                {backendError.message}
              </span>
            </div>
          )}
          {!backendLoading && !backendError && backendTools.length === 0 && (
            <div className="mb-4 rounded-xl border border-[#e4ebe4] bg-white px-4 py-3 text-sm text-[#65746a]">
              {import.meta.env.DEV
                ? "No backend listings yet. Local and community listings remain available."
                : "No equipment listings are currently available."}
            </div>
          )}
          {!backendLoading && !backendError && backendPage?.totalElements > backendTools.length && (
            <div role="status" className="mb-4 rounded-xl border border-[#e4ebe4] bg-white px-4 py-3 text-sm text-[#65746a]">
              Showing {backendTools.length} of {backendPage.totalElements} backend listings. More listings are available beyond the first page.
            </div>
          )}
          {import.meta.env.DEV && firestoreLoading && (
            <div role="status" aria-live="polite" className="mb-4 flex items-center gap-2 rounded-xl border border-[#dce8dc] bg-white px-4 py-3 text-sm text-[#46614d]">
              <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
              Loading community equipment listings. Sample listings remain available below.
            </div>
          )}
          {import.meta.env.DEV && firestoreError && (
            <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertCircle aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
              <span>
                {firestoreError.code === "permission-denied"
                  ? "Firestore denied access to community listings. Showing the local sample listings."
                  : "Community listings could not be loaded. Showing the local sample listings."}
              </span>
            </div>
          )}
          {import.meta.env.DEV && !firestoreLoading && !firestoreError && firestoreTools.length === 0 && (
            <div className="mb-4 rounded-xl border border-[#e4ebe4] bg-white px-4 py-3 text-sm text-[#65746a]">
              No community listings yet. Local sample equipment is shown below.
            </div>
          )}
          <div className="mb-4 flex items-center justify-between gap-3">
            <p id="equipment-results-heading" aria-live="polite" className="text-sm text-[#65746a]">
              <strong className="font-semibold text-[#2e4635]">{filteredTools.length}</strong> {filteredTools.length === 1 ? "equipment listing" : "equipment listings"}
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#7a887e]"><ArrowDownUp aria-hidden="true" size={14} /> Marketplace listings</span>
          </div>

          {filteredTools.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#d5e1d6] bg-white px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f5ef] text-[#63806a]"><Search aria-hidden="true" size={21} /></div>
              <h2 className="mt-4 text-lg font-semibold text-[#294331]">No equipment found</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718076]">Try another search or adjust your filters to see more available equipment.</p>
              <button type="button" onClick={clearFilters} className="mt-5 rounded-lg bg-[#1d6a3d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#165832]">Clear all filters</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
