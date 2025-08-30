import React, { useState } from "react";

function ListTool({ setTools }) {
  const [tool, setTool] = useState({
    name: "",
    description: "",
    price: "",
    location: "",
    image: ""
  });

  // Handle text input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setTool({ ...tool, [name]: value });
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTool({ ...tool, image: reader.result }); // Base64 string
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
  e.preventDefault();
  setTools((prev) => {
    const updated = [...prev, tool];
    localStorage.setItem("tools", JSON.stringify(updated)); // ✅ save immediately
    return updated;
  });
  setTool({ name: "", description: "", price: "", location: "", image: "" });
};


  return (
    <div className="container mt-4">
      <h2>List a Tool</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Tool Name"
          value={tool.name}
          onChange={handleChange}
          className="form-control mb-2"
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={tool.description}
          onChange={handleChange}
          className="form-control mb-2"
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={tool.price}
          onChange={handleChange}
          className="form-control mb-2"
          required
        />
        <input
          type="text"
          name="location"
          placeholder="Location"
          value={tool.location}
          onChange={handleChange}
          className="form-control mb-2"
          required
        />

        {/* Image upload */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="form-control mb-2"
          required
        />

        {/* ✅ Image Preview */}
        {tool.image && (
          <div className="mb-3 text-center">
            <img
              src={tool.image}
              alt="Preview"
              className="img-fluid rounded shadow"
              style={{ maxHeight: "200px", objectFit: "cover" }}
            />
          </div>
        )}

        <button type="submit" className="btn btn-success">Add Tool</button>
      </form>
    </div>
  );
}

export default ListTool;
