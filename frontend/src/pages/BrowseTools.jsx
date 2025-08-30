import React from "react";

function BrowseTools({ tools }) {
  return (
    <div className="container mt-4">
      <h2>Browse Tools</h2>
      <div className="row">
        {tools.map((tool, index) => (
          <div className="col-md-4 mb-3" key={index}>
            <div className="card">
              {tool.image && (
                <img src={tool.image} className="card-img-top" alt={tool.name} />
              )}
              <div className="card-body">
                <h5 className="card-title">{tool.name}</h5>
                <p className="card-text">{tool.description}</p>
                <p className="card-text">
                  <strong>Price:</strong> ₹{tool.price}
                </p>
                <p className="card-text">
                  <strong>Location:</strong> {tool.location}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BrowseTools;
