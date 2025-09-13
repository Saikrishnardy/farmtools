import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

function MyTools() {
  const [tools, setTools] = useState([]);

  useEffect(() => {
    const fetchTools = async () => {
      if (!auth.currentUser) return;
      const q = query(
        collection(db, "tools"),
        where("ownerId", "==", auth.currentUser.uid)
      );
      const snapshot = await getDocs(q);
      setTools(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    };

    fetchTools();
  }, []);

  return (
    <div className="container mt-4">
      <h3>My Listed Tools</h3>
      {tools.length === 0 ? (
        <p>No tools listed yet.</p>
      ) : (
        <div className="row">
          {tools.map((tool) => (
            <div className="col-md-4" key={tool.id}>
              <div className="card shadow-sm p-3 mb-3">
                <h5>{tool.name}</h5>
                <p>{tool.description}</p>
                <p><strong>Price:</strong> {tool.price}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyTools;
