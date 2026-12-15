const INTERNAL_BASE = "https://farmtools.invalid";

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function getSafePostLoginDestination(from) {
  const pathname = isObject(from) ? from.pathname : from;
  const search = isObject(from) && typeof from.search === "string" ? from.search : "";
  const hash = isObject(from) && typeof from.hash === "string" ? from.hash : "";

  if (typeof pathname !== "string" || !pathname.startsWith("/")
      || pathname.startsWith("//") || pathname.startsWith("/\\") || pathname.includes("\\")) {
    return "/";
  }
  if ((search && !search.startsWith("?")) || (hash && !hash.startsWith("#"))) return "/";
  if (/[\u0000-\u001f\u007f]/.test(`${pathname}${search}${hash}`)) return "/";

  try {
    const destination = new URL(`${pathname}${search}${hash}`, INTERNAL_BASE);
    if (destination.origin !== INTERNAL_BASE) return "/";
    if (destination.pathname.replace(/\/+$/, "") === "/login") return "/";
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}

export function createLoginRedirectState(location, listingDraft = null, imageNeedsReselection = false) {
  return {
    from: {
      pathname: location.pathname,
      search: location.search || "",
      hash: location.hash || "",
    },
    ...(isObject(listingDraft) ? { listingDraft, imageNeedsReselection: Boolean(imageNeedsReselection) } : {}),
  };
}

export function navigateAfterLogin(navigate, locationState) {
  const destination = getSafePostLoginDestination(locationState?.from);
  const destinationPath = destination.split(/[?#]/, 1)[0];
  const resumeDraft = destinationPath === "/list-tool" && isObject(locationState?.listingDraft)
    ? {
        resumeListingDraft: locationState.listingDraft,
        imageNeedsReselection: Boolean(locationState.imageNeedsReselection),
      }
    : null;

  navigate(destination, {
    replace: true,
    state: resumeDraft,
  });
}
