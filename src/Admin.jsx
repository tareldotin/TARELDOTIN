
import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import useProducts from "./hooks/useProducts";
import "./Admin.css";

const emptyForm = {
  name: "",
  category: "Men",
  price: "",
  description: "",
  sizes: "S, M, L, XL",
  colors: "Black, White",
  image: "",
  featured: false,
  trending: false
};

export default function Admin() {
  const [products, setProducts] = useProducts();

  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authChecking, setAuthChecking] = useState(true);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  // CHECK ADMIN SESSION
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session check failed:", error);
      }

      setLoggedIn(!!data?.session);
      setAuthChecking(false);
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setLoggedIn(!!session);
        setAuthChecking(false);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // IMAGE PREVIEW
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // FILTER PRODUCTS
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = (product.name || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || product.category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const featuredCount = products.filter((p) => p.featured).length;
  const trendingCount = products.filter((p) => p.trending).length;

  // LOGIN
  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");

    const email = e.currentTarget.elements.email.value.trim();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setLoginError("Login failed: " + error.message);
      return;
    }

    setPassword("");
  }

  // LOGOUT
  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed: " + error.message);
      return;
    }

    setLoggedIn(false);
    setPassword("");
    setShowForm(false);
  }

  // UPDATE FORM FIELDS
  function updateField(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  // OPEN ADD FORM
  function openAddForm() {
    setSelectedFile(null);
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // OPEN EDIT FORM
  function openEditForm(product) {
    setSelectedFile(null);

    setForm({
      name: product.name || "",
      category: product.category || "Men",
      price: String(product.price || ""),
      description: product.description || "",
      sizes: (product.sizes || []).join(", "),
      colors: (product.colors || []).join(", "),
      image: product.image || "",
      featured: !!product.featured,
      trending: !!product.trending
    });

    setEditingId(product.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // DELETE PRODUCT
  async function deleteProduct(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );

      alert("Product deleted successfully!");
    } catch (error) {
      alert("Delete failed: " + error.message);
    }
  }

  // SAVE PRODUCT
  async function saveProduct(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.description.trim()) {
      alert("Please enter product name and description.");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      alert("Enter a valid product price.");
      return;
    }

    const sizes = form.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const colors = form.colors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    if (!sizes.length || !colors.length) {
      alert("Add at least one size and one colour.");
      return;
    }

    if (!selectedFile && !form.image) {
      alert("Please upload a product image.");
      return;
    }

    setUploading(true);

    try {
      let imageUrl = form.image;

      if (selectedFile) {
        const extension = selectedFile.name
          .split(".")
          .pop()
          .toLowerCase();

        const filePath = `products/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(filePath, selectedFile, {
            cacheControl: "3600",
            contentType: selectedFile.type,
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("products")
          .getPublicUrl(filePath);

        imageUrl = data.publicUrl;
      }

      const newProduct = {
        id: editingId ?? Date.now(),
        name: form.name.trim(),
        category: form.category,
        price,
        description: form.description.trim(),
        sizes,
        colors,
        image: imageUrl,
        featured: form.featured,
        trending: form.trending
      };

      await setProducts((previous) =>
        editingId !== null
          ? previous.map((p) =>
              p.id === editingId ? newProduct : p
            )
          : [...previous, newProduct]
      );

      setForm(emptyForm);
      setSelectedFile(null);
      setEditingId(null);
      setShowForm(false);

      alert("Product saved successfully!");
    } catch (error) {
      console.error("Product save failed:", error);
      alert("Save failed: " + error.message);
    } finally {
      setUploading(false);
    }
  }

  // SESSION LOADING
  if (authChecking) {
    return (
      <div className="admin-login">
        Checking admin session...
      </div>
    );
  }

  // LOGIN SCREEN
  
  // LOGIN SCREEN
  if (!loggedIn) {
    return (
      <div className="admin-login">
        <form onSubmit={handleLogin} className="login-box">

          <a href="/" className="admin-logo">
            TARELDOTIN<span>.</span>
          </a>

          <p className="admin-eyebrow">
            YOUR BRAND. YOUR CONTROL.
          </p>

          <h1>Welcome back.</h1>

          <p className="login-description">
            Sign in to manage your TARELDOTIN collection.
          </p>

          <label>ADMIN EMAIL</label>
          <input
            type="email"
            name="email"
            placeholder="Enter admin email"
            required
          />

          <label>ADMIN PASSWORD</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />

          {loginError && (
            <p className="login-error">{loginError}</p>
          )}

          <button type="submit" className="admin-primary">
            LOGIN →
          </button>

          <a href="/" className="back-store">
            ← BACK TO STORE
          </a>

        </form>
      </div>
    );
  }


  // ADMIN DASHBOARD
  return (
    <div className="admin-layout">

      <header className="admin-header">
        <a href="/" className="admin-logo">
          TARELDOTIN<span>.</span>
        </a>

        <div className="admin-header-right">
          <span>ADMIN PANEL</span>
          <button onClick={logout}>LOG OUT ↗</button>
        </div>
      </header>

      <div className="admin-container">

        <div className="admin-welcome">
          <div>
            <p className="admin-eyebrow">YOUR BRAND. YOUR CONTROL.</p>
            <h1>Dashboard.</h1>
            <p>Manage your TARELDOTIN product collection.</p>
          </div>

          <button className="admin-primary" onClick={openAddForm}>
            + ADD NEW PRODUCT
          </button>
        </div>

        {/* STATISTICS */}

        <div className="admin-stats">
          <div className="stat-card">
            <span>TOTAL PRODUCTS</span>
            <strong>{products.length}</strong>
          </div>

          <div className="stat-card">
            <span>FEATURED PRODUCTS</span>
            <strong>{featuredCount}</strong>
          </div>

          <div className="stat-card">
            <span>TRENDING PRODUCTS</span>
            <strong>{trendingCount}</strong>
          </div>
        </div>

        {/* PRODUCT FORM */}

        {showForm && (
          <section className="admin-form-section">

            <div className="admin-form-heading">
              <div>
                <p className="admin-eyebrow">PRODUCT MANAGEMENT</p>
                <h2>
                  {editingId !== null ? "Edit Product" : "Add New Product"}
                </h2>
              </div>

              <button
                type="button"
                className="admin-close"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={saveProduct} className="product-form">

              {/* PRODUCT IMAGE */}

              <div className="form-field">
                <label>PRODUCT IMAGE *</label>

                <label className="upload-box">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      if (
                        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
                      ) {
                        alert("Please select JPG, PNG or WEBP image.");
                        e.target.value = "";
                        return;
                      }

                      if (file.size > 6 * 1024 * 1024) {
                        alert("Image must be smaller than 6 MB.");
                        e.target.value = "";
                        return;
                      }

                      setSelectedFile(file);
                    }}
                  />

                  <span className="upload-icon">↑</span>
                  <strong>CLICK TO UPLOAD IMAGE</strong>
                  <small>JPG, PNG or WEBP · Maximum 6 MB</small>
                </label>

                {(previewUrl || form.image) && (
                  <div className="image-preview">
                    <p>PRODUCT IMAGE PREVIEW</p>

                    <img
                      src={previewUrl || form.image}
                      alt="Product preview"
                    />

                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => {
                        setSelectedFile(null);
                        setForm((previous) => ({
                          ...previous,
                          image: ""
                        }));
                      }}
                    >
                      REMOVE IMAGE
                    </button>
                  </div>
                )}
              </div>

              {/* PRODUCT NAME - THIS FIELD WAS MISSING */}

              <div className="form-field">
                <label>PRODUCT NAME *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Classic Olive Shirt"
                  required
                />
              </div>

              {/* CATEGORY AND PRICE */}

              <div className="form-row">
                <div className="form-field">
                  <label>CATEGORY *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>PRICE (₹) *</label>
                  <input
                    name="price"
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={updateField}
                    placeholder="1499"
                    required
                  />
                </div>
              </div>

              {/* DESCRIPTION */}

              <div className="form-field">
                <label>DESCRIPTION *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Write your product description..."
                  rows="4"
                  required
                />
              </div>

              {/* SIZES */}

              <div className="form-field">
                <label>AVAILABLE SIZES *</label>
                <input
                  name="sizes"
                  value={form.sizes}
                  onChange={updateField}
                  placeholder="S, M, L, XL, XXL"
                  required
                />
                <small>Separate each size with a comma.</small>
              </div>

              {/* COLOURS */}

              <div className="form-field">
                <label>AVAILABLE COLOURS *</label>
                <input
                  name="colors"
                  value={form.colors}
                  onChange={updateField}
                  placeholder="Black, White, Olive"
                  required
                />
                <small>Separate each colour with a comma.</small>
              </div>

              {/* CHECKBOXES */}

              <div className="admin-checkboxes">
                <label>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={updateField}
                  />
                  Featured Product
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="trending"
                    checked={form.trending}
                    onChange={updateField}
                  />
                  Trending Product
                </label>
              </div>

              {/* BUTTONS */}

              <div className="form-actions">
                <button
                  type="submit"
                  className="admin-primary"
                  disabled={uploading}
                >
                  {uploading
                    ? "UPLOADING IMAGE..."
                    : editingId !== null
                      ? "SAVE CHANGES →"
                      : "ADD PRODUCT →"}
                </button>

                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => setShowForm(false)}
                >
                  CANCEL
                </button>
              </div>

            </form>
          </section>
        )}

        {/* PRODUCT LIST */}

        <section className="admin-products">

          <div className="admin-list-heading">
            <div>
              <p className="admin-eyebrow">YOUR COLLECTION</p>
              <h2>All Products</h2>
            </div>

            <span>{filteredProducts.length} ITEMS</span>
          </div>

          <div className="admin-filters">
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
            </select>
          </div>

          <div className="admin-product-list">

            {filteredProducts.length === 0 && (
              <p className="empty-products">No products found.</p>
            )}

            {filteredProducts.map((product) => (
              <article className="admin-product-row" key={product.id}>

                <img src={product.image} alt={product.name} />

                <div className="admin-product-details">
                  <h3>{product.name}</h3>

                  <p>
                    {product.category} · ₹
                    {Number(product.price).toLocaleString("en-IN")}
                  </p>

                  <small>
                    Sizes: {(product.sizes || []).join(", ")}
                    {" · "}
                    Colours: {(product.colors || []).join(", ")}
                  </small>

                  <div className="admin-tags">
                    {product.featured && <span>FEATURED</span>}
                    {product.trending && <span>TRENDING</span>}
                  </div>
                </div>

                <div className="admin-product-actions">
                  <button onClick={() => openEditForm(product)}>
                    EDIT
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteProduct(product.id)}
                  >
                    DELETE
                  </button>
                </div>

              </article>
            ))}

          </div>
        </section>

        {/* FOOTER */}

        <div className="admin-footer">
          <a href="/">← VIEW LIVE STORE</a>
          <p>© {new Date().getFullYear()} TARELDOTIN ADMIN</p>
        </div>

      </div>
    </div>
  );
}
