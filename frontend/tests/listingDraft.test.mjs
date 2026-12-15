import assert from "node:assert/strict";
import test from "node:test";
import {
  getImageReselectionMessage,
  restoreListingDraft,
  updateImageReselectionFlag,
  IMAGE_RESELECTION_MESSAGE,
} from "../src/utils/listingDraft.mjs";

test("restored draft with a previously selected image shows the reselection notice", () => {
  const draft = restoreListingDraft({
    resumeListingDraft: { name: "Field Tractor", category: "Tractors" },
    imageNeedsReselection: true,
  });

  assert.equal(draft.imageNeedsReselection, true);
  assert.equal(getImageReselectionMessage(draft.imageNeedsReselection, null), IMAGE_RESELECTION_MESSAGE);
});

test("restored draft without a selected image does not show the notice", () => {
  const draft = restoreListingDraft({
    resumeListingDraft: { name: "Field Tractor", category: "Tractors" },
    imageNeedsReselection: false,
  });

  assert.equal(draft.imageNeedsReselection, false);
  assert.equal(getImageReselectionMessage(draft.imageNeedsReselection, null), null);
});

test("choosing a new image clears the notice flag", () => {
  const imageFile = { name: "tractor.jpg" };
  const updatedFlag = updateImageReselectionFlag(true, imageFile);

  assert.equal(updatedFlag, false);
  assert.equal(getImageReselectionMessage(updatedFlag, imageFile), null);
});

test("the existing listing fields are restored from the redirect draft", () => {
  const listingDraft = {
    name: "Field Tractor",
    category: "Tractors",
    brand: "Mahindra",
    model: "575 DI",
    price: "1400",
    location: "Hyderabad",
  };
  const restored = restoreListingDraft({ resumeListingDraft: listingDraft, imageNeedsReselection: true });

  assert.deepEqual(restored.listingDraft, listingDraft);
  assert.equal(restored.imageNeedsReselection, true);
});
