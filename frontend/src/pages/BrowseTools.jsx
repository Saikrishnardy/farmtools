const tools = [
  { id: 1, name: "Tractor", description: "Used tractor for farming", price: 1200 },
  { id: 2, name: "Plough", description: "Heavy-duty plough", price: 800 },
  { id: 3, name: "Irrigation Pump", description: "Diesel pump", price: 500 },
];

function BrowseTools() {
  return (
    <div>
      <h1>Browse Tools</h1>
      <ul>
        {tools.map((tool) => (
          <li key={tool.id}>
            <h2>{tool.name}</h2>
            <p>{tool.description}</p>
            <strong>₹{tool.price}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default BrowseTools;
