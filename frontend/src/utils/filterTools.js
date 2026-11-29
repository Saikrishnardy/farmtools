export function filterTools(tools, filters) {
  const searchTerm = filters.search.trim().toLocaleLowerCase();
  const selectedLocation = filters.location.toLocaleLowerCase();
  const minPrice = filters.minPrice === "" ? null : Number(filters.minPrice);
  const maxPrice = filters.maxPrice === "" ? null : Number(filters.maxPrice);

  return tools.filter((tool) => {
    const matchesSearch = !searchTerm || tool.name.toLocaleLowerCase().includes(searchTerm);
    const matchesCategory = filters.category === "All Equipment" || tool.category === filters.category;
    const matchesLocation = !selectedLocation || tool.location.toLocaleLowerCase() === selectedLocation;
    const matchesMin = minPrice === null || tool.price >= minPrice;
    const matchesMax = maxPrice === null || tool.price <= maxPrice;

    return matchesSearch && matchesCategory && matchesLocation && matchesMin && matchesMax;
  });
}
