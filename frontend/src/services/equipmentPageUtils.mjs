export function combineEquipmentPageContent(pages) {
  return pages.flatMap((page) => {
    if (!Array.isArray(page?.content)) {
      throw new TypeError("Equipment API pages must contain a content array.");
    }
    return page.content;
  });
}
