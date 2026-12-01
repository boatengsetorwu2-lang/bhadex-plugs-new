
const products = [
  {
    name: "Netflix",
    logo: "https://cdn.simpleicons.org/netflix/E50914",
    category: "Entertainment",
    prices: [35, 90, 170],
    description: "Browse Netflix subscription options for streaming movies, TV series and Netflix Originals. Explore available package durations at BHADEX PLUGS and review the plan details before continuing.",
    benefits: ["Access to movies and TV series", "Netflix Original productions", "Downloads where supported", "Streaming quality based on your plan"]
  },
  {
    name: "YouTube Premium",
    logo: "https://cdn.simpleicons.org/youtube/FF0000",
    category: "Entertainment",
    prices: [20, 55, 100],
    description: "Explore YouTube Premium options with features such as ad-free viewing, background play and offline downloads where supported. Compare the available subscription durations at BHADEX PLUGS.",
    benefits: ["Ad-free YouTube viewing", "Background play", "Offline downloads", "YouTube Music Premium benefits"]
  },
  {
    name: "Spotify Premium",
    logo: "https://cdn.simpleicons.org/spotify/1DB954",
    category: "Entertainment",
    prices: [18, 50, 95],
    description: "Discover Spotify Premium options for ad-free music listening, offline playback and on-demand music features. Compare available durations and choose the package that suits your listening needs.",
    benefits: ["Ad-free music listening", "Offline listening", "On-demand song selection", "Higher audio quality options"]
  },
  {
    name: "Canva Pro",
    logo: "https://www.google.com/s2/favicons?domain=canva.com&sz=128",
    category: "Productivity",
    prices: [25, 70, 135],
    description: "Explore Canva Pro for graphic design, presentations, social media content and other creative projects. Depending on plan availability, premium tools may include templates, design assets and background editing features.",
    benefits: ["Premium templates", "Background remover", "Premium photos and graphics", "Design resizing tools", "AI design features"]
  },
  {
    name: "ChatGPT Plus",
    logo: "https://www.google.com/s2/favicons?domain=openai.com&sz=128",
    category: "Productivity",
    prices: [45],
    description: "Explore ChatGPT Plus, a paid ChatGPT plan that offers expanded access to selected AI tools and higher usage limits than the free plan. Available features and limits may change over time.",
    benefits: ["Access to advanced AI capabilities", "Higher usage limits", "Image generation", "Document and file analysis", "Advanced research tools"]
  },
  {
    name: "Microsoft 365",
    logo: "https://www.google.com/s2/favicons?domain=microsoft.com&sz=128",
    category: "Productivity",
    prices: [30, 85, 160],
    description: "Explore Microsoft 365 options for productivity with applications such as Word, Excel and PowerPoint, plus OneDrive cloud storage and collaboration features depending on the selected plan.",
    benefits: ["Word, Excel and PowerPoint features", "OneDrive cloud storage", "File syncing", "Collaboration tools"]
  },
  {
    name: "Disney+",
    logo: "https://www.google.com/s2/favicons?domain=disneyplus.com&sz=128",
    category: "Entertainment",
    prices: [25, 70, 135],
    description: "Browse Disney+ subscription options for films and series from Disney, Pixar, Marvel and Star Wars, with catalogue availability depending on your country and the current service plan.",
    benefits: ["Disney movies and series", "Marvel entertainment", "Star Wars content", "Pixar movies", "Downloads where supported"]
  },
  {
    name: "Prime Video",
    logo: "https://www.google.com/s2/favicons?domain=primevideo.com&sz=128",
    category: "Entertainment",
    prices: [20, 55, 105],
    description: "Discover Prime Video options for watching movies, television series and Amazon Original productions. Available titles, streaming features and downloads depend on region and plan conditions.",
    benefits: ["Movies and TV shows", "Amazon Original productions", "Supported high-quality streaming", "Downloads where supported"]
  },
  {
    name: "Telegram Premium",
    logo: "https://cdn.simpleicons.org/telegram/26A5E4",
    category: "Social",
    prices: [20, 55, 105],
    description: "Explore Telegram Premium options for extra messaging features, including larger upload limits, faster downloads, premium stickers and additional account features.",
    benefits: ["Faster downloads", "Increased upload limits", "Premium stickers and reactions", "Premium profile badge", "Voice-to-text features", "Additional chat features"]
  },
  {
    name: "Google One",
    logo: "https://cdn.simpleicons.org/googleone/4285F4",
    category: "Cloud",
    prices: [15, 40, 75],
    description: "Compare Google One storage options for additional space across Google Drive, Gmail and Google Photos, with plan benefits and family-sharing availability depending on the selected package.",
    benefits: ["More Google storage", "Store photos and videos", "Additional Gmail storage", "Device backups", "Eligible family sharing"]
  }
];

const packageNames = ["1 Month", "3 Months", "1 Year"];

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("search");

let activeCategory = "All";
let productAvailability = Object.create(null);
let productReviews = [];

const RECENT_STORAGE_KEY = "bhadexRecentlyViewed";
const MAX_RECENT_PRODUCTS = 6;
const SEARCH_HISTORY_KEY = "bhadexSearchHistory";
const MAX_SEARCH_HISTORY = 6;
let productSortMode = "recommended";
function getSearchHistory(){
  try{
    const value=JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY)||"[]");
    return Array.isArray(value)?value.filter(item=>typeof item==="string").slice(0,MAX_SEARCH_HISTORY):[];
  }catch{return [];}
}
function saveSearchHistory(term){
  const query=String(term||"").trim().slice(0,80);
  if(query.length<2)return;
  const next=[query,...getSearchHistory().filter(item=>item.toLowerCase()!==query.toLowerCase())].slice(0,MAX_SEARCH_HISTORY);
  try{localStorage.setItem(SEARCH_HISTORY_KEY,JSON.stringify(next));}catch{}
  renderSearchHistory();
}
function renderSearchHistory(){
  const panel=document.getElementById("searchHistoryPanel");
  const items=document.getElementById("searchHistoryItems");
  if(!panel||!items)return;
  const history=getSearchHistory();panel.hidden=!history.length;items.replaceChildren();
  history.forEach(query=>{
    const button=document.createElement("button");button.type="button";button.textContent=query;
    button.addEventListener("click",()=>{if(searchInput)searchInput.value=query;renderProducts();});
    items.appendChild(button);
  });
}


// PREMIUM DARK THEME STYLING
const premiumStyles = document.createElement("style");

premiumStyles.textContent = `
  .price-filter-controls{display:flex;align-items:end;gap:10px;flex-wrap:wrap;margin-top:14px}
  .price-filter-controls label{display:flex;flex-direction:column;gap:6px;color:#ddd;font-size:12px}
  .price-filter-controls input{width:125px;max-width:38vw;background:#151515;color:#fff;border:1px solid #555;border-radius:8px;padding:10px}
  .price-filter-controls button{background:#242424;color:#fff;border:1px solid #555;border-radius:8px;padding:10px 12px;cursor:pointer}
  #priceFilterMessage{font-size:11px;margin:7px 0 0}
  @media(max-width:420px){.price-filter-controls{gap:7px}.price-filter-controls input{width:105px;padding:9px}.price-filter-controls button{padding:9px}}
  .store-extra-controls{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:14px}
  .store-extra-controls label{display:flex;align-items:center;gap:8px;color:#ddd;font-size:13px}
  .store-extra-controls select{background:#151515;color:#fff;border:1px solid #555;border-radius:8px;padding:10px;max-width:100%}
  .search-history-panel{margin-top:12px;padding:12px;background:#111;border:1px solid #292929;border-radius:10px}
  .search-history-panel>div:first-child{display:flex;justify-content:space-between;align-items:center;gap:10px;color:#ddd;font-size:13px}
  .search-history-panel button{background:transparent;color:#ff7379;border:0;cursor:pointer}
  .search-history-items{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .search-history-items button{padding:7px 10px;border:1px solid #444;border-radius:18px;color:#eee;background:#1b1b1b}
  .product-logo {
    width: 64px;
    height: 64px;
    margin: 18px 0 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.14);
    border-radius: 16px;
    background: #181818;
  }

  .product-logo img {
    display: block;
    width: 42px;
    height: 42px;
    object-fit: contain;
  }

  .product-logo .logo-fallback {
    display: none;
    width: 100%;
    height: 100%;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 20px;
    font-weight: 700;
  }

  .product-logo .logo-fallback.is-visible {
    display: flex;
  }

  .inventory-status {
    display: inline-flex;
    align-items: center;
    margin-top: 8px;
    padding: 5px 9px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  .inventory-status.available { color: #8ee6a0; background: rgba(46,160,67,0.14); }
  .inventory-status.out-of-stock { color: #ff9a9a; background: rgba(229,9,20,0.16); }
  .buy-btn:disabled { opacity: 0.55; cursor: not-allowed; }

  .wishlist-btn {
    width: 100%;
    margin-top: 10px;
    padding: 11px 13px;
    background: #171717;
    color: #fff;
    border: 1px solid #555;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
  }
  .wishlist-btn:hover, .wishlist-btn.saved {
    border-color: #e50914;
    color: #ff7379;
    background: rgba(229,9,20,.12);
  }
  .wishlist-btn:disabled { opacity: .65; cursor: wait; }

  .product-rating {
    margin: 8px 0 12px;
    color: #ffd166;
    font-size: 13px;
    font-weight: 700;
  }
  .product-rating span { color: #aaa; font-weight: 400; margin-left: 5px; }
  .public-review {
    padding: 14px 0;
    border-top: 1px solid rgba(255,255,255,.12);
  }
  .public-review strong { color: #fff; }
  .public-review .review-stars { color: #ffd166; letter-spacing: 2px; margin: 5px 0; }
  .public-review p { color: #ccc; line-height: 1.6; overflow-wrap: anywhere; }
  .public-review small { color: #999; }
  .package-select {
    width: 100%;
    background: #151515 !important;
    color: #ffffff !important;
    border: 1px solid #e50914 !important;
    border-radius: 8px;
    padding: 13px;
    outline: none;
    cursor: pointer;
    color-scheme: dark;
  }

  .package-select option {
    background: #151515 !important;
    color: #ffffff !important;
  }

  .package-select:focus {
    border-color: #ff3038 !important;
    box-shadow: 0 0 10px rgba(229, 9, 20, 0.3);
  }

  .details-btn,
  .buy-btn {
    background: #1b1b1b !important;
    color: #ffffff !important;
    border: 1px solid #e50914 !important;
    border-radius: 8px;
    transition: all 0.25s ease;
    cursor: pointer;
  }

  .details-btn:hover,
  .buy-btn:hover {
    background: #e50914 !important;
    color: #ffffff !important;
    box-shadow: 0 0 14px rgba(229, 9, 20, 0.35);
    transform: translateY(-2px);
  }

  /* PRODUCT MODAL */
  .product-modal {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0,0,0,0.85);
    align-items: center;
    justify-content: center;
    padding: 20px;
    overflow-y: auto;
  }

  .product-modal.active {
    display: flex;
  }

  .product-modal-content {
    position: relative;
    width: 100%;
    max-width: 480px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 30px;
    background: #111111;
    color: #ffffff;
    border: 1px solid rgba(229,9,20,0.45);
    border-radius: 18px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.6);
  }

  .modal-close {
    position: absolute;
    top: 12px;
    right: 16px;
    background: transparent;
    color: white;
    border: none;
    font-size: 30px;
    cursor: pointer;
  }

  .modal-product-logo {
    width: 70px;
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 15px;
    background: #1c1c1c;
    border-radius: 15px;
  }

  .modal-product-logo img {
    width: 45px;
    height: 45px;
    object-fit: contain;
  }

  .modal-benefits {
    line-height: 1.9;
    padding-left: 22px;
  }

  .modal-package-area {
    margin: 20px 0;
  }

  .modal-package-area label {
    display: block;
    margin-bottom: 10px;
  }

  #modalCheckout {
    width: 100%;
    padding: 13px;
  }

  body.modal-open {
    overflow: hidden;
  }

  /* PREMIUM CHECKOUT POPUP */
  .checkout-modal {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 10001;
    background: rgba(0,0,0,0.88);
    backdrop-filter: blur(9px);
    align-items: center;
    justify-content: center;
    padding: 18px;
    overflow-y: auto;
  }

  .checkout-modal.active {
    display: flex;
  }

  .checkout-box {
    position: relative;
    width: 100%;
    max-width: 440px;
    padding: 34px 28px;
    background: linear-gradient(145deg, #191919, #090909);
    border: 1px solid rgba(229,9,20,0.5);
    border-radius: 20px;
    box-shadow: 0 25px 80px rgba(0,0,0,0.75);
    color: #fff;
    animation: checkoutAppear 0.25s ease;
  }

  @keyframes checkoutAppear {
    from {
      opacity: 0;
      transform: translateY(15px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .checkout-close {
    position: absolute;
    top: 14px;
    right: 17px;
    border: none;
    background: transparent;
    color: #aaa;
    font-size: 27px;
    cursor: pointer;
  }

  .checkout-close:hover {
    color: #fff;
  }

  .checkout-brand {
    text-align: center;
    margin-bottom: 25px;
  }

  .checkout-brand-mark {
    width: 55px;
    height: 55px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 13px;
    border-radius: 15px;
    background: #e50914;
    color: #fff;
    font-size: 25px;
    font-weight: 900;
    box-shadow: 0 0 25px rgba(229,9,20,0.3);
  }

  .checkout-brand h2 {
    margin: 0;
    font-size: 22px;
    letter-spacing: 1.5px;
  }

  .checkout-brand p {
    margin: 7px 0 0;
    color: #999;
    font-size: 11px;
    letter-spacing: 2px;
  }

  .checkout-heading {
    margin-bottom: 18px;
  }

  .checkout-heading h3 {
    margin: 0 0 7px;
    font-size: 21px;
  }

  .checkout-heading p {
    margin: 0;
    color: #aaa;
    font-size: 13px;
    line-height: 1.6;
  }

  .checkout-summary {
    padding: 17px;
    margin-bottom: 22px;
    background: #202020;
    border: 1px solid #333;
    border-radius: 12px;
  }

  .checkout-summary-label {
    color: #999;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .checkout-summary-product {
    margin: 7px 0;
    font-size: 17px;
    font-weight: 700;
  }

  .checkout-summary-duration {
    color: #aaa;
    font-size: 13px;
  }

  .checkout-summary-price {
    display: block;
    margin-top: 13px;
    padding-top: 13px;
    border-top: 1px solid #383838;
    color: #ff343c;
    font-size: 23px;
    font-weight: 800;
  }

  .checkout-field label {
    display: block;
    margin-bottom: 9px;
    color: #eee;
    font-size: 13px;
    font-weight: 600;
  }

  .checkout-field input {
    width: 100%;
    box-sizing: border-box;
    padding: 15px;
    background: #101010;
    border: 1px solid #444;
    border-radius: 9px;
    color: white;
    font-size: 14px;
    outline: none;
    transition: border 0.2s ease, box-shadow 0.2s ease;
  }

  .checkout-field input:focus {
    border-color: #e50914;
    box-shadow: 0 0 0 3px rgba(229,9,20,0.12);
  }

  .checkout-field input::placeholder {
    color: #777;
  }

  .checkout-error {
    display: none;
    margin: 12px 0 0;
    color: #ff555d;
    font-size: 12px;
    line-height: 1.5;
  }

  .checkout-error.visible {
    display: block;
  }

  .checkout-submit {
    width: 100%;
    margin-top: 20px;
    padding: 15px;
    border: 1px solid #e50914;
    border-radius: 9px;
    background: #e50914;
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: 0.2s ease;
  }

  .checkout-submit:hover {
    background: #bd000a;
    box-shadow: 0 0 20px rgba(229,9,20,0.25);
  }

  .checkout-submit:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .checkout-secure-note {
    margin: 17px 0 0;
    color: #888;
    font-size: 11px;
    line-height: 1.6;
    text-align: center;
  }

  /* RECENTLY VIEWED */
  .recently-viewed-section {
    margin: 25px 0 30px;
    padding: 22px;
    background: #111;
    border: 1px solid #292929;
    border-radius: 14px;
  }

  .recently-viewed-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
  }

  .recently-viewed-header h2 {
    margin: 0;
    color: #fff;
    font-size: 20px;
  }

  .recently-viewed-header p {
    margin: 5px 0 0;
    color: #999;
    font-size: 12px;
  }

  .clear-recent-btn {
    padding: 9px 13px;
    background: #1b1b1b;
    color: #ff555d;
    border: 1px solid #66252a;
    border-radius: 7px;
    cursor: pointer;
    font-size: 12px;
  }

  .clear-recent-btn:hover {
    background: #e50914;
    color: #fff;
  }

  .recently-viewed-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
    gap: 12px;
  }

  .recent-product-card {
    padding: 14px;
    background: #191919;
    border: 1px solid #303030;
    border-radius: 10px;
    text-align: center;
  }

  .recent-product-card img {
    width: 38px;
    height: 38px;
    object-fit: contain;
    margin-bottom: 9px;
  }

  .recent-product-card h3 {
    margin: 0 0 10px;
    color: #fff;
    font-size: 13px;
  }

  .recent-product-card button {
    width: 100%;
    padding: 9px;
    background: #222;
    color: #fff;
    border: 1px solid #e50914;
    border-radius: 7px;
    cursor: pointer;
    font-size: 12px;
  }

  .recent-product-card button:hover {
    background: #e50914;
  }

  .recent-empty {
    color: #999;
    font-size: 13px;
    padding: 8px 0;
  }

  @media (max-width: 500px) {
    .product-modal-content {
      padding: 24px 18px;
    }

    .checkout-box {
      padding: 30px 20px;
    }

    .recently-viewed-section {
      padding: 15px;
    }

    .recently-viewed-header {
      align-items: flex-start;
    }

    .recently-viewed-header h2 {
      font-size: 17px;
    }

    .recently-viewed-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
`;

document.head.appendChild(premiumStyles);

// ESCAPE HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return entities[character];
  });
}

// RECENTLY VIEWED STORAGE
function getRecentlyViewed() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(RECENT_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    return saved
      .filter(name => products.some(product => product.name === name))
      .slice(0, MAX_RECENT_PRODUCTS);
  } catch (error) {
    console.error("Could not load recently viewed products:", error);
    return [];
  }
}

// SAVE A RECENTLY VIEWED PRODUCT
function addRecentlyViewed(product) {
  if (!product) return;

  try {
    let recent = getRecentlyViewed();

    recent = recent.filter(name => name !== product.name);
    recent.unshift(product.name);
    recent = recent.slice(0, MAX_RECENT_PRODUCTS);

    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recent));

    renderRecentlyViewed();
  } catch (error) {
    console.error("Could not save recently viewed product:", error);
  }
}

// CREATE RECENTLY VIEWED SECTION
function createRecentlyViewedSection() {
  if (!productGrid) return;

  if (document.getElementById("recentlyViewedSection")) return;

  const section = document.createElement("section");

  section.id = "recentlyViewedSection";
  section.className = "recently-viewed-section";

  section.innerHTML = `
    <div class="recently-viewed-header">
      <div>
        <h2>Recently Viewed</h2>
        <p>Quickly return to subscriptions you viewed</p>
      </div>

      <button
        type="button"
        class="clear-recent-btn"
        id="clearRecentlyViewed"
      >
        Clear History
      </button>
    </div>

    <div
      class="recently-viewed-grid"
      id="recentlyViewedGrid"
    ></div>
  `;

  productGrid.parentNode.insertBefore(section, productGrid);

  document.getElementById("clearRecentlyViewed")
    .addEventListener("click", clearRecentlyViewed);
}

// DISPLAY RECENTLY VIEWED PRODUCTS
function renderRecentlyViewed() {
  if (!productGrid) return;

  createRecentlyViewedSection();

  const recentGrid = document.getElementById("recentlyViewedGrid");

  if (!recentGrid) return;

  const recentNames = getRecentlyViewed();

  if (recentNames.length === 0) {
    recentGrid.innerHTML = `
      <p class="recent-empty">
        Products you view will appear here.
      </p>
    `;
    return;
  }

  const recentProducts = recentNames
    .map(name => products.find(product => product.name === name))
    .filter(Boolean);

  recentGrid.innerHTML = recentProducts.map(product => `
    <div class="recent-product-card">
      <img
        src="${escapeHTML(product.logo)}"
        alt="${escapeHTML(product.name)} logo"
      >

      <h3>${escapeHTML(product.name)}</h3>

      <button
        type="button"
        data-recent-product="${escapeHTML(product.name)}"
      >
        View Again
      </button>
    </div>
  `).join("");

  recentGrid.querySelectorAll("[data-recent-product]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(
        item => item.name === button.dataset.recentProduct
      );

      if (product) openProductModal(product);
    });
  });
}

// CLEAR RECENTLY VIEWED HISTORY
function clearRecentlyViewed() {
  try {
    localStorage.removeItem(RECENT_STORAGE_KEY);
    renderRecentlyViewed();
    document.getElementById("personalizedRecommendations")?.remove();
    initializePersonalizedRecommendations();
  } catch (error) {
    console.error("Could not clear recently viewed products:", error);
  }
}

// CREATE PRODUCT DETAILS MODAL
let productModalReturnFocus = null;

function createProductModal() {
  if (document.getElementById("productModal")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div id="productModal" class="product-modal" role="dialog" aria-modal="true" aria-labelledby="modalProductName">
      <div class="product-modal-content">
        <button type="button" class="modal-close" id="closeProductModal" aria-label="Close product details">&times;</button>
        <div id="modalProductContent"></div>
      </div>
    </div>
  `);

  document.getElementById("closeProductModal")
    .addEventListener("click", closeProductModal);

  document.getElementById("productModal")
    .addEventListener("click", event => {
      if (event.target.id === "productModal") closeProductModal();
    });

  document.getElementById("productModal")
    .addEventListener("keydown", event => {
      const modal = document.getElementById("productModal");
      if (event.key === "Escape") {
        event.preventDefault();
        closeProductModal();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...modal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
}

// OPEN PRODUCT DETAILS
function openProductModal(product) {
  productModalReturnFocus = document.activeElement;
  createProductModal();

  // Record this product in Recently Viewed
  addRecentlyViewed(product);

  const content = document.getElementById("modalProductContent");
  const isAvailable = productAvailability[product.name] !== false;

  const benefits = product.benefits.map(benefit =>
    `<li>${escapeHTML(benefit)}</li>`
  ).join("");

  const packages = product.prices.map((price, index) =>
    `<option value="${index}" data-ghs="${price}">${packageNames[index]} - GH₵${price}</option>`
  ).join("");

  content.innerHTML = `
    <div class="modal-product-logo">
      <img src="${escapeHTML(product.logo)}" alt="${escapeHTML(product.name)} logo" loading="lazy" decoding="async">
    </div>

    <span class="product-category">${escapeHTML(product.category)}</span>
    <h2 id="modalProductName">${escapeHTML(product.name)}</h2>
    <p class="modal-description">${escapeHTML(product.description)}</p>
    <p class="inventory-status ${isAvailable ? "available" : "out-of-stock"}">${isAvailable ? "Available" : "Out of Stock"}</p>

    <h4>What's included</h4>
    <ul class="modal-benefits">${benefits}</ul>

    <div class="modal-package-area">
      <label for="modalPackage">Choose subscription duration</label>
      <select id="modalPackage" class="package-select">${packages}</select>
      <p id="modalSelectedPrice" class="selected-package-price" aria-live="polite">Selected price: GH₵${Number(product.prices[0] || 0).toFixed(2)}</p>
    </div>

    <button type="button" id="modalCheckout" class="buy-btn" ${isAvailable ? "" : "disabled"}>
      ${isAvailable ? "Continue to Checkout" : "Out of Stock"}
    </button>

    <p class="product-note">
      Features depend on the official plan and account eligibility.
    </p>
  `;

  document.getElementById("modalPackage")
    .addEventListener("change", event => {
      const selectedPrice = Number(event.target.selectedOptions[0]?.dataset.ghs);
      const priceLabel = document.getElementById("modalSelectedPrice");
      if (priceLabel && Number.isFinite(selectedPrice)) {
        priceLabel.textContent = "Selected price: GH₵" + selectedPrice.toFixed(2);
      }
    });

  document.getElementById("modalCheckout")
    .addEventListener("click", () => {
      const packageIndex = Number(document.getElementById("modalPackage").value);
      closeProductModal();
      startCheckout(product.name, packageIndex);
    });

  document.getElementById("productModal").classList.add("active");
  document.body.classList.add("modal-open");
  document.getElementById("closeProductModal")?.focus();
}

// CLOSE PRODUCT DETAILS
function closeProductModal() {
  const modal = document.getElementById("productModal");

  if (modal) {
    modal.classList.remove("active");
    document.body.classList.remove("modal-open");
    if (productModalReturnFocus && typeof productModalReturnFocus.focus === "function") {
      productModalReturnFocus.focus();
      productModalReturnFocus = null;
    }
  }
}

// CREATE PREMIUM CHECKOUT MODAL
function createCheckoutModal() {
  if (document.getElementById("checkoutModal")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div
      id="checkoutModal"
      class="checkout-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkoutTitle"
    >
      <div class="checkout-box">

        <button
          type="button"
          class="checkout-close"
          id="closeCheckoutModal"
          aria-label="Close checkout"
        >&times;</button>

        <div class="checkout-brand">
          <div class="checkout-brand-mark">B</div>
          <h2>BHADEX PLUGS</h2>
          <p>DIGITAL ACCESS, ELEVATED</p>
        </div>

        <div class="checkout-heading">
          <h3 id="checkoutTitle">Complete Your Order</h3>
          <p>Enter your email address to continue to secure checkout.</p>
        </div>

        <div class="checkout-summary">
          <span class="checkout-summary-label">Your selection</span>
          <div class="checkout-summary-product" id="checkoutProductName"></div>
          <div class="checkout-summary-duration" id="checkoutDuration"></div>
          <span class="checkout-summary-price" id="checkoutPrice"></span>
        </div>

        <form id="checkoutForm">
          <div class="checkout-field">
            <label for="checkoutEmail">Email Address</label>
            <input type="email" id="checkoutEmail" placeholder="Enter your email address" autocomplete="email" required>
          </div>

          <div class="checkout-field">
            <label for="checkoutCouponCode">Coupon / Promo Code (optional)</label>
            <div style="display:flex;gap:8px;align-items:stretch;">
              <input type="text" id="checkoutCouponCode" maxlength="30" placeholder="Enter promo code" autocomplete="off" style="flex:1;min-width:0;">
              <button type="button" id="applyCheckoutCoupon" class="checkout-submit" style="width:auto;padding:0 14px;">Apply</button>
            </div>
            <small id="checkoutCouponMessage" style="display:block;color:#aaa;margin-top:7px;line-height:1.5;" aria-live="polite">Enter a valid promo code to check its discount.</small>
          </div>

          <div class="checkout-field">
            <label for="checkoutLoyaltyPoints">Redeem loyalty points (optional)</label>
            <input type="number" id="checkoutLoyaltyPoints" min="0" step="100" value="0" placeholder="Multiples of 100" disabled>
            <small id="checkoutLoyaltyInfo" style="display:block;color:#aaa;margin-top:7px;line-height:1.5;">Log in to your BHADEX PLUGS account to use points. 100 points = GH₵1. Test-mode only.</small>
            <small id="checkoutLoyaltyPreview" style="display:block;color:#8ee6a0;margin-top:6px;"></small>
          </div>

          <p id="checkoutError" class="checkout-error" role="alert"></p>

          <button type="submit" class="checkout-submit" id="checkoutSubmit">
            Continue to Payment
          </button>
        </form>

        <p class="checkout-secure-note">
          Your email will be used for your order confirmation and tracking.
          Payment processing is handled by Paystack.
        </p>

      </div>
    </div>
  `);

  document.getElementById("closeCheckoutModal")
    .addEventListener("click", closeCheckoutModal);

  document.getElementById("checkoutModal")
    .addEventListener("click", event => {
      if (event.target.id === "checkoutModal") {
        closeCheckoutModal();
      }
    });

  document.getElementById("checkoutForm")
    .addEventListener("submit", submitCheckout);

  document.getElementById("checkoutLoyaltyPoints")
    .addEventListener("input", updateLoyaltyPreview);

  document.getElementById("applyCheckoutCoupon")
    .addEventListener("click", applyCheckoutCoupon);

  document.getElementById("checkoutCouponCode")
    .addEventListener("input", () => {
      checkoutCouponCode = "";
      checkoutCouponDiscount = 0;
      document.getElementById("checkoutCouponMessage").textContent = "Apply the code to validate it.";
      document.getElementById("checkoutCouponMessage").style.color = "#aaa";
    });
}

async function loadCheckoutLoyalty() {
  const input = document.getElementById("checkoutLoyaltyPoints");
  const info = document.getElementById("checkoutLoyaltyInfo");
  if (!input || !info) return;
  try {
    const response = await fetch("/api/features/customer/rewards");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Log in to redeem points.");
    input.disabled = false;
    input.max = String(Math.floor(Number(data.points || 0) / 100) * 100);
    info.textContent = "Available: " + Number(data.points || 0).toLocaleString() + " points. 100 points = GH₵1. Points are deducted only after a successful test payment.";
    updateLoyaltyPreview();
  } catch {
    input.disabled = true;
    info.textContent = "Log in to your verified customer account and use your account email to redeem points. Test mode only.";
  }
}

function updateLoyaltyPreview() {
  const input = document.getElementById("checkoutLoyaltyPoints");
  const preview = document.getElementById("checkoutLoyaltyPreview");
  if (!input || !preview || !checkoutProduct || checkoutPackageIndex === null) return;
  const points = Number(input.value || 0);
  const price = checkoutProduct.prices[checkoutPackageIndex];
  if (!Number.isInteger(points) || points < 0 || points % 100 !== 0) { preview.textContent = "Use point amounts in multiples of 100."; return; }
  const discount = points / 100;
  if (discount > price - 1) { preview.textContent = "Keep at least GH₵1.00 payable."; return; }
  preview.textContent = points ? "Estimated points discount: GH₵" + discount.toFixed(2) + " | Estimated total: GH₵" + (price-discount).toFixed(2) : "No points discount applied.";
}
// CHECKOUT STATE
let checkoutProduct = null;
let checkoutPackageIndex = null;
let checkoutInProgress = false;
let checkoutCouponCode = "";
let checkoutCouponDiscount = 0;

// OPEN PREMIUM CHECKOUT
function startCheckout(productName, packageIndex) {
  const product = products.find(item => item.name === productName);

  if (!product || product.prices[packageIndex] === undefined) {
    alert("Please select a valid subscription.");
    return;
  }

  if (productAvailability[product.name] === false) {
    alert("This subscription is currently out of stock. Please check back later.");
    return;
  }

  createCheckoutModal();

  checkoutProduct = product;
  checkoutPackageIndex = packageIndex;
  checkoutInProgress = false;

  document.getElementById("checkoutProductName").textContent = product.name;
  document.getElementById("checkoutDuration").textContent = packageNames[packageIndex];
  document.getElementById("checkoutPrice").textContent =
    `GH₵${product.prices[packageIndex]}`;

  document.getElementById("checkoutEmail").value = "";
  checkoutCouponCode = "";
  checkoutCouponDiscount = 0;
  document.getElementById("checkoutCouponCode").value = "";
  document.getElementById("checkoutCouponMessage").textContent = "Enter a valid promo code to check its discount.";
  document.getElementById("checkoutCouponMessage").style.color = "#aaa";
  document.getElementById("checkoutLoyaltyPoints").value = "0";
  document.getElementById("checkoutLoyaltyPoints").disabled = true;
  document.getElementById("checkoutLoyaltyInfo").textContent = "Checking your account points...";
  document.getElementById("checkoutLoyaltyPreview").textContent = "";
  loadCheckoutLoyalty();
  document.getElementById("checkoutError").textContent = "";
  document.getElementById("checkoutError").classList.remove("visible");

  const submitButton = document.getElementById("checkoutSubmit");
  submitButton.disabled = false;
  submitButton.textContent = "Continue to Payment";

  document.getElementById("checkoutModal").classList.add("active");
  document.body.classList.add("modal-open");

  setTimeout(() => {
    document.getElementById("checkoutEmail").focus();
  }, 100);
}

// CLOSE PREMIUM CHECKOUT
function closeCheckoutModal() {
  if (checkoutInProgress) return;

  const modal = document.getElementById("checkoutModal");

  if (modal) {
    modal.classList.remove("active");
    document.body.classList.remove("modal-open");
  }
}

// APPLY AND VALIDATE COUPON
async function applyCheckoutCoupon() {
  const input = document.getElementById("checkoutCouponCode");
  const message = document.getElementById("checkoutCouponMessage");
  const button = document.getElementById("applyCheckoutCoupon");
  const code = input.value.trim().toUpperCase();

  if (!code) {
    checkoutCouponCode = "";
    checkoutCouponDiscount = 0;
    message.textContent = "Enter a coupon code first.";
    message.style.color = "#ff8585";
    return;
  }

  button.disabled = true;
  button.textContent = "Checking...";
  try {
    const response = await fetch("/api/features/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    const data = await response.json();
    if (!response.ok || !data.valid) throw new Error(data.error || "Coupon could not be applied.");

    checkoutCouponCode = data.code;
    checkoutCouponDiscount = Number(data.discountPercent || 0);
    input.value = checkoutCouponCode;
    message.textContent = checkoutCouponDiscount + "% discount applied. It will be checked again before payment.";
    message.style.color = "#8ee6a0";
  } catch (error) {
    checkoutCouponCode = "";
    checkoutCouponDiscount = 0;
    message.textContent = error.message || "Unable to validate coupon.";
    message.style.color = "#ff8585";
  } finally {
    button.disabled = false;
    button.textContent = "Apply";
  }
}

// SHOW CHECKOUT ERROR
function showCheckoutError(message) {
  const error = document.getElementById("checkoutError");
  error.textContent = message;
  error.classList.add("visible");
}

// SUBMIT CHECKOUT
async function submitCheckout(event) {
  event.preventDefault();

  if (checkoutInProgress || !checkoutProduct) return;

  const emailInput = document.getElementById("checkoutEmail");
  const email = emailInput.value.trim();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    showCheckoutError("Please enter a valid email address.");
    emailInput.focus();
    return;
  }

  const loyaltyInput = document.getElementById("checkoutLoyaltyPoints");
  const loyaltyPoints = Number(loyaltyInput?.value || 0);
  if (!Number.isInteger(loyaltyPoints) || loyaltyPoints < 0 ||
      (loyaltyPoints > 0 && (loyaltyPoints < 100 || loyaltyPoints % 100 !== 0))) {
    showCheckoutError("Enter points in multiples of 100.");
    return;
  }

  const submitButton = document.getElementById("checkoutSubmit");

  checkoutInProgress = true;
  submitButton.disabled = true;
  submitButton.textContent = "Preparing secure checkout...";

  document.getElementById("checkoutError").classList.remove("visible");

  try {
    const response = await fetch("/api/payments/initialize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        product: checkoutProduct.name,
        packageIndex: checkoutPackageIndex,
        email: email,
        couponCode: checkoutCouponCode,
        loyaltyPoints: loyaltyPoints
      })
    });

    const data = await response.json();

    if (!response.ok || !data.authorization_url) {
      throw new Error(
        data.error || "Could not start payment. Please try again."
      );
    }

    window.location.href = data.authorization_url;

  } catch (error) {
    console.error("Checkout error:", error);

    checkoutInProgress = false;
    submitButton.disabled = false;
    submitButton.textContent = "Continue to Payment";

    showCheckoutError(
      error.message || "Payment could not be started. Please try again."
    );
  }
}

// KEYBOARD SUPPORT
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeProductModal();
    closeCheckoutModal();
  }
});

function getProductRatingText(productName) {
  const matching = productReviews.filter(item => item.product === productName);
  if (!matching.length) return '☆☆☆☆☆ <span>No reviews yet</span>';
  const average = matching.reduce((sum, item) => sum + Number(item.rating || 0), 0) / matching.length;
  const rounded = Math.round(average);
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded) +
    ' <span>' + average.toFixed(1) + '/5 · ' + matching.length +
    (matching.length === 1 ? ' review' : ' reviews') + '</span>';
}

function renderPublicReviews() {
  const container = document.getElementById("publicReviewsList");
  if (!container) return;
  container.replaceChildren();
  if (!productReviews.length) {
    const empty = document.createElement("p");
    empty.textContent = "No approved reviews yet. Customer reviews will appear here after approval.";
    container.appendChild(empty);
    return;
  }
  productReviews.forEach(item => {
    const card = document.createElement("article");
    card.className = "public-review";
    const heading = document.createElement("strong");
    heading.textContent = item.product || "Subscription";
    const stars = document.createElement("div");
    stars.className = "review-stars";
    const rating = Math.max(1, Math.min(5, Number(item.rating) || 0));
    stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);
    const copy = document.createElement("p");
    copy.textContent = item.review || "";
    const verified = document.createElement("small");
    verified.className = "verified-review";
    verified.textContent = item.verified_purchase ? "✓ Verified purchase" : "Customer review";
    const date = document.createElement("small");
    date.textContent = item.created_at ? new Date(item.created_at).toLocaleDateString() : "";
    card.append(heading, stars, copy, verified, date);
    container.appendChild(card);
  });
}

async function loadPublicReviews() {
  try {
    const response = await fetch("/api/features/reviews", { cache: "no-store" });
    if (!response.ok) throw new Error("Reviews request failed.");
    const data = await response.json();
    productReviews = Array.isArray(data.reviews) ? data.reviews : [];
    renderPublicReviews();
    document.querySelectorAll("[data-rating-product]").forEach(element => {
      element.innerHTML = getProductRatingText(element.dataset.ratingProduct);
    });
  } catch (error) {
    const container = document.getElementById("publicReviewsList");
    if (container) container.textContent = "Customer reviews are temporarily unavailable.";
    console.warn("Public reviews could not be loaded:", error.message);
  }
}


/* SUBSCRIPTION COMPARISON */
function initializeSubscriptionCompare() {
  const choices = document.getElementById("compareChoices");
  const results = document.getElementById("compareResults");
  const message = document.getElementById("compareMessage");
  if (!choices || !results || !message) return;

  choices.innerHTML = products.map((product, index) => `
    <label class="compare-choice">
      <input type="checkbox" value="${escapeHTML(product.name)}" ${index < 2 ? "checked" : ""}>
      <span>${escapeHTML(product.name)}</span>
    </label>
  `).join("");

  function updateComparison() {
    const selected = Array.from(choices.querySelectorAll("input:checked"))
      .map(input => products.find(product => product.name === input.value))
      .filter(Boolean);
    choices.querySelectorAll("input").forEach(input => {
      input.disabled = !input.checked && selected.length >= 3;
    });

    if (selected.length < 2) {
      message.textContent = "Select at least two products to compare.";
      results.innerHTML = "";
      return;
    }
    message.textContent = selected.length + " products selected. Prices are shown in GH₵.";
    const headers = selected.map(product => `<th scope="col">${escapeHTML(product.name)}</th>`).join("");
    const rows = [
      ["Category", product => escapeHTML(product.category)],
      ["1 Month", product => product.prices[0] === undefined ? "Not offered" : "GH₵" + product.prices[0].toFixed(2)],
      ["3 Months", product => product.prices[1] === undefined ? "Not offered" : "GH₵" + product.prices[1].toFixed(2)],
      ["1 Year", product => product.prices[2] === undefined ? "Not offered" : "GH₵" + product.prices[2].toFixed(2)],
      ["Availability", product => productAvailability[product.name] === false ? "Out of stock" : "Available"]
    ];
    results.innerHTML = `
      <div class="compare-table-wrap"><table class="compare-table">
        <thead><tr><th scope="col">Plan details</th>${headers}</tr></thead>
        <tbody>${rows.map(([label, value]) => `<tr><th scope="row">${label}</th>${selected.map(product => `<td>${value(product)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <p class="compare-disclaimer">Prices and availability may change. Confirm the current selection in the marketplace before checkout.</p>
    `;
  }
  choices.addEventListener("change", updateComparison);
  updateComparison();
}

/* ON-DEVICE PRODUCT RECOMMENDATIONS */
async function initializePersonalizedRecommendations() {
  if (!productGrid || document.getElementById("personalizedRecommendations")) return;
  const section = document.createElement("section");
  section.id = "personalizedRecommendations";
  section.className = "recommendations-section";
  section.innerHTML = `
    <div class="recommendations-heading">
      <div><p class="eyebrow">PICKED FROM YOUR BROWSING</p><h2>RECOMMENDED FOR YOU</h2>
      <p id="recommendationsDescription">Suggestions based on products you've recently viewed on this device.</p></div>
    </div>
    <div id="recommendationsGrid" class="recommendations-grid"></div>
  `;
  productGrid.parentNode.insertBefore(section, productGrid);

  let recentNames = [];
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) recentNames = saved.filter(name => typeof name === "string");
  } catch (_) {}
  const viewed = recentNames.map(name => products.find(product => product.name === name)).filter(Boolean);
  let purchasedProducts = [];
  try { const response = await fetch("/api/features/customer/recommendations", { credentials: "same-origin", cache: "no-store" }); if (response.ok) { const data = await response.json(); purchasedProducts = Array.isArray(data.purchasedProducts) ? data.purchasedProducts : []; } } catch (_) {}
  const preferredCategory = purchasedProducts[0]?.category || viewed[0]?.category;
  const description = section.querySelector("#recommendationsDescription");
  if (description) description.textContent = purchasedProducts.length
    ? "Suggestions informed by products in your order history and your recent browsing."
    : viewed.length
      ? "Suggestions based on your recent browsing on this device. Your browsing history stays in this browser."
      : "A few products to explore. Recommendations will become more relevant as you browse.";
  let suggestions = preferredCategory
    ? products.filter(product => product.category === preferredCategory && !recentNames.includes(product.name))
    : products.filter(product => !recentNames.includes(product.name));
  if (suggestions.length < 3) {
    suggestions = suggestions.concat(products.filter(product =>
      !recentNames.includes(product.name) && !suggestions.some(item => item.name === product.name)
    ));
  }
  suggestions = suggestions.filter(product => productAvailability[product.name] !== false).slice(0, 3);
  const grid = section.querySelector("#recommendationsGrid");
  if (!suggestions.length) {
    grid.textContent = "You've explored our current collection. Browse all products below.";
    return;
  }
  grid.innerHTML = suggestions.map(product => `
    <article class="recommendation-card">
      <span class="recommendation-category">${escapeHTML(product.category)}</span>
      <h3>${escapeHTML(product.name)}</h3>
      <p>${escapeHTML(product.description.slice(0, 125))}${product.description.length > 125 ? "…" : ""}</p>
      <button type="button" class="recommendation-view" data-recommend-product="${escapeHTML(product.name)}">View product</button>
    </article>
  `).join("");
  grid.querySelectorAll("[data-recommend-product]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(item => item.name === button.dataset.recommendProduct);
      if (product) openProductModal(product);
    });
  });
}

// RENDER PRODUCTS
function renderProducts() {
  if (!productGrid) return;

  const searchTerm = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const uniqueProducts = [...new Map(products.map(product => [String(product.name || "").trim().toLowerCase(), product])).values()];
  const minInput=document.getElementById("minProductPrice");
  const maxInput=document.getElementById("maxProductPrice");
  const minLimit=minInput&&minInput.value.trim()!==""?Number(minInput.value):null;
  const maxLimit=maxInput&&maxInput.value.trim()!==""?Number(maxInput.value):null;
  const validMin=minLimit===null||Number.isFinite(minLimit)&&minLimit>=0;
  const validMax=maxLimit===null||Number.isFinite(maxLimit)&&maxLimit>=0;
  const rangeValid=validMin&&validMax&&(minLimit===null||maxLimit===null||minLimit<=maxLimit);
  const durationFilter=document.getElementById("durationFilter")?.value||"all";
  const requiredDuration=durationFilter==="all"?null:Number(durationFilter);
  const availabilityFilter=document.getElementById("availabilityFilter")?.value||"all";
  let filteredProducts = uniqueProducts.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const searchableText = [product.name,product.category,product.description,...product.benefits].join(" ").toLowerCase();
    const packagePrices=(product.prices||[]).map(Number).filter(value=>Number.isFinite(value)&&value>0);
    const lowestPrice=packagePrices.length?Math.min(...packagePrices):Infinity;
    const matchesPrice=rangeValid&&(minLimit===null||lowestPrice>=minLimit)&&(maxLimit===null||lowestPrice<=maxLimit);
    const matchesDuration=requiredDuration===null||(Array.isArray(product.prices)&&product.prices[requiredDuration]!==undefined);
    const isAvailable=productAvailability[product.name]!==false;
    const matchesAvailability=availabilityFilter==="all"||(availabilityFilter==="available"&&isAvailable)||(availabilityFilter==="unavailable"&&!isAvailable);
    return matchesCategory && searchableText.includes(searchTerm) && matchesPrice && matchesDuration && matchesAvailability;
  });
  const priceMessage=document.getElementById("priceFilterMessage");
  if(priceMessage)priceMessage.textContent=!rangeValid?"Enter a valid range; minimum cannot exceed maximum.":"Prices are filtered using each product's lowest available package price.";
  const minPrice=product=>Math.min(...(product.prices||[]).map(Number).filter(Number.isFinite));
  const rating=product=>{const matches=productReviews.filter(item=>item.product===product.name);return matches.length?matches.reduce((sum,item)=>sum+Number(item.rating||0),0)/matches.length:0;};
  if(productSortMode==="price-low")filteredProducts.sort((a,b)=>minPrice(a)-minPrice(b));
  else if(productSortMode==="price-high")filteredProducts.sort((a,b)=>minPrice(b)-minPrice(a));
  else if(productSortMode==="name-az")filteredProducts.sort((a,b)=>a.name.localeCompare(b.name));
  else if(productSortMode==="top-rated")filteredProducts.sort((a,b)=>rating(b)-rating(a)||b.name.localeCompare(a.name));
  else if(productSortMode==="available")filteredProducts.sort((a,b)=>Number(productAvailability[b.name]!==false)-Number(productAvailability[a.name]!==false));
  const count=document.getElementById("productResultCount");
  if(count)count.textContent="Showing "+filteredProducts.length+" of "+uniqueProducts.length+" products";
  const activeSummary=[];
  if(searchTerm)activeSummary.push('Search: "'+searchTerm+'"');
  if(activeCategory!=="All")activeSummary.push("Category: "+activeCategory);
  if(minLimit!==null||maxLimit!==null)activeSummary.push("Price: "+(minLimit===null?"any":"GH₵"+minLimit)+" – "+(maxLimit===null?"any":"GH₵"+maxLimit));
  if(durationFilter!=="all")activeSummary.push("Duration: "+packageNames[Number(durationFilter)]);
  if(availabilityFilter!=="all")activeSummary.push(availabilityFilter==="available"?"Available only":"Out of stock only");
  const activeFilters=document.getElementById("activeStoreFilters");
  if(activeFilters)activeFilters.textContent=activeSummary.length?"Active filters: "+activeSummary.join(" · "):"No filters applied.";
  if (filteredProducts.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-state">
        <h3>No subscriptions found</h3>
        <p>Try another search or category.</p>
      </div>
    `;
    return;
  }

  productGrid.innerHTML = filteredProducts.map(product => {
    const packageOptions = product.prices.map((price, index) =>
      `<option value="${index}" data-ghs="${price}">${packageNames[index]} - GH₵${price}</option>`
    ).join("");

    const benefits = product.benefits.map(benefit =>
      `<li>${escapeHTML(benefit)}</li>`
    ).join("");

    const selectId = `package-${products.indexOf(product)}`;
    const isAvailable = productAvailability[product.name] !== false;

    return `
      <div class="product-card">
        <div class="product-card-top">
          <span class="product-category">${escapeHTML(product.category)}</span>
          <span class="inventory-status ${isAvailable ? "available" : "out-of-stock"}">${isAvailable ? "Available" : "Out of Stock"}</span>
        </div>

        <div class="product-logo">
          <img
            src="${escapeHTML(product.logo)}"
            alt="${escapeHTML(product.name)} logo"
            loading="lazy"
            decoding="async"
            onerror="this.style.display='none'; this.nextElementSibling.classList.add('is-visible');"
          >
          <span class="logo-fallback">${escapeHTML(product.name.substring(0, 2).toUpperCase())}</span>
        </div>

        <h3 class="product-name">${escapeHTML(product.name)}</h3>
        <p class="product-description">${escapeHTML(product.description)}</p>
        <p class="product-rating" data-rating-product="${escapeHTML(product.name)}">${getProductRatingText(product.name)}</p>


        <button class="details-btn" type="button" data-details="${escapeHTML(product.name)}">
          View Product Details
        </button>

        <button class="wishlist-btn" type="button" data-wishlist="${escapeHTML(product.name)}">
          ♡ Save to Wishlist
        </button>

        <div class="product-benefits">
          <h4>What's included</h4>
          <ul>${benefits}</ul>
        </div>

        <div class="product-purchase">
          <label for="${selectId}">Choose duration</label>
          <select id="${selectId}" class="package-select">${packageOptions}</select>
          <p class="selected-package-price" data-selected-price="${selectId}" aria-live="polite">Selected price: GH₵${Number(product.prices[0] || 0).toFixed(2)}</p>

          <button class="buy-btn" type="button" data-product="${escapeHTML(product.name)}" data-select="${selectId}" ${isAvailable ? "" : "disabled"}>
            ${isAvailable ? "Continue to Checkout" : "Out of Stock"}
          </button>
        </div>

        <p class="product-note">
          Features depend on the official plan and account eligibility.
        </p>
      </div>
    `;
  }).join("");

  productGrid.querySelectorAll(".package-select").forEach(select => {
    select.addEventListener("change", () => {
      const priceLabel = productGrid.querySelector('[data-selected-price="' + select.id + '"]');
      const selectedPrice = Number(select.selectedOptions[0]?.dataset.ghs);
      if (priceLabel && Number.isFinite(selectedPrice)) {
        priceLabel.textContent = "Selected price: GH₵" + selectedPrice.toFixed(2);
      }
    });
  });

  productGrid.querySelectorAll(".buy-btn").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(item => item.name === button.dataset.product);
      if (!product || productAvailability[product.name] === false) return;

      const packageSelect = document.getElementById(button.dataset.select);
      const packageIndex = Number(packageSelect.value);

      if (product.prices[packageIndex] === undefined) {
        alert("Please select a valid subscription duration.");
        return;
      }

      startCheckout(product.name, packageIndex);
    });
  });

  productGrid.querySelectorAll("[data-wishlist]").forEach(button => {
    button.addEventListener("click", async () => {
      const productName = button.dataset.wishlist;
      button.disabled = true;
      button.textContent = "Saving...";
      try {
        const response = await fetch("/api/features/customer/wishlist", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product: productName })
        });
        const data = await response.json();
        if (response.status === 401) {
          alert("Please log in to your BHADEX PLUGS account to save wishlist items.");
          window.location.href = "login.html";
          return;
        }
        if (!response.ok) throw new Error(data.error || "Could not save this item.");
        button.classList.add("saved");
        button.textContent = "♥ Saved to Wishlist";
      } catch (error) {
        alert(error.message || "Could not save this item.");
        button.textContent = "♡ Save to Wishlist";
      } finally {
        button.disabled = false;
      }
    });
  });

  productGrid.querySelectorAll(".details-btn").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(item => item.name === button.dataset.details);
      if (product) openProductModal(product);
    });
  });
}

// SEARCH
if (searchInput) {
  searchInput.addEventListener("input", renderProducts);
  searchInput.addEventListener("keydown",event=>{if(event.key==="Enter")saveSearchHistory(searchInput.value);});
  searchInput.addEventListener("change",()=>saveSearchHistory(searchInput.value));
}
const productSort=document.getElementById("productSort");
if(productSort)productSort.addEventListener("change",()=>{productSortMode=productSort.value;renderProducts();});
["minProductPrice","maxProductPrice"].forEach(id=>{
  const input=document.getElementById(id);
  if(input)input.addEventListener("input",renderProducts);
});
document.getElementById("durationFilter")?.addEventListener("change",renderProducts);
document.getElementById("availabilityFilter")?.addEventListener("change",renderProducts);
document.getElementById("clearAllStoreFilters")?.addEventListener("click",()=>{
  if(searchInput)searchInput.value="";
  ["minProductPrice","maxProductPrice"].forEach(id=>{const input=document.getElementById(id);if(input)input.value="";});
  const duration=document.getElementById("durationFilter");if(duration)duration.value="all";
  const availability=document.getElementById("availabilityFilter");if(availability)availability.value="all";
  if(productSort){productSort.value="recommended";productSortMode="recommended";}
  activeCategory="All";
  document.querySelectorAll(".category").forEach(button=>button.classList.toggle("active",button.dataset.category==="All"));
  renderProducts();
});
document.getElementById("clearPriceFilter")?.addEventListener("click",()=>{
  ["minProductPrice","maxProductPrice"].forEach(id=>{const input=document.getElementById(id);if(input)input.value="";});
  renderProducts();
});
document.getElementById("clearSearchHistory")?.addEventListener("click",()=>{
  try{localStorage.removeItem(SEARCH_HISTORY_KEY);}catch{}
  renderSearchHistory();
});


// CATEGORY FILTER
document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    activeCategory = button.dataset.category;

    renderProducts();
  });
});

// LOAD PRODUCT AVAILABILITY
async function loadProductAvailability() {
  try {
    const response = await fetch("/api/products/availability", { cache: "no-store" });
    if (!response.ok) throw new Error("Availability request failed.");
    const data = await response.json();
    productAvailability = Object.assign(Object.create(null), productAvailability, data.availability || {});
    initializeProductQuestions();
    renderProducts();
    const recommendations = document.getElementById("personalizedRecommendations");
    if (recommendations) { recommendations.remove(); initializePersonalizedRecommendations(); }
    initializeProductQuestions();
  } catch (error) {
    console.warn("Product availability could not be loaded:", error.message);
  }
}

// LOAD THE MANAGED CATALOGUE BEFORE RENDERING, SO ADMIN PRICE/VISIBILITY CHANGES
// are reflected in both the storefront and server-side checkout validation.
async function loadManagedProductCatalogue(){
  try{
    const response=await fetch("/api/features/public",{cache:"no-store"});
    if(!response.ok)throw new Error("Catalogue request failed.");
    const data=await response.json();
    if(!Array.isArray(data.products))return;
    const managed=data.products.filter(p=>p.active!==false).map(p=>({
      name:String(p.name||""),
      logo:String(p.logo||""),
      category:String(p.category||"Other"),
      prices:Array.isArray(p.prices)?p.prices.map(Number):[],
      description:String(p.description||""),
      benefits:Array.isArray(p.benefits)?p.benefits.map(String):[],
      availability:String(p.availability||"AVAILABLE")
    })).filter(p=>p.name&&p.prices.length&&p.prices.every(v=>Number.isFinite(v)&&v>0));
    // Keep one canonical card per product name even if the API ever returns duplicates.
    const uniqueManaged = [...new Map(managed.map(p => [p.name.trim().toLowerCase(), p])).values()];
    products.splice(0,products.length,...uniqueManaged);
    uniqueManaged.forEach(p=>{productAvailability[p.name]=p.availability!=="UNAVAILABLE";});
  }catch(error){console.warn("Managed catalogue unavailable; using built-in catalogue:",error.message);}
}

// INITIALIZE
(async()=>{
  await loadManagedProductCatalogue();
  renderProducts();
  renderSearchHistory();
  renderRecentlyViewed();
  initializeSubscriptionCompare();
  await initializePersonalizedRecommendations();
  await loadProductAvailability();
  loadPublicReviews();
  initializeBhadexCurrency();
  initializeProductQuestions();
})();

// OPEN A PREVIOUSLY PURCHASED PRODUCT FOR REORDERING
(function handleReorderLink() {
  const params = new URLSearchParams(window.location.search);
  const productName = params.get("reorderProduct");
  const requestedPackage = params.get("reorderPackage");

  if (!productName) return;

  const product = products.find(item =>
    item.name.toLowerCase() === productName.trim().toLowerCase()
  );

  if (!product) return;

  openProductModal(product);

  const packageIndex = packageNames.findIndex(name =>
    name.toLowerCase() === String(requestedPackage || "").trim().toLowerCase()
  );

  const packageSelect = document.getElementById("modalPackage");
  if (packageSelect && packageIndex >= 0) {
    packageSelect.value = String(packageIndex);
  }

  // Remove the reorder parameters so refreshing does not reopen the dialog.
  window.history.replaceState({}, document.title, window.location.pathname);
})();


/* BHADEX PLUGS STORE IMPROVEMENTS */
let bhadexCurrencyRates={GHS:1},bhadexSelectedCurrency="GHS";
function bhadexMoney(ghs){
  const rate=Number(bhadexCurrencyRates[bhadexSelectedCurrency]||1);
  const symbols={GHS:"GH₵",USD:"$",GBP:"£",EUR:"€"};
  return symbols[bhadexSelectedCurrency]+(Number(ghs)*rate).toFixed(2);
}
async function initializeBhadexCurrency(){
  const select=document.getElementById("displayCurrency"),message=document.getElementById("currencyRateMessage");
  if(!select)return;
  try{
    const response=await fetch("/api/features/currency-rates"),data=await response.json();
    if(!response.ok)throw new Error(data.error||"Rates unavailable.");
    bhadexCurrencyRates=data.rates||{GHS:1};
    Array.from(select.options).forEach(option=>{option.disabled=option.value!=="GHS"&&!Number(bhadexCurrencyRates[option.value]);});
    select.addEventListener("change",()=>{bhadexSelectedCurrency=select.value;refreshBhadexCurrencyLabels();});
    bhadexSelectedCurrency=select.value="GHS";
    message.textContent="Display estimates only. Checkout is always charged in GHS.";
    refreshBhadexCurrencyLabels();
  }catch(error){message.textContent="Only GHS display is available until the store configures exchange rates.";}
}
function refreshBhadexCurrencyLabels(){
  document.querySelectorAll("option[data-ghs]").forEach(option=>{
    const price=Number(option.dataset.ghs);option.textContent=packageNames[Number(option.value)]+" - "+bhadexMoney(price);
  });
}
function initializeProductQuestions(){
  const productSelect=document.getElementById("questionProduct"),stockSelect=document.getElementById("stockAlertProduct");
  if(!productSelect||!stockSelect)return;
  productSelect.replaceChildren();stockSelect.replaceChildren();
  products.forEach(p=>{const o=document.createElement("option");o.value=p.name;o.textContent=p.name;productSelect.appendChild(o);});
  const unavailable=products.filter(p=>productAvailability[p.name]===false);
  if(!unavailable.length){
    const o=document.createElement("option");o.value="";o.textContent="No unavailable products right now";o.disabled=true;stockSelect.appendChild(o);
    stockSelect.disabled=true;
    const message=document.getElementById("stockAlertMessage");
    if(message)message.textContent="All listed products are currently marked available. Check back later if a product becomes unavailable.";
  } else {
    stockSelect.disabled=false;
    unavailable.forEach(p=>{const o=document.createElement("option");o.value=p.name;o.textContent=p.name;stockSelect.appendChild(o);});
  }
  loadPublicProductQuestions();
}
async function loadPublicProductQuestions(){
  const box=document.getElementById("publicQuestionsList");if(!box)return;box.replaceChildren();
  try{const response=await fetch("/api/features/questions"),data=await response.json();if(!response.ok)throw new Error(data.error||"Questions unavailable.");
    const items=data.questions||[];if(!items.length){box.textContent="No approved answers yet.";return;}
    items.forEach(item=>{const card=document.createElement("article");card.className="bundle-card";const title=document.createElement("strong");title.textContent=item.product_name+" · "+item.customer_name;const question=document.createElement("p");question.textContent="Q: "+item.question;const answer=document.createElement("p");answer.textContent="A: "+item.answer;card.append(title,question,answer);box.appendChild(card);});
  }catch(e){box.textContent=e.message;}
}
const productQuestionForm=document.getElementById("productQuestionForm");
if(productQuestionForm)productQuestionForm.addEventListener("submit",async event=>{
  event.preventDefault();const button=productQuestionForm.querySelector("button");button.disabled=true;
  try{const response=await fetch("/api/features/questions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:document.getElementById("questionName").value,email:document.getElementById("questionEmail").value,product:document.getElementById("questionProduct").value,question:document.getElementById("questionText").value})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to submit.");document.getElementById("questionSubmitMessage").textContent=data.message;productQuestionForm.reset();}
  catch(e){document.getElementById("questionSubmitMessage").textContent=e.message;}finally{button.disabled=false;}
});
const stockAlertForm=document.getElementById("stockAlertForm");
if(stockAlertForm)stockAlertForm.addEventListener("submit",async event=>{
  event.preventDefault();const button=stockAlertForm.querySelector("button");button.disabled=true;
  try{const response=await fetch("/api/features/stock-alerts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({product:document.getElementById("stockAlertProduct").value,email:document.getElementById("stockAlertEmail").value,consent:document.getElementById("stockAlertConsent").checked})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to register.");document.getElementById("stockAlertMessage").textContent=data.message;stockAlertForm.reset();}
  catch(e){document.getElementById("stockAlertMessage").textContent=e.message;}finally{button.disabled=false;}
});



// Installable public storefront; private pages and API responses are excluded by the worker.
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch(() => {}));
