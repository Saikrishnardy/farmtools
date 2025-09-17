// src/pages/BrowseTools.js
import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function BrowseTools() {
  const [tools, setTools] = useState([]);

  useEffect(() => {
    const fetchTools = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "tools"));
        const toolsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTools(toolsData);
      } catch (err) {
        console.error("Error fetching tools:", err);
      }
    };

    fetchTools();
  }, []);

  return (
    <div className="container mt-4">
      <h2>Browse Tools</h2>
      {tools.length === 0 ? (
        <p>No tools listed yet.</p>
      ) : (
        <div className="row">
          {tools.map((tool) => (
            <div className="col-md-4 mb-3" key={tool.id}>
              <div className="card h-100">
                {tool.image && (
                  <img
                    src={tool.image}
                    className="card-img-top"
                    alt={tool.name}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                )}
                <div className="card-body">
                  <h5 className="card-title">{tool.name}</h5>
                  <p className="card-text">{tool.description}</p>
                  <p className="card-text">
                    <strong>Price:</strong> ₹{tool.price}
                  </p>
                  <p className="card-text">
                    <strong>Location:</strong> {tool.location || "Not specified"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseTools;
