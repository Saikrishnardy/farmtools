import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ListTool() {
  const [tool, setTool] = useState({
    name: "",
    category: "",
    description: "",
    condition: "Good",
    price: "",
    deposit: "",
    location: "",
    availability: "Available",
    image: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [myTools, setMyTools] = useState([]);
  const [editId, setEditId] = useState(null);
  const navigate = useNavigate();

  // Load user's tools
  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "tools"),
      where("ownerId", "==", auth.currentUser.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMyTools(list);
    });

    return () => unsubscribe();
  }, [auth.currentUser]);

  // Upload image to Cloudinary
 const uploadImage = async (file) => {
  if (!file) return "";
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "unsigned_preset"); // must match Cloudinary preset

  try {
    const res = await axios.post(
      "https://api.cloudinary.com/v1_1/dpzmqwfsd/image/upload", // dpzmqwfsd = your cloud_name
      formData
    );
    return res.data.secure_url;
  } catch (err) {
    console.error("Cloudinary upload failed:", err.response?.data || err.message);
    return "";
  }
};

  // Add or update tool
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!auth.currentUser) {
    navigate("/login");
    return;
  }

  try {
    let imageUrl = tool.image;
    if (imageFile) {
      console.log("Uploading image to Cloudinary...");
      imageUrl = await uploadImage(imageFile);
      console.log("Uploaded image URL:", imageUrl);
    }

    if (editId) {
      console.log("Updating existing tool...");
      await updateDoc(doc(db, "tools", editId), {
        ...tool,
        image: imageUrl,
      });
      setEditId(null);
    } else {
      console.log("Adding new tool...");
      await addDoc(collection(db, "tools"), {
        ...tool,
        image: imageUrl,
        ownerId: auth.currentUser.uid,
        createdAt: new Date(),
      });
    }

    console.log("Tool saved successfully ✅");

    setTool({
      name: "",
      category: "",
      description: "",
      condition: "Good",
      price: "",
      deposit: "",
      location: "",
      availability: "Available",
      image: "",
    });
    setImageFile(null);
  } catch (err) {
    console.error("Error while saving tool:", err);
    alert("Failed to save tool. Check console for details.");
  }
};


  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "tools", id));
  };

  const handleEdit = (t) => {
    setTool(t);
    setEditId(t.id);
  };

  return (
    <div className="container mt-4 d-flex justify-content-center">
      <div className="card p-4 shadow" style={{ maxWidth: "600px", width: "100%" }}>
        <h3>{editId ? "Update Tool" : "List a Tool"}</h3>
        <form onSubmit={handleSubmit}>
          {/* Basic inputs */}
          <input
            type="text"
            placeholder="Tool Name"
            className="form-control mb-2"
            value={tool.name}
            onChange={(e) => setTool({ ...tool, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Category (e.g., Farming, Power Tool)"
            className="form-control mb-2"
            value={tool.category}
            onChange={(e) => setTool({ ...tool, category: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            className="form-control mb-2"
            value={tool.description}
            onChange={(e) => setTool({ ...tool, description: e.target.value })}
            required
          />
          <select
            className="form-control mb-2"
            value={tool.condition}
            onChange={(e) => setTool({ ...tool, condition: e.target.value })}
          >
            <option>New</option>
            <option>Good</option>
            <option>Used</option>
            <option>Needs Repair</option>
          </select>
          <input
            type="number"
            placeholder="Rental Price (per day)"
            className="form-control mb-2"
            value={tool.price}
            onChange={(e) => setTool({ ...tool, price: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Deposit (if any)"
            className="form-control mb-2"
            value={tool.deposit}
            onChange={(e) => setTool({ ...tool, deposit: e.target.value })}
          />
          <input
            type="text"
            placeholder="Location (City/Village)"
            className="form-control mb-2"
            value={tool.location}
            onChange={(e) => setTool({ ...tool, location: e.target.value })}
            required
          />
          <select
            className="form-control mb-2"
            value={tool.availability}
            onChange={(e) => setTool({ ...tool, availability: e.target.value })}
          >
            <option>Available</option>
            <option>Currently Rented</option>
          </select>

          {/* Image Upload */}
          <input
            type="file"
            className="form-control mb-2"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
          />

          <button type="submit" className="btn btn-success w-100">
            {editId ? "Update Tool" : "List Tool"}
          </button>
        </form>
      </div>

      {/* My Tools */}
      <div className="container mt-4">
        <h4>My Listed Tools</h4>
        {myTools.length === 0 ? (
          <p className="text-muted">You haven't listed any tools yet.</p>
        ) : (
          <ul className="list-group">
            {myTools.map((t) => (
              <li
                key={t.id}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <div>
                  {t.image && (
                    <img
                      src={t.image}
                      alt={t.name}
                      style={{
                        width: "80px",
                        height: "60px",
                        objectFit: "cover",
                        marginRight: "10px",
                      }}
                    />
                  )}
                  <strong>{t.name}</strong> ({t.category}) - {t.condition} <br />
                  {t.description} <br />
                  <strong>₹{t.price}/day</strong> | Deposit: ₹{t.deposit || 0} |{" "}
                  {t.location} | {t.availability}
                </div>
                <div>
                  <button
                    onClick={() => handleEdit(t)}
                    className="btn btn-sm btn-primary me-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="btn btn-sm btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ListTool;
