import { createContext, useContext, useEffect, useState } from "react";
import { tools } from "../data/tools";
import { getFirestoreDocumentId } from "../utils/firestoreToolMapping";
import { createBackendToolId, getBackendEquipmentId } from "../utils/backendToolMapping";

const WISHLIST_STORAGE_KEY = "farmtools-wishlist-ids";
const WishlistContext = createContext(null);
const availableToolIds = new Set(tools.map((tool) => tool.id));

function readWishlistIds() {
  if (typeof window === "undefined") return [];

  try {
    const storedValue = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!storedValue) return [];

    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return [];

    const ids = parsedValue.map((value) => {
      if (typeof value === "string" && getFirestoreDocumentId(value)) return value;
      const backendId = getBackendEquipmentId(value);
      if (backendId !== null) return createBackendToolId(backendId);
      if (typeof value === "number") return value;
      if (typeof value === "string" && value.trim()) return Number(value);
      return Number.NaN;
    });

    return [...new Set(ids.filter((id) => {
      if (typeof id === "string") {
        return Boolean(getFirestoreDocumentId(id)) || getBackendEquipmentId(id) !== null;
      }
      return Number.isSafeInteger(id) && availableToolIds.has(id);
    }))];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(readWishlistIds);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Keep the in-memory wishlist usable if browser storage is unavailable.
    }
  }, [wishlistIds]);

  const isSaved = (toolId) => wishlistIds.includes(toolId);

  const toggleWishlist = (toolId) => {
    const isKnownMockId = typeof toolId === "number" && availableToolIds.has(toolId);
    const isFirestoreId = Boolean(getFirestoreDocumentId(toolId));
    const backendId = getBackendEquipmentId(toolId);
    const normalizedToolId = backendId === null ? toolId : createBackendToolId(backendId);
    const isBackendId = backendId !== null;
    if (!isKnownMockId && !isFirestoreId && !isBackendId) return;

    setWishlistIds((currentIds) => {
      const uniqueIds = [...new Set(currentIds)];
      return uniqueIds.includes(normalizedToolId)
        ? uniqueIds.filter((id) => id !== normalizedToolId)
        : [...uniqueIds, normalizedToolId];
    });
  };

  return (
    <WishlistContext.Provider value={{ wishlistIds, isSaved, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
