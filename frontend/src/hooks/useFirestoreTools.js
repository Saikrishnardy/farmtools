import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { mapFirestoreTool } from "../utils/firestoreToolMapping";

export function useFirestoreTools(enabled = true) {
  const [firestoreTools, setFirestoreTools] = useState([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setFirestoreTools([]);
      setLoading(false);
      setError(null);
      return undefined;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      collection(db, "tools"),
      (snapshot) => {
        setFirestoreTools(snapshot.docs.map(mapFirestoreTool));
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        console.error("Could not load public equipment listings:", snapshotError);
        setFirestoreTools([]);
        setLoading(false);
        setError(snapshotError);
      },
    );

    return unsubscribe;
  }, [enabled]);

  return { firestoreTools, loading, error };
}
