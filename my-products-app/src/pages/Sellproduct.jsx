import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories, createProduct, uploadProductImage } from "../api/products";
import { useAuth } from "../context/AuthContext";
import "./Sellproduct.css";

const CATEGORY_ICONS = {
  "Electronics": "⚡", "Computers & Laptops": "💻", "Mobile Phones & Accessories": "📱",
  "Cameras & Photography": "📷", "TV & Home Theater": "📺", "Audio & Headphones": "🎧",
  "Video Games & Consoles": "🎮", "Smart Home Devices": "🏠", "Wearable Technology": "⌚",
  "Printers & Ink": "🖨️", "Men's Clothing": "👔", "Women's Clothing": "👗",
  "Kids' Clothing": "🧒", "Shoes & Footwear": "👟", "Watches": "⌚",
  "Jewelry & Accessories": "💍", "Bags & Luggage": "👜", "Sunglasses & Eyewear": "🕶️",
  "Home & Kitchen": "🏡", "Furniture": "🛋️", "Bedding & Bath": "🛁",
  "Garden & Outdoor": "🌿", "Kitchen Appliances": "🍳", "Home Décor": "🖼️",
  "Lighting": "💡", "Storage & Organization": "📦", "Sports & Outdoors": "⚽",
  "Exercise & Fitness": "🏋️", "Cycling": "🚴", "Camping & Hiking": "⛺",
  "Water Sports": "🏊", "Team Sports": "🏆", "Books": "📚", "Textbooks": "📖",
  "Music CDs & Vinyl": "🎵", "Movies & TV Shows": "🎬", "Automotive Parts": "🚗",
  "Car Electronics": "🔌", "Motorcycle Accessories": "🏍️", "Tools & Equipment": "🔧",
  "Health & Personal Care": "💊", "Beauty & Skincare": "💄", "Hair Care": "💇",
  "Vitamins & Supplements": "🌿", "Medical Supplies": "🏥", "Baby Products": "👶",
  "Toys & Games": "🧸", "Kids' Books": "📗", "Educational Supplies": "✏️",
  "Grocery & Gourmet Food": "🛒", "Snacks & Beverages": "🍿", "Organic & Natural Foods": "🥦",
  "Office Products": "🖊️", "School Supplies": "🎒", "Arts & Crafts": "🎨",
  "Pet Supplies": "🐾", "Dog Supplies": "🐶", "Cat Supplies": "🐱",
  "Tools & Home Improvement": "🔨", "Hardware": "🔩", "Electrical": "⚡",
  "Plumbing": "🚿", "Handmade Products": "🤝", "Collectibles & Fine Art": "🎭",
  "Musical Instruments": "🎸", "Software": "💾", "Gift Cards": "🎁",
};

const CATEGORY_GROUPS = {
  "Electronics": ["Electronics","Computers & Laptops","Mobile Phones & Accessories","Cameras & Photography","TV & Home Theater","Audio & Headphones","Video Games & Consoles","Smart Home Devices","Wearable Technology","Printers & Ink"],
  "Fashion": ["Men's Clothing","Women's Clothing","Kids' Clothing","Shoes & Footwear","Watches","Jewelry & Accessories","Bags & Luggage","Sunglasses & Eyewear"],
  "Home & Kitchen": ["Home & Kitchen","Furniture","Bedding & Bath","Garden & Outdoor","Kitchen Appliances","Home Décor","Lighting","Storage & Organization"],
  "Sports & Outdoors": ["Sports & Outdoors","Exercise & Fitness","Cycling","Camping & Hiking","Water Sports","Team Sports"],
  "Books & Media": ["Books","Textbooks","Music CDs & Vinyl","Movies & TV Shows"],
  "Automotive": ["Automotive Parts","Car Electronics","Motorcycle Accessories","Tools & Equipment"],
  "Health & Beauty": ["Health & Personal Care","Beauty & Skincare","Hair Care","Vitamins & Supplements","Medical Supplies"],
  "Baby & Kids": ["Baby Products","Toys & Games","Kids' Books","Educational Supplies"],
  "Food & Grocery": ["Grocery & Gourmet Food","Snacks & Beverages","Organic & Natural Foods"],
  "Office & School": ["Office Products","School Supplies","Arts & Crafts"],
  "Pet Supplies": ["Pet Supplies","Dog Supplies","Cat Supplies"],
  "Tools & Hardware": ["Tools & Home Improvement","Hardware","Electrical","Plumbing"],
  "Other": ["Handmade Products","Collectibles & Fine Art","Musical Instruments","Software","Gift Cards"],
};

const MAX_IMAGES = 6; // maximum images allowed per product

const Sellproduct = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ title: "", description: "", price: "", category: "" });

  // ── Multiple images state ──────────────────────────────────
  // Each item: { file: File, preview: string (object URL) }
  const [imageFiles, setImageFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(""); // e.g. "Uploading image 2 of 4..."
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);

  const selectedCatName = categories.find((c) => c.url === formData.category)?.category || "";

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login", { state: { message: "Sign in to start selling." } });
      return;
    }
    loadCategories();
  }, []);

  // Cleanup object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      imageFiles.forEach((img) => URL.revokeObjectURL(img.preview));
    };
  }, [imageFiles]);

  const loadCategories = async () => {
    try {
      const cats = await getCategories();
      setCategories(cats);
      if (cats.length > 0) setFormData((prev) => ({ ...prev, category: cats[0].url }));
    } catch { console.error("Failed to load categories"); }
  };

  const catNameToUrl = {};
  categories.forEach((c) => { catNameToUrl[c.category] = c.url; });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  // ── Handle multiple image selection ───────────────────────
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files); // convert FileList to array
    addImages(files);
    // Reset input so same file can be re-selected if removed
    e.target.value = "";
  };

  const addImages = (files) => {
    const remaining = MAX_IMAGES - imageFiles.length;
    if (remaining <= 0) {
      setErrors((prev) => ({ ...prev, image: `Maximum ${MAX_IMAGES} images allowed.` }));
      return;
    }

    const toAdd = files.slice(0, remaining); // only take as many as allowed
    const oversized = toAdd.filter((f) => f.size > 5 * 1024 * 1024);

    if (oversized.length > 0) {
      setErrors((prev) => ({ ...prev, image: "Each image must be under 5MB." }));
      return;
    }

    const newImages = toAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImageFiles((prev) => [...prev, ...newImages]);
    setErrors((prev) => ({ ...prev, image: "" }));

    if (files.length > remaining) {
      setErrors((prev) => ({ ...prev, image: `Only ${remaining} more image(s) allowed. First ${remaining} were added.` }));
    }
  };

  // ── Drag and drop ──────────────────────────────────────────
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    if (files.length > 0) addImages(files);
  };

  // ── Remove a specific image from the list ─────────────────
  const removeImage = (index) => {
    setImageFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview); // free memory
      return prev.filter((_, i) => i !== index);
    });
  };

  // ── Reorder images (drag to reorder) ──────────────────────
  const moveImage = (from, to) => {
    setImageFiles((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(from, 1);
      updated.splice(to, 0, moved);
      return updated;
    });
  };

  const validate = () => {
    const e = {};
    if (!formData.title.trim())    e.title = "Title is required.";
    if (formData.title.length > 100) e.title = "Title must be under 100 characters.";
    if (!formData.description.trim()) e.description = "Description is required.";
    if (!formData.price)           e.price = "Price is required.";
    if (isNaN(formData.price) || parseFloat(formData.price) <= 0) e.price = "Enter a valid price.";
    if (!formData.category)        e.category = "Please select a category.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }

    setLoading(true);
    setUploadProgress("");

    // ── STEP 1: Create the product ─────────────────────────
    let newProduct = null;
    try {
      newProduct = await createProduct({
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price).toFixed(2),
        category: formData.category,
      });
    } catch (err) {
      const data = err.response?.data;
      setErrors({
        submit: data?.category?.[0] || data?.title?.[0] || data?.detail || "Failed to create product.",
      });
      setLoading(false);
      return;
    }

    // ── STEP 2: Upload each image one by one ───────────────
    // We upload them sequentially so we can show progress
    if (imageFiles.length > 0 && newProduct) {
      for (let i = 0; i < imageFiles.length; i++) {
        setUploadProgress(`Uploading image ${i + 1} of ${imageFiles.length}...`);
        try {
          const imgFormData = new FormData();
          imgFormData.append("image", imageFiles[i].file);
          imgFormData.append("product", newProduct.url);
          await uploadProductImage(imgFormData);
        } catch (imgErr) {
          console.error(`Image ${i + 1} upload failed:`, imgErr.response?.data || imgErr.message);
          // Continue uploading remaining images even if one fails
        }
      }
    }

    setUploadProgress("");
    setStep(2);
    setLoading(false);
  };

  const resetForm = () => {
    imageFiles.forEach((img) => URL.revokeObjectURL(img.preview));
    setStep(1);
    setFormData({ title: "", description: "", price: "", category: categories[0]?.url || "" });
    setImageFiles([]);
    setErrors({});
    setUploadProgress("");
  };

  // ── Success screen ─────────────────────────────────────────
  if (step === 2) {
    return (
      <div className="sell-success">
        <div className="sell-success-box">
          <div className="sell-success-icon">🎉</div>
          <h2>Product Listed!</h2>
          <p>
            <strong>"{formData.title}"</strong> is now live with{" "}
            <strong>{imageFiles.length > 0 ? imageFiles.length : "no"} image{imageFiles.length !== 1 ? "s" : ""}</strong>.
            Other users can find and buy it.
          </p>
          <div className="sell-success-btns">
            <button onClick={() => navigate("/profile")} className="sell-btn-primary">👤 View on My Profile</button>
            <button onClick={resetForm} className="sell-btn-secondary">+ List Another Product</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main form ──────────────────────────────────────────────
  return (
    <div className="sell-page">
      <div className="sell-container">
        <div className="sell-header">
          <h1 className="sell-title">List a Product for Sale</h1>
          <p className="sell-sub">Fill in the details below. Add up to {MAX_IMAGES} images to attract more buyers.</p>
        </div>

        <div className="sell-layout">
          <form onSubmit={handleSubmit} className="sell-form">

            {errors.submit && <div className="sell-error-banner">⚠ {errors.submit}</div>}

            {/* Title */}
            <div className={`sell-field ${errors.title ? "has-error" : ""}`}>
              <label>Product Title <span className="required">*</span></label>
              <input name="title" value={formData.title} onChange={handleChange} placeholder="e.g. iPhone 15 Pro Max 256GB" maxLength={100} />
              {errors.title ? <span className="field-error">{errors.title}</span> : <span className="field-hint">{formData.title.length}/100</span>}
            </div>

            {/* Description */}
            <div className={`sell-field ${errors.description ? "has-error" : ""}`}>
              <label>Description <span className="required">*</span></label>
              <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe your product — condition, features, what's included..." rows={4} maxLength={200} />
              {errors.description ? <span className="field-error">{errors.description}</span> : <span className="field-hint">{formData.description.length}/200</span>}
            </div>

            {/* Price + Category */}
            <div className="sell-row">
              <div className={`sell-field ${errors.price ? "has-error" : ""}`}>
                <label>Price (USD) <span className="required">*</span></label>
                <div className="price-input-wrap">
                  <span className="price-symbol">$</span>
                  <input name="price" type="number" step="0.01" min="0.01" value={formData.price} onChange={handleChange} placeholder="0.00" />
                </div>
                {errors.price && <span className="field-error">{errors.price}</span>}
              </div>

              <div className={`sell-field ${errors.category ? "has-error" : ""}`}>
                <label>Category <span className="required">*</span></label>
                <div className="category-select-wrap">
                  <span className="category-icon-prefix">{CATEGORY_ICONS[selectedCatName] || "🏷️"}</span>
                  <select name="category" value={formData.category} onChange={handleChange} className="category-select">
                    <option value="">— Select a category —</option>
                    {Object.entries(CATEGORY_GROUPS).map(([groupName, catNames]) => {
                      const groupCats = catNames.map((name) => ({ name, url: catNameToUrl[name] })).filter((c) => c.url);
                      if (groupCats.length === 0) return null;
                      return (
                        <optgroup key={groupName} label={`── ${groupName} ──`}>
                          {groupCats.map(({ name, url }) => (
                            <option key={url} value={url}>{CATEGORY_ICONS[name] || "•"} {name}</option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                </div>
                {errors.category && <span className="field-error">{errors.category}</span>}
              </div>
            </div>

            {/* ── Multiple Images Upload ─────────────────── */}
            <div className="sell-field">
              <label>
                Product Images <span className="optional">(up to {MAX_IMAGES} images)</span>
              </label>

              {/* Drop zone — only show if under limit */}
              {imageFiles.length < MAX_IMAGES && (
                <div
                  className={`image-drop-zone ${imageFiles.length > 0 ? "has-images" : ""}`}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => document.getElementById("img-input").click()}
                >
                  <div className="drop-zone-content">
                    <span className="drop-icon">📷</span>
                    <p className="drop-text">
                      Drag & drop or <span className="drop-link">click to browse</span>
                    </p>
                    <p className="drop-hint">
                      PNG, JPG, WEBP — max 5MB each · {imageFiles.length}/{MAX_IMAGES} added
                    </p>
                  </div>
                  <input
                    id="img-input" type="file" accept="image/*"
                    multiple  
                    onChange={handleImageChange} hidden
                  />
                </div>
              )}

              {/* Image previews grid */}
              {imageFiles.length > 0 && (
                <div className="multi-image-grid">
                  {imageFiles.map((img, index) => (
                    <div key={index} className="multi-image-item">
                      {/* First image badge */}
                      {index === 0 && (
                        <span className="main-image-badge">Main</span>
                      )}
                      <img src={img.preview} alt={`Product ${index + 1}`} className="multi-image-preview" />

                      {/* Image controls */}
                      <div className="multi-image-controls">
                        {/* Move left */}
                        {index > 0 && (
                          <button type="button" className="img-ctrl-btn" onClick={() => moveImage(index, index - 1)} title="Move left">‹</button>
                        )}
                        {/* Remove */}
                        <button type="button" className="img-ctrl-btn img-ctrl-remove" onClick={() => removeImage(index)} title="Remove">✕</button>
                        {/* Move right */}
                        {index < imageFiles.length - 1 && (
                          <button type="button" className="img-ctrl-btn" onClick={() => moveImage(index, index + 1)} title="Move right">›</button>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Add more button if under limit */}
                  {imageFiles.length < MAX_IMAGES && (
                    <div className="multi-image-add" onClick={() => document.getElementById("img-input").click()}>
                      <span>+</span>
                      <span className="add-more-text">Add more</span>
                    </div>
                  )}
                </div>
              )}

              {errors.image && <span className="field-error">{errors.image}</span>}

              <span className="field-hint">
                First image is the main image shown on the homepage. Drag ‹ › to reorder.
              </span>
            </div>

            {/* Submit */}
            <button type="submit" className="sell-submit-btn" disabled={loading}>
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner" />
                  {uploadProgress || "Creating product..."}
                </span>
              ) : (
                `🚀 Publish Product${imageFiles.length > 0 ? ` with ${imageFiles.length} image${imageFiles.length !== 1 ? "s" : ""}` : ""}`
              )}
            </button>
          </form>

          {/* Live preview */}
          <div className="sell-preview">
            <h3 className="preview-title">Live Preview</h3>
            <div className="preview-card">
              <div className="preview-img-wrap">
                {imageFiles.length > 0 ? (
                  <img src={imageFiles[0].preview} alt="preview" className="preview-img" />
                ) : (
                  <div className="preview-no-img">{CATEGORY_ICONS[selectedCatName] || "📷"}</div>
                )}
              </div>
              {imageFiles.length > 1 && (
                <div className="preview-img-count">+{imageFiles.length - 1} more photo{imageFiles.length > 2 ? "s" : ""}</div>
              )}
              <div className="preview-body">
                <p className="preview-name">{formData.title || "Product Title"}</p>
                {selectedCatName && <p className="preview-category">{CATEGORY_ICONS[selectedCatName]} {selectedCatName}</p>}
                <div className="preview-stars">★★★★☆ <span>128</span></div>
                <p className="preview-price">{formData.price ? `$${parseFloat(formData.price).toFixed(2)}` : "$0.00"}</p>
                <p className="preview-delivery">FREE delivery tomorrow</p>
              </div>
              <button className="preview-atc" type="button">Add to Cart</button>
            </div>
            <p className="preview-note">This is how buyers see your product.</p>

            <div className="sell-tips">
              <h4 className="tips-title">📸 Photo Tips</h4>
              <ul className="tips-list">
                <li>Add 3–6 photos for best results</li>
                <li>First photo = main image on homepage</li>
                <li>Use bright, clear lighting</li>
                <li>Show different angles of the product</li>
                <li>Include any accessories or extras</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sellproduct;