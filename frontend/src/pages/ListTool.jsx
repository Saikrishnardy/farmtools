import React, { useState } from "react";
import { auth, db } from "../firebase";
import { addDoc, collection } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function ListTool({ setTools }) {
  const [tool, setTool] = useState({ name: "", description: "", price: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!auth.currentUser) {
      navigate("/login");
      return;
    }

    const docRef = await addDoc(collection(db, "tools"), {
      ...tool,
      ownerId: auth.currentUser.uid,
      createdAt: new Date()
    });

    setTools((prev) => [...prev, { id: docRef.id, ...tool }]);
    setTool({ name: "", description: "", price: "" });
    navigate("/my-tools");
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
    </div>
  );
}

export default ListTool;
