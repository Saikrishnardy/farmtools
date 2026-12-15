export function filterTools(tools, filters) {
  const searchTerm = String(filters.search || "").trim().toLocaleLowerCase();
  const selectedLocation = String(filters.location || "").toLocaleLowerCase();
  const selectedCategory = String(filters.category || "").toLocaleLowerCase();
  const minPrice = filters.minPrice === "" ? null : Number(filters.minPrice);
  const maxPrice = filters.maxPrice === "" ? null : Number(filters.maxPrice);

  return tools.filter((tool) => {
    const matchesSearch = !searchTerm || [tool.name, tool.category, tool.brand, tool.model]
      .some((value) => String(value ?? "").toLocaleLowerCase().includes(searchTerm));
    const matchesCategory = filters.category === "All Equipment" || String(tool.category || "").toLocaleLowerCase() === selectedCategory;
    const matchesLocation = !selectedLocation || String(tool.location || "").toLocaleLowerCase() === selectedLocation;
    const matchesMin = minPrice === null || tool.price >= minPrice;
    const matchesMax = maxPrice === null || tool.price <= maxPrice;

    return matchesSearch && matchesCategory && matchesLocation && matchesMin && matchesMax;
  });
}
