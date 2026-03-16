import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduct, getProductImages, deleteProduct, updateProduct, getCategories, uploadProductImage } from "../api/products";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./ProductDetail.css";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isLoggedIn, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedToCart, setAddedToCart] = useState(false);
  const [showGuestMsg, setShowGuestMsg] = useState(false);

  // Edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [newImages, setNewImages] = useState([]); // new images to upload { file, preview }
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Delete confirm modal
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { fetchProduct(); }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const [prod, allImages, cats] = await Promise.all([
        getProduct(id),
        getProductImages(),
        getCategories(),
      ]);
      setProduct(prod);
      setCategories(cats);
      setEditData({
        title: prod.title,
        description: prod.description,
        price: prod.price,
        category: prod.category,
      });
      const productImages = allImages.filter(
        (img) => img.product === prod.url || img.product?.includes(`/${prod.id}/`)
      );
      setImages(productImages);
    } catch {
      setError("Product not found.");
    }
    setLoading(false);
  };

  // Is the logged-in user the owner of this product?
  const isOwner = isLoggedIn && user?.username === product?.owner;

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      setShowGuestMsg(true);
      setTimeout(() => {
        navigate("/login", { state: { message: "Please sign in to add items to your cart." } });
      }, 1500);
      return;
    }
    await addItem(product.url);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  const handleBuyNow = async () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { message: "Please sign in to buy items." } });
      return;
    }
    await addItem(product.url);
    navigate("/cart");
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter((f) => f.size <= 5 * 1024 * 1024);
    const newPreviews = validFiles.map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setNewImages((prev) => [...prev, ...newPreviews].slice(0, 6));
    e.target.value = "";
  };

  const removeNewImage = (index) => {
    setNewImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      await updateProduct(id, editData);
      for (const img of newImages) {
        try {
          const formData = new FormData();
          formData.append("image", img.file);
          formData.append("product", product.url);
          await uploadProductImage(formData);
        } catch (imgErr) { console.error("Image upload failed:", imgErr); }
      }
      setSaveMsg("success");
      setIsEditing(false);
      setNewImages([]);
      await fetchProduct();
    } catch {
      setSaveMsg("error");
    }
    setSaving(false);
    setTimeout(() => setSaveMsg(""), 4000);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(id);
      navigate("/profile");
    } catch {
      setShowDeleteConfirm(false);
      setDeleting(false);
    }
  };

  if (loading) return (
    <div className="pd-loading">
      <div className="pd-skeleton-img" />
      <div className="pd-skeleton-info">
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton-line" />)}
      </div>
    </div>
  );

  if (error) return <div className="pd-error">{error}</div>;
  if (!product) return null;

  const price = parseFloat(product.price).toFixed(2);
  const currentImage = images[selectedImage];

  return (
    <div className="pd-page">

      {/* Guest redirect banner */}
      {showGuestMsg && (
        <div className="pd-guest-banner">
          🔒 Please sign in to add items to your cart. Redirecting...
        </div>
      )}

      {/* Save feedback */}
      {saveMsg === "success" && (
        <div className="pd-toast pd-toast-success">✓ Product updated successfully!</div>
      )}
      {saveMsg === "error" && (
        <div className="pd-toast pd-toast-error">✗ Failed to update. Please try again.</div>
      )}

      <div className="pd-breadcrumb">
        <span onClick={() => navigate("/")} className="pd-bread-link">Home</span>
        <span className="pd-bread-sep">›</span>
        <span>{product.title}</span>
      </div>

      <div className="pd-container">

        {/* ── Left: Images ──────────────────── */}
        <div className="pd-images">
          {images.length > 1 && (
            <div className="pd-thumbs">
              {images.map((img, i) => (
                <button key={img.id}
                  className={`pd-thumb ${i === selectedImage ? "active" : ""}`}
                  onClick={() => setSelectedImage(i)}>
                  <img src={img.image} alt="" />
                </button>
              ))}
            </div>
          )}
          <div className="pd-main-img">
            {newImages.length > 0 ? (
              <img src={newImages[0].preview} alt="preview" />
            ) : currentImage ? (
            
              <img src={currentImage.image} alt={product.title} />
            ) : (
              <div className="pd-no-img">
                <span>📷</span>
                <p>No Image</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Middle: Info or Edit ───────────── */}
        <div className="pd-info">
          {isEditing ? (
            <div className="pd-edit-form">
              <h2 className="pd-edit-heading">✏️ Edit Your Product</h2>

              <div className="edit-field">
                <label>Title</label>
                <input name="title" value={editData.title} onChange={handleEditChange} className="edit-input" />
              </div>

              <div className="edit-field">
                <label>Description</label>
                <textarea name="description" value={editData.description} onChange={handleEditChange} className="edit-textarea" rows={4} />
              </div>

              <div className="edit-row">
                <div className="edit-field">
                  <label>Price ($)</label>
                  <input name="price" type="number" step="0.01" value={editData.price} onChange={handleEditChange} className="edit-input" />
                </div>
                <div className="edit-field">
                  <label>Category</label>
                  <select name="category" value={editData.category} onChange={handleEditChange} className="edit-input">
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.url}>{cat.category}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="edit-field">
                <label>Add More Images <span style={{fontSize:"12px",color:"#888",fontWeight:400}}>(existing images are kept)</span></label>
                <label className="edit-img-label">
                  <span>📷 Choose Images</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageChange} hidden />
                </label>
                {newImages.length > 0 && (
                  <div className="edit-new-images">
                    {newImages.map((img, i) => (
                      <div key={i} className="edit-new-img-item">
                        <img src={img.preview} alt={`new ${i+1}`} />
                        <button type="button" className="edit-new-img-remove" onClick={() => removeNewImage(i)}>✕</button>
                      </div>
                    ))}
                  </div>
                )}
                {newImages.length > 0 && (
                  <span style={{fontSize:"12px",color:"#067d62",fontWeight:600}}>✓ {newImages.length} new image{newImages.length!==1?"s":""} ready to upload</span>
                )}
              </div>

              <div className="edit-actions">
                <button className="edit-save-btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button className="edit-cancel-btn" onClick={() => { setIsEditing(false); setNewImages([]); }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Owner badge + action buttons */}
              {isOwner && (
                <div className="pd-owner-bar">
                  <span className="pd-owner-badge">Your Listing</span>
                  <div className="pd-owner-btns">
                    <button className="pd-edit-btn" onClick={() => setIsEditing(true)}>
                      ✏️ Edit Product
                    </button>
                    <button className="pd-delete-btn" onClick={() => setShowDeleteConfirm(true)}>
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              )}

              <h1 className="pd-title">{product.title}</h1>
              <p className="pd-seller">by <span className="pd-link">{product.owner}</span></p>

              <div className="pd-divider" />

              <div className="pd-rating">
                <span className="pd-stars">★★★★☆</span>
                <span className="pd-link pd-review-count">128 ratings</span>
              </div>

              <div className="pd-divider" />

              <div className="pd-price-row">
                <span className="pd-price-label">Price:</span>
                <span className="pd-price"><sup>$</sup>{price}</span>
              </div>

              <div className="pd-delivery">
                FREE delivery <strong>tomorrow</strong>. Order within 6 hours.
              </div>

              <div className="pd-divider" />

              <div className="pd-description">
                <h3>About this item</h3>
                <p>{product.description}</p>
              </div>
            </>
          )}
        </div>

        {/* ── Right: Buy box ─────────────────── */}
        {!isOwner && !isEditing && (
          <div className="pd-buy-box">
            <div className="buy-box-price"><sup>$</sup>{price}</div>
            <p className="buy-box-delivery">FREE delivery <strong>tomorrow</strong></p>
            <div className="buy-box-stock"><span className="in-stock">In Stock</span></div>

            <div className="buy-box-qty">
              <label>Qty:</label>
              <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <button className={`buy-btn atc-btn ${addedToCart ? "added" : ""}`} onClick={handleAddToCart}>
              {addedToCart ? "✓ Added to Cart" : "Add to Cart"}
            </button>

            <button className="buy-btn buy-now-btn" onClick={handleBuyNow}>
              Buy Now
            </button>

            {!isLoggedIn && (
              <div className="buy-box-guest">
                <span
                  className="pd-link"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate("/login", { state: { message: "Sign in for faster checkout and to track orders." } })}
                >
                  Sign in
                </span>{" "}for faster checkout
              </div>
            )}

            <div className="buy-box-meta">
              <p><strong>Sold by:</strong> {product.owner}</p>
              <p><strong>Returns:</strong> Eligible within 30 days</p>
            </div>
          </div>
        )}

        {/* Owner right panel */}
        {isOwner && !isEditing && (
          <div className="pd-buy-box pd-owner-panel">
            <div className="owner-panel-icon">🏪</div>
            <h3 className="owner-panel-title">You are selling this</h3>
            <p className="owner-panel-price">Listed at <strong>${price}</strong></p>
            <p className="owner-panel-sub">Manage your listing below or visit your profile.</p>
            <button className="owner-panel-edit" onClick={() => setIsEditing(true)}>✏️ Edit Product</button>
            <button className="owner-panel-profile" onClick={() => navigate("/profile")}>👤 Go to My Profile</button>
            <button className="owner-panel-delete" onClick={() => setShowDeleteConfirm(true)}>🗑️ Delete Product</button>
          </div>
        )}
      </div>

      {/* ── Delete Confirm Modal ───────────── */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">🗑️</div>
            <h3 className="modal-title">Delete Product?</h3>
            <p className="modal-sub">
              Are you sure you want to permanently delete <strong>"{product.title}"</strong>?
              This cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="modal-delete-btn" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Deleting..." : "Yes, Delete It"}
              </button>
              <button className="modal-cancel-btn" onClick={() => setShowDeleteConfirm(false)}>
                Keep Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;