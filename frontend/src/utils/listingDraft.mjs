export const IMAGE_RESELECTION_MESSAGE = "Please select your image again. For security reasons, browsers do not allow previously selected files to be restored.";

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function restoreListingDraft(locationState) {
  if (!isObject(locationState?.resumeListingDraft)) return null;

  return {
    listingDraft: locationState.resumeListingDraft,
    imageNeedsReselection: Boolean(locationState.imageNeedsReselection),
  };
}

export function getImageReselectionMessage(imageNeedsReselection, imageFile) {
  return imageNeedsReselection && !imageFile ? IMAGE_RESELECTION_MESSAGE : null;
}

export function updateImageReselectionFlag(currentFlag, selectedFile) {
  return selectedFile ? false : currentFlag;
}
