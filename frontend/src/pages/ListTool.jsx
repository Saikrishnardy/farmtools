import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { addDoc, collection, query, where, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function ListTool() {
  const [tool, setTool] = useState({ name: "", description: "", price: "" });
  const [myTools, setMyTools] = useState([]);
  const navigate = useNavigate();

  // Load only tools of the current user
  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, "tools"), where("ownerId", "==", auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMyTools(list);
    });

    return () => unsubscribe();
  }, [auth.currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!auth.currentUser) {
      navigate("/login");
      return;
    }

    await addDoc(collection(db, "tools"), {
      ...tool,
      ownerId: auth.currentUser.uid,
      createdAt: new Date(),
    });

    setTool({ name: "", description: "", price: "" });
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "tools", id));
  };

  return (
    <div className="container mt-4">
      <h3>List a Tool</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Tool Name"
          className="form-control mb-2"
          value={tool.name}
          onChange={(e) => setTool({ ...tool, name: e.target.value })}
          required
        />
        <textarea
          placeholder="Description"
          className="form-control mb-2"
          value={tool.description}
          onChange={(e) => setTool({ ...tool, description: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Price"
          className="form-control mb-2"
          value={tool.price}
          onChange={(e) => setTool({ ...tool, price: e.target.value })}
          required
        />
        <button type="submit" className="btn btn-success">List Tool</button>
      </form>

      {/* List of user's tools */}
      <div className="mt-4">
        <h4>My Listed Tools</h4>
        {myTools.length === 0 ? (
          <p className="text-muted">You haven't listed any tools yet.</p>
        ) : (
          <ul className="list-group">
            {myTools.map((t) => (
              <li key={t.id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <strong>{t.name}</strong> - {t.description} (${t.price})
                </div>
                <button onClick={() => handleDelete(t.id)} className="btn btn-sm btn-danger">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ListTool;
