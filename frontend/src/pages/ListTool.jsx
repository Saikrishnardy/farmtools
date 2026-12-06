import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ImagePlus, LoaderCircle, MapPin, Pencil, Trash2, UploadCloud, X } from "lucide-react";
import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const emptyTool = {
  name: "",
  category: "",
  description: "",
  condition: "Good",
  price: "",
  deposit: "",
  location: "",
  availability: "Available",
  image: "",
};

function Feedback({ feedback, onDismiss }) {
  if (!feedback) return null;

  const isError = feedback.type === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={"flex items-start gap-3 rounded-xl border px-4 py-3 text-sm " +
        (isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-[#cfe2d1] bg-[#f0f7ef] text-[#315b39]")}
    >
      <Icon aria-hidden="true" size={19} className="mt-0.5 shrink-0" />
      <p className="flex-1 leading-5">{feedback.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
      >
        <X aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

function ListingImage({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={"flex items-center justify-center bg-[#eef3ed] text-[#789078] " + className}>
        <ImagePlus aria-hidden="true" size={24} strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={"object-cover " + className}
    />
  );
}

function ListTool() {
  const [tool, setTool] = useState(emptyTool);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [myTools, setMyTools] = useState([]);
  const [editId, setEditId] = useState(null);
  const [operation, setOperation] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const operationLock = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "tools"),
      where("ownerId", "==", auth.currentUser.uid)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));
        setMyTools(list);
      },
      (error) => {
        console.error("Error loading user's tools:", error);
        setFeedback({ type: "error", message: "Your listings could not be loaded. Please try again." });
      }
    );

    return () => unsubscribe();
  }, [auth.currentUser]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  const uploadImage = async (file) => {
    if (!file) return "";

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");

    try {
      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dpzmqwfsd/image/upload",
        formData
      );
      return response.data.secure_url || "";
    } catch (error) {
      console.error("Cloudinary upload failed:", error.response?.data || error.message);
      throw error;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (operationLock.current) return;

    if (!auth.currentUser) {
      navigate("/login");
      return;
    }

    operationLock.current = true;
    setOperation(imageFile ? "uploading" : "saving");
    setFeedback(null);
    let imageUploadFailed = false;

    try {
      let imageUrl = tool.image;

      if (imageFile) {
        try {
          imageUrl = await uploadImage(imageFile);
        } catch (error) {
          imageUploadFailed = true;
          throw error;
        }
        if (!imageUrl) {
          imageUploadFailed = true;
          throw new Error("The image upload did not return a usable image URL.");
        }
        setOperation("saving");
      }

      if (editId) {
        await updateDoc(doc(db, "tools", editId), {
          ...tool,
          image: imageUrl,
        });
      } else {
        await addDoc(collection(db, "tools"), {
          ...tool,
          image: imageUrl,
          ownerId: auth.currentUser.uid,
          createdAt: new Date(),
        });
      }

      setTool(emptyTool);
      setImageFile(null);
      setPreviewFailed(false);
      setEditId(null);
      setFeedback({
        type: "success",
        message: editId ? "Your equipment listing was updated." : "Your equipment was listed successfully.",
      });
    } catch (error) {
      console.error("Error while saving tool:", error);
      setFeedback({
        type: "error",
        message: imageUploadFailed
          ? "The image could not be uploaded. Your listing was not saved. Please try again."
          : "Your listing could not be saved. Please check your connection and try again.",
      });
    } finally {
      operationLock.current = false;
      setOperation(null);
    }
  };

  const handleDelete = async (id) => {
    if (operationLock.current) return;

    operationLock.current = true;
    setOperation("deleting");
    setFeedback(null);

    try {
      await deleteDoc(doc(db, "tools", id));
      if (editId === id) {
        setTool(emptyTool);
        setImageFile(null);
        setPreviewFailed(false);
        setEditId(null);
      }
      setFeedback({ type: "success", message: "The equipment listing was deleted." });
    } catch (error) {
      console.error("Error while deleting tool:", error);
      setFeedback({ type: "error", message: "The listing could not be deleted. Please try again." });
    } finally {
      operationLock.current = false;
      setOperation(null);
    }
  };

  const handleEdit = (listing) => {
    if (operationLock.current) return;
    setTool(listing);
    setImageFile(null);
    setPreviewFailed(false);
    setEditId(listing.id);
    setFeedback(null);
    document.getElementById("equipment-listing-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setPreviewFailed(false);
    setFeedback(null);
  };

  const cancelImageReplacement = () => {
    setImageFile(null);
    setPreviewFailed(false);
  };

  const isBusy = operation !== null;
  const displayedImage = imagePreview || tool.image;
  const imageIsUploading = operation === "uploading";

  return (
    <main className="min-h-[70vh] bg-[#f7f9f6]">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-10">
        <header className="mb-7 max-w-3xl sm:mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#53815b]">
            Grow your reach
          </p>
          <h1 className="font-display mt-2 text-3xl tracking-[-0.035em] text-[#1c3325] sm:text-4xl lg:text-5xl">
            List Your Equipment
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6a786e] sm:text-base">
            Share your equipment with local farmers and make it available when they need it.
          </p>
        </header>

        <div className="space-y-4">
          <Feedback feedback={feedback} onDismiss={() => setFeedback(null)} />
          {isBusy && (
            <div role="status" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-[#dce8dc] bg-white px-4 py-3 text-sm font-medium text-[#46614d]">
              <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
              {operation === "uploading" ? "Uploading image to Cloudinary..." :
                operation === "deleting" ? "Deleting listing..." :
                  editId ? "Updating your listing..." : "Saving your listing..."}
            </div>
          )}
        </div>

        <section id="equipment-listing-form" aria-labelledby="form-heading" className="mt-6 rounded-2xl border border-[#e4ebe4] bg-white p-5 shadow-[0_4px_16px_rgba(26,54,35,0.045)] sm:p-7 lg:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#63806a]">
                Equipment information
              </p>
              <h2 id="form-heading" className="mt-1 text-xl font-semibold tracking-tight text-[#203729] sm:text-2xl">
                {editId ? "Update your listing" : "Create a new listing"}
              </h2>
            </div>
            {editId && (
              <span className="rounded-full bg-[#eff5ed] px-3 py-1.5 text-xs font-semibold text-[#46614d]">
                Editing listing
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <section aria-labelledby="equipment-info-heading">
              <h3 id="equipment-info-heading" className="mb-4 text-sm font-semibold text-[#40584a]">
                Equipment Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#43584a]" htmlFor="tool-name">
                  Equipment name
                  <input
                    id="tool-name"
                    type="text"
                    placeholder="e.g. Mahindra tractor 575 DI"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-sm font-normal text-[#304638] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                    value={tool.name}
                    onChange={(event) => setTool({ ...tool, name: event.target.value })}
                    required
                    disabled={isBusy}
                  />
                </label>

                <label className="text-sm font-medium text-[#43584a]" htmlFor="tool-category">
                  Category
                  <input
                    id="tool-category"
                    type="text"
                    placeholder="e.g. Tractors, Harvesters"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-sm font-normal text-[#304638] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                    value={tool.category}
                    onChange={(event) => setTool({ ...tool, category: event.target.value })}
                    required
                    disabled={isBusy}
                  />
                </label>

                <label className="text-sm font-medium text-[#43584a] sm:col-span-2" htmlFor="tool-description">
                  Description
                  <textarea
                    id="tool-description"
                    rows="4"
                    placeholder="Describe the equipment and the work it is suited for."
                    className="mt-1.5 w-full resize-y rounded-lg border border-[#dfe7df] bg-white px-3.5 py-3 text-sm font-normal leading-6 text-[#304638] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                    value={tool.description}
                    onChange={(event) => setTool({ ...tool, description: event.target.value })}
                    required
                    disabled={isBusy}
                  />
                </label>
              </div>
            </section>

            <section aria-labelledby="pricing-heading" className="border-t border-[#edf1ed] pt-6">
              <h3 id="pricing-heading" className="mb-4 text-sm font-semibold text-[#40584a]">
                Pricing and Location
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-sm font-medium text-[#43584a]" htmlFor="tool-price">
                  Rental price <span className="font-normal text-[#718076]">(per day)</span>
                  <div className="relative mt-1.5">
                    <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#86938a]">?</span>
                    <input
                      id="tool-price"
                      type="number"
                      placeholder="2500"
                      className="h-11 w-full rounded-lg border border-[#dfe7df] bg-white pl-8 pr-3 text-sm font-normal text-[#304638] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                      value={tool.price}
                      onChange={(event) => setTool({ ...tool, price: event.target.value })}
                      required
                      disabled={isBusy}
                    />
                  </div>
                </label>

                <label className="text-sm font-medium text-[#43584a]" htmlFor="tool-deposit">
                  Deposit <span className="font-normal text-[#718076]">(optional)</span>
                  <div className="relative mt-1.5">
                    <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#86938a]">?</span>
                    <input
                      id="tool-deposit"
                      type="number"
                      placeholder="0"
                      className="h-11 w-full rounded-lg border border-[#dfe7df] bg-white pl-8 pr-3 text-sm font-normal text-[#304638] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                      value={tool.deposit}
                      onChange={(event) => setTool({ ...tool, deposit: event.target.value })}
                      disabled={isBusy}
                    />
                  </div>
                </label>

                <label className="text-sm font-medium text-[#43584a]" htmlFor="tool-location">
                  Location
                  <div className="relative mt-1.5">
                    <MapPin aria-hidden="true" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86938a]" />
                    <input
                      id="tool-location"
                      type="text"
                      placeholder="City or village"
                      className="h-11 w-full rounded-lg border border-[#dfe7df] bg-white pl-9 pr-3 text-sm font-normal text-[#304638] outline-none transition placeholder:text-[#9aa69d] focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                      value={tool.location}
                      onChange={(event) => setTool({ ...tool, location: event.target.value })}
                      required
                      disabled={isBusy}
                    />
                  </div>
                </label>

                <label className="text-sm font-medium text-[#43584a]" htmlFor="tool-condition">
                  Condition
                  <select
                    id="tool-condition"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-sm font-normal text-[#304638] outline-none transition focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6]"
                    value={tool.condition}
                    onChange={(event) => setTool({ ...tool, condition: event.target.value })}
                    disabled={isBusy}
                  >
                    <option>New</option>
                    <option>Good</option>
                    <option>Used</option>
                    <option>Needs Repair</option>
                  </select>
                </label>

                <label className="text-sm font-medium text-[#43584a] sm:col-span-2 lg:col-span-4" htmlFor="tool-availability">
                  Availability
                  <select
                    id="tool-availability"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-sm font-normal text-[#304638] outline-none transition focus:border-[#8eaf94] focus:ring-4 focus:ring-[#1d6a3d]/10 disabled:bg-[#f7f9f6] sm:max-w-sm"
                    value={tool.availability}
                    onChange={(event) => setTool({ ...tool, availability: event.target.value })}
                    disabled={isBusy}
                  >
                    <option>Available</option>
                    <option>Currently Rented</option>
                  </select>
                </label>
              </div>
            </section>

            <section aria-labelledby="images-heading" className="border-t border-[#edf1ed] pt-6">
              <h3 id="images-heading" className="text-sm font-semibold text-[#40584a]">
                Equipment Images
              </h3>
              <p className="mt-1 text-sm leading-5 text-[#718076]">
                Add a clear image so farmers can recognize your equipment.
              </p>

              <div className="mt-4 rounded-xl border border-dashed border-[#cbd9cc] bg-[#fbfcfa] p-4 sm:p-5">
                {displayedImage && !previewFailed ? (
                  <img
                    src={displayedImage}
                    alt={imageFile ? "Preview of selected equipment image" : "Current equipment image"}
                    onError={() => setPreviewFailed(true)}
                    className="h-52 w-full rounded-lg object-cover sm:h-64"
                  />
                ) : (
                  <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-lg bg-[#eef3ed] text-[#789078] sm:h-52">
                    <ImagePlus aria-hidden="true" size={30} strokeWidth={1.5} />
                    <span className="text-sm font-medium">
                      {previewFailed ? "Image preview unavailable" : "No image selected"}
                    </span>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <input
                    id="tool-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={isBusy}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor="tool-image"
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#dce6dc] bg-white px-4 py-2 text-sm font-semibold text-[#45644a] transition hover:bg-[#f5f8f5] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1d6a3d]"
                  >
                    <UploadCloud aria-hidden="true" size={17} />
                    {imageFile || tool.image ? "Replace image" : "Choose image"}
                  </label>

                  {imageFile && (
                    <button
                      type="button"
                      onClick={cancelImageReplacement}
                      disabled={isBusy}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#65746a] transition hover:bg-[#f1f5f0] disabled:opacity-60"
                    >
                      <X aria-hidden="true" size={16} />
                      Remove selected image
                    </button>
                  )}
                </div>
                <p className="mt-2 text-xs text-[#87948a]">Image upload is optional. Choose an image file to upload through Cloudinary.</p>
              </div>
            </section>

            <div className="flex flex-col-reverse gap-3 border-t border-[#edf1ed] pt-6 sm:flex-row sm:justify-end">
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#1d6a3d] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#165832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6a3d] disabled:cursor-not-allowed disabled:opacity-70 sm:min-w-48"
              >
                {isBusy ? (
                  <>
                    <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
                    {operation === "uploading" ? "Uploading image..." :
                      operation === "deleting" ? "Deleting..." :
                        editId ? "Updating listing..." : "Saving listing..."}
                  </>
                ) : (
                  <>
                    <ImagePlus aria-hidden="true" size={17} />
                    {editId ? "Update Listing" : "List Equipment"}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <section aria-labelledby="my-tools-heading" className="mt-9 sm:mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#53815b]">Manage your equipment</p>
              <h2 id="my-tools-heading" className="font-display mt-1 text-2xl tracking-[-0.03em] text-[#1c3325] sm:text-3xl">
                My Listed Tools
              </h2>
            </div>
            <span className="rounded-full border border-[#e1e9e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#637568]">
              {myTools.length} {myTools.length === 1 ? "listing" : "listings"}
            </span>
          </div>

          {myTools.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d5e1d6] bg-white px-5 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f5ef] text-[#63806a]">
                <ImagePlus aria-hidden="true" size={21} />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#294331]">You haven't listed any tools yet</h3>
              <p className="mt-2 text-sm text-[#718076]">Your equipment listings will appear here after you submit the form.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {myTools.map((listing) => (
                <article key={listing.id} className="overflow-hidden rounded-2xl border border-[#e4ebe4] bg-white shadow-[0_4px_16px_rgba(26,54,35,0.035)]">
                  <div className="flex gap-4 p-4">
                    <ListingImage src={listing.image} alt={listing.name} className="h-20 w-24 shrink-0 rounded-lg sm:h-24 sm:w-32" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold uppercase tracking-wide text-[#63806a]">{listing.category}</p>
                      <h3 className="mt-1 line-clamp-1 text-base font-semibold text-[#203729]" title={listing.name}>{listing.name}</h3>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-[#6d7b71]">
                        <MapPin aria-hidden="true" size={14} className="shrink-0" />
                        <span className="truncate">{listing.location}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#718076]">Condition: {listing.condition}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf1ed] px-4 py-3">
                    <p className="text-sm font-bold text-[#1d6a3d]">
                      ?{listing.price || 0}<span className="font-normal text-[#718076]">/day</span>
                      <span className="ml-2 text-xs font-normal text-[#718076]">
                        Deposit: ?{listing.deposit || 0}
                      </span>
                    </p>
                    <span className="rounded-full bg-[#f0f5ef] px-2.5 py-1 text-xs font-medium text-[#49644e]">
                      {listing.availability}
                    </span>
                  </div>

                  <p className="line-clamp-2 px-4 pb-3 text-sm leading-5 text-[#718076]">{listing.description}</p>

                  <div className="flex gap-2 border-t border-[#edf1ed] p-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(listing)}
                      disabled={isBusy}
                      className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#dce6dc] px-3 py-2 text-sm font-semibold text-[#45644a] transition hover:bg-[#f5f8f5] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Pencil aria-hidden="true" size={15} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing.id)}
                      disabled={isBusy}
                      className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#f0d8d8] px-3 py-2 text-sm font-semibold text-[#a14444] transition hover:bg-[#fff5f5] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {operation === "deleting" ? (
                        <LoaderCircle aria-hidden="true" size={15} className="animate-spin" />
                      ) : (
                        <Trash2 aria-hidden="true" size={15} />
                      )}
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default ListTool;
