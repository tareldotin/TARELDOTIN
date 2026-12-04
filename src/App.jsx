import useProducts from "./hooks/useProducts";
import { useEffect, useState } from "react";
import { products } from "./data/products";
import "./App.css";

const WHATSAPP = "918848595792";

const slides = [
  {
    eyebrow: "THE NEW COLLECTION",
    title: "STYLE THAT\nSPEAKS.",
    description: "Discover a new expression of everyday fashion.",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1800",
    button: "Explore Collection"
  },
  {
    eyebrow: "MEN'S COLLECTION",
    title: "LESS BUT\nBETTER.",
    description: "Everyday essentials. Elevated design.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1800",
    button: "Shop Men"
  },
  {
    eyebrow: "WOMEN'S COLLECTION",
    title: "OWN YOUR\nMOMENT.",
    description: "Modern silhouettes for your own expression.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800",
    button: "Shop Women"
  },
  {
    eyebrow: "KIDS COLLECTION",
    title: "LITTLE\nSTATEMENTS.",
    description: "Comfort, creativity and everyday happiness.",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=1800",
    button: "Shop Kids"
  }
];

function whatsappLink(product, size, color) {
  const message = product
    ? `Hello TARELDOTIN! I am interested in ${product.name}. Price: ₹${product.price}. Size: ${size || "Please guide me"}. Colour: ${color || "Please guide me"}. Please share more details.`
    : "Hello TARELDOTIN! I would like to enquire about your collection.";

  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

function ProductCard({ product, onView }) {
  return (
    <article className="product-card">
      <div className="product-image" onClick={() => onView(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.trending && <span className="product-tag">TRENDING</span>}
        <button className="quick-view" onClick={(e) => {
          e.stopPropagation();
          onView(product);
        }}>
          QUICK VIEW +
        </button>
      </div>
      <div className="product-info">
        <div>
          <p className="product-category">{product.category}</p>
          <h3>{product.name}</h3>
        </div>
        <strong>₹{product.price.toLocaleString("en-IN")}</strong>
      </div>
      <button className="card-shop" onClick={() => onView(product)}>
        VIEW PRODUCT ↗
      </button>
    </article>
  );
}

function App() {
  const [products, setProducts] = useProducts();
  const [slide, setSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % slides.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedProduct ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProduct]);

  const filteredProducts = products.filter((product) =>
    activeCategory === "All" || product.category === activeCategory
  );

  const featuredProducts = products.filter((p) => p.featured);
  const trendingProducts = products.filter((p) => p.trending);

  function openProduct(product) {
    setSelectedProduct(product);
    setSelectedSize("");
    setSelectedColor("");
  }

  function closeProduct() {
    setSelectedProduct(null);
  }

  function showCategory(category) {
    setActiveCategory(category);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  }

  const currentSlide = slides[slide];

  return (
    <main>
      {/* NAVIGATION */}
      <header className="navbar">
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </button>

        <a href="#home" className="logo">TARELDOTIN<span>.</span></a>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>HOME</a>
          <a href="#featured" onClick={() => setMenuOpen(false)}>FEATURED</a>
          <a href="#shop" onClick={() => setMenuOpen(false)}>SHOP</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>CONTACT</a>
        </nav>

        <a className="nav-enquiry" href={`https://wa.me/${WHATSAPP}?text=Hello%20TARELDOTIN`}>
          ENQUIRE ↗
        </a>
      </header>

      {/* 1. HERO SLIDER */}
      <section className="hero" id="home">
        <div className="hero-image" key={slide}>
          <img src={currentSlide.image} alt="TARELDOTIN fashion collection" />
        </div>

        <div className="hero-overlay"></div>

        <div className="hero-content" key={`content-${slide}`}>
          <p className="eyebrow">{currentSlide.eyebrow}</p>
          <h1>{currentSlide.title}</h1>
          <p className="hero-description">{currentSlide.description}</p>
          <button
            className="primary-btn"
            onClick={() => showCategory(
              slide === 1 ? "Men" : slide === 2 ? "Women" : slide === 3 ? "Kids" : "All"
            )}
          >
            {currentSlide.button} ↗
          </button>
        </div>

        <div className="slider-controls">
          <span>0{slide + 1}</span>
          <div className="slider-dots">
            {slides.map((item, index) => (
              <button
                key={index}
                className={slide === index ? "active" : ""}
                onClick={() => setSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
          <span>04</span>
          <button className="slider-next" onClick={() => setSlide((slide + 1) % 4)}>
            →
          </button>
        </div>
      </section>

      {/* 2. COLLECTION CATEGORIES */}
      <section className="categories section-padding">
        <div className="section-heading">
          <p className="eyebrow">EXPLORE TARELDOTIN</p>
          <h2>Made for every expression.</h2>
        </div>

        <div className="category-grid">
          {[
            { name: "Men", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900" },
            { name: "Women", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900" },
            { name: "Kids", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=900" }
          ].map((cat) => (
            <button className="category-card" key={cat.name} onClick={() => showCategory(cat.name)}>
              <img src={cat.image} alt={`${cat.name} fashion`} loading="lazy" />
              <span className="category-overlay">
                <span>{cat.name.toUpperCase()}</span>
                <span>EXPLORE ↗</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="featured section-padding" id="featured">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">HANDPICKED FOR YOU</p>
            <h2>Featured collection.</h2>
          </div>
          <a href="#shop" className="text-link">VIEW ALL PRODUCTS ↗</a>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onView={openProduct} />
          ))}
        </div>
      </section>

      {/* 4. TRENDING BANNER */}
      <section className="trending-banner">
        <img
          src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1800"
          alt="Trending fashion"
          loading="lazy"
        />
        <div className="trending-content">
          <p className="eyebrow">THE CURRENT EDIT</p>
          <h2>Find your<br />own trend.</h2>
          <a href="#shop" className="light-btn">DISCOVER NOW ↗</a>
        </div>
      </section>

      {/* 5. SHOP / PRODUCT CATALOG */}
      <section className="shop-section section-padding" id="shop">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">THE TARELDOTIN COLLECTION</p>
            <h2>Explore our pieces.</h2>
          </div>
          <span className="product-count">{filteredProducts.length} PRODUCTS</span>
        </div>

        <div className="filter-buttons">
          {["All", "Men", "Women", "Kids"].map((category) => (
            <button
              key={category}
              className={activeCategory === category ? "filter-active" : ""}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onView={openProduct} />
          ))}
        </div>
      </section>

      {/* 6. CUSTOMIZATION */}
      <section className="custom-section">
        <div>
          <p className="eyebrow">MAKE IT YOURS</p>
          <h2>Your style.<br />Your choice.</h2>
          <p>Have something unique in mind? Talk to us about customisation and personalised fashion.</p>
          <a
            href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hello TARELDOTIN! I am interested in customisation. Please share the details.")}`}
            target="_blank"
            rel="noreferrer"
            className="primary-btn"
          >
            CUSTOMISE WITH US ↗
          </a>
        </div>
        <img
          src="https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=1200"
          alt="Fashion customisation"
          loading="lazy"
        />
      </section>

      {/* ABOUT */}
      <section className="about-section section-padding" id="about">
        <p className="eyebrow">OUR STORY</p>
        <h2>More than fashion.<br />A way of expressing yourself.</h2>
        <div className="about-text">
          <p>
            TARELDOTIN is built around a simple idea — fashion should feel
            personal, comfortable and true to who you are.
          </p>
          <p>
            With 2.5 years of successfully growing our journey, we continue
            to focus on thoughtful style, quality and meaningful connections
            with our customers.
          </p>
          <p>
            Founded by <strong>Jibin Yesudasan</strong>, TARELDOTIN is a
            brand shaped by passion, creativity and a vision for everyday fashion.
          </p>
        </div>
        <p className="founder-signature">Jibin Yesudasan <span>— Founder, TARELDOTIN</span></p>
      </section>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="footer-top">
          <div className="footer-brand">
            <h2>TARELDOTIN<span>.</span></h2>
            <p>Modern fashion. Personal expression.</p>
          </div>

          <div className="footer-column">
            <h4>EXPLORE</h4>
            <a href="#home">Home</a>
            <a href="#featured">Featured</a>
            <a href="#shop">Shop All</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-column">
            <h4>COLLECTIONS</h4>
            <a href="#shop" onClick={() => setActiveCategory("Men")}>Men</a>
            <a href="#shop" onClick={() => setActiveCategory("Women")}>Women</a>
            <a href="#shop" onClick={() => setActiveCategory("Kids")}>Kids</a>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Customisation</a>
          </div>

          <div className="footer-column">
            <h4>CONTACT</h4>
            <a href="mailto:tareldotin@gmail.com">tareldotin@gmail.com</a>
            <a href="tel:+918848595792">+91 88485 95792</a>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
          </div>
        </div>

        <div className="footer-legal">
          <div>
            <a href="#terms">Terms & Conditions</a>
            <a href="#privacy">Privacy Policy</a>
          </div>
          <p>© {new Date().getFullYear()} TARELDOTIN. All rights reserved.</p>
        </div>

        <div className="legal-content" id="terms">
          <h4>TERMS & CONDITIONS</h4>
          <p>Product prices, availability and descriptions may change without prior notice. Customers can contact us through WhatsApp for product orders, customisation and order-related enquiries. Orders are subject to confirmation by TARELDOTIN.</p>
        </div>

        <div className="legal-content" id="privacy">
          <h4>PRIVACY POLICY</h4>
          <p>We use information voluntarily shared by customers, such as their name, contact details and order preferences, only to respond to enquiries and coordinate orders. We do not sell personal information. Contact us for privacy-related questions.</p>
        </div>
      </footer>

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div className="modal-backdrop" onClick={closeProduct}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeProduct}>✕</button>

            <div className="modal-image">
              <img src={selectedProduct.image} alt={selectedProduct.name} />
            </div>

            <div className="modal-details">
              <p className="eyebrow">{selectedProduct.category} COLLECTION</p>
              <h2>{selectedProduct.name}</h2>
              <h3>₹{selectedProduct.price.toLocaleString("en-IN")}</h3>
              <p>{selectedProduct.description}</p>

              <div className="option-group">
                <strong>SELECT SIZE</strong>
                <div className="option-buttons">
                  {selectedProduct.sizes.map((size) => (
                    <button
                      key={size}
                      className={selectedSize === size ? "option-selected" : ""}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-group">
                <strong>SELECT COLOUR</strong>
                <div className="option-buttons">
                  {selectedProduct.colors.map((color) => (
                    <button
                      key={color}
                      className={selectedColor === color ? "option-selected" : ""}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <a
                className="whatsapp-order"
                href={whatsappLink(selectedProduct, selectedSize, selectedColor)}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  if (!selectedSize || !selectedColor) {
                    e.preventDefault();
                    alert("Please select your size and colour first.");
                  }
                }}
              >
                SHOP NOW VIA WHATSAPP ↗
              </a>

              <p className="modal-note">Order enquiries are handled directly through WhatsApp.</p>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING WHATSAPP */}
      <a
        className="floating-whatsapp"
        href={`https://wa.me/${WHATSAPP}?text=Hello%20TARELDOTIN!`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
      >
        WA
      </a>
    </main>
  );
}

export default App;
