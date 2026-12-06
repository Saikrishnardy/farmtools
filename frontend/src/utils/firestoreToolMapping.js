export const FIRESTORE_TOOL_ID_PREFIX = "firestore-";

export function createFirestoreToolId(documentId) {
  return `${FIRESTORE_TOOL_ID_PREFIX}${encodeURIComponent(documentId)}`;
}

export function getFirestoreDocumentId(toolId) {
  if (typeof toolId !== "string" || !toolId.startsWith(FIRESTORE_TOOL_ID_PREFIX)) {
    return null;
  }

  try {
    const documentId = decodeURIComponent(toolId.slice(FIRESTORE_TOOL_ID_PREFIX.length));
    return documentId || null;
  } catch {
    return null;
  }
}

export function mapFirestoreTool(documentSnapshot) {
  const data = documentSnapshot.data();
  const parsedPrice = Number(data.price);

  return {
    ...data,
    id: createFirestoreToolId(documentSnapshot.id),
    source: "firestore",
    firestoreId: documentSnapshot.id,
    name: typeof data.name === "string" ? data.name : "",
    category: typeof data.category === "string" ? data.category : "",
    description: typeof data.description === "string" ? data.description : "",
    price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
    pricingUnit: "day",
    location: typeof data.location === "string" ? data.location : "",
    image: typeof data.image === "string" ? data.image : "",
  };
}
