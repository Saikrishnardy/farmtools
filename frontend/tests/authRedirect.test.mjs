import assert from "node:assert/strict";
import test from "node:test";
import {
  createLoginRedirectState,
  getSafePostLoginDestination,
  navigateAfterLogin,
} from "../src/utils/authRedirect.mjs";

test("email/password login returns to the preserved internal destination", () => {
  const calls = [];
  navigateAfterLogin((...args) => calls.push(args), {
    from: { pathname: "/wishlist", search: "?saved=1", hash: "#equipment" },
  });

  assert.deepEqual(calls[0], ["/wishlist?saved=1#equipment", { replace: true, state: null }]);
});

test("Google login returns to the same preserved internal destination", () => {
  const calls = [];
  navigateAfterLogin((...args) => calls.push(args), {
    from: { pathname: "/browse", search: "?category=Tractors", hash: "" },
  });

  assert.equal(calls[0][0], "/browse?category=Tractors");
  assert.equal(calls[0][1].replace, true);
});

test("listing form data can resume after authentication and warns about reselecting a file", () => {
  const listingDraft = { name: "Tractor", category: "Tractors" };
  const loginState = createLoginRedirectState(
    { pathname: "/list-tool", search: "", hash: "#equipment-listing-form" },
    listingDraft,
    true,
  );
  const calls = [];
  navigateAfterLogin((...args) => calls.push(args), loginState);

  assert.equal(calls[0][0], "/list-tool#equipment-listing-form");
  assert.deepEqual(calls[0][1].state, {
    resumeListingDraft: listingDraft,
    imageNeedsReselection: true,
  });
});

test("missing destinations fall back to the homepage", () => {
  assert.equal(getSafePostLoginDestination(undefined), "/");
  assert.equal(getSafePostLoginDestination({}), "/");
});

test("external, malformed, and login destinations are rejected safely", () => {
  for (const destination of [
    "https://attacker.example/path",
    { pathname: "//attacker.example/path" },
    { pathname: "/\\attacker.example/path" },
    { pathname: "/login", search: "?next=/list-tool" },
  ]) {
    assert.equal(getSafePostLoginDestination(destination), "/");
  }
});
