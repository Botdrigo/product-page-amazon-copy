/**
 * SleepSync Lens – Amazon-Style Product Page
 * script.js
 *
 * Handles:
 *  - Product image gallery switching
 *  - Color / variant swatch selection
 *  - Prescription pill selection
 *  - Quantity & add-to-cart state
 *  - Cart count badge
 *  - Toast notification
 *  - Coupon checkbox toggle
 *  - Load more reviews
 *  - Scroll reveal animations
 *  - Delivery date calculation
 *  - Price coupon update
 */

/* =====================================================
   1. GALLERY – THUMBNAIL SWITCHING
===================================================== */
(function initGallery() {
  const images = [
    {
      src: "https://placehold.co/500x500/1a1a2e/9b59ff?text=SleepSync+Lens",
      alt: "SleepSync Lens – front view"
    },
    {
      src: "https://placehold.co/500x500/16213e/00d4ff?text=Side+Profile+View",
      alt: "SleepSync Lens – side profile"
    },
    {
      src: "https://placehold.co/500x500/0f3460/ff6b9d?text=Hologram+Demo",
      alt: "Holographic projection demo"
    },
    {
      src: "https://placehold.co/500x500/533483/ffe066?text=NeuroDream+App+UI",
      alt: "NeuroDream companion app interface"
    },
    {
      src: "https://placehold.co/500x500/22223b/7ecba1?text=Charging+Case",
      alt: "Wireless charging case"
    },
    {
      src: "https://placehold.co/500x500/2d2d44/ff9900?text=▶+Product+Video",
      alt: "Product video thumbnail"
    }
  ];

  const mainImg    = document.getElementById("mainImage");
  const thumbBtns  = document.querySelectorAll(".gallery__thumb");

  function switchImage(index) {
    if (!images[index]) return;

    // Fade out
    mainImg.style.opacity = "0";

    setTimeout(() => {
      mainImg.src = images[index].src;
      mainImg.alt = images[index].alt;
      mainImg.style.opacity = "1";
    }, 150);

    // Update active thumb
    thumbBtns.forEach((btn, i) => {
      btn.classList.toggle("gallery__thumb--active", i === index);
    });
  }

  thumbBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-index"), 10);
      switchImage(idx);
    });
  });

  // Keyboard navigation on gallery
  document.addEventListener("keydown", (e) => {
    const active = document.querySelector(".gallery__thumb--active");
    if (!active) return;
    const idx = parseInt(active.getAttribute("data-index"), 10);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      switchImage(Math.min(idx + 1, images.length - 1));
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      switchImage(Math.max(idx - 1, 0));
    }
  });
})();


/* =====================================================
   2. COLOR SWATCH SELECTION
===================================================== */
(function initSwatches() {
  const swatches      = document.querySelectorAll(".swatch");
  const selectedLabel = document.getElementById("selectedColor");

  swatches.forEach((sw) => {
    sw.addEventListener("click", () => {
      swatches.forEach(s => s.classList.remove("swatch--active"));
      sw.classList.add("swatch--active");
      if (selectedLabel) {
        selectedLabel.textContent = sw.getAttribute("data-color") || "";
      }
    });
  });
})();


/* =====================================================
   3. PRESCRIPTION PILL SELECTION
===================================================== */
(function initPills() {
  const pills         = document.querySelectorAll(".pill:not(.pill--disabled)");
  const selectedLabel = document.getElementById("selectedPrescription");

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach(p => p.classList.remove("pill--active"));
      pill.classList.add("pill--active");
      if (selectedLabel) {
        selectedLabel.textContent = pill.getAttribute("data-val") || pill.textContent;
      }
    });
  });
})();


/* =====================================================
   4. CART STATE & BADGE
===================================================== */
const cartState = {
  count: 0,
  items: []
};

function updateCartBadge() {
  const badge = document.getElementById("cartCount");
  if (badge) {
    badge.textContent = cartState.count;
    // Animate pop
    badge.style.transform = "scale(1.4)";
    setTimeout(() => { badge.style.transform = "scale(1)"; }, 200);
  }
}


/* =====================================================
   5. TOAST NOTIFICATION
===================================================== */
let toastTimer = null;

function showToast(message, icon = "🛒") {
  const toast = document.getElementById("cartToast");
  if (!toast) return;

  toast.innerHTML = `<span class="cart-toast__icon">${icon}</span><span>${message}</span>`;
  toast.classList.add("show");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}


/* =====================================================
   6. ADD TO CART
===================================================== */
function addToCart() {
  const qty      = parseInt(document.getElementById("qtySelect")?.value || "1", 10);
  const color    = document.getElementById("selectedColor")?.textContent || "Nebula Indigo";
  const rxType   = document.getElementById("selectedPrescription")?.textContent || "Standard";

  cartState.count += qty;
  cartState.items.push({ name: "SleepSync Lens", color, rxType, qty });
  updateCartBadge();

  const btn = document.getElementById("addToCartBtn");
  if (btn) {
    btn.textContent = "✓ Added to Cart";
    btn.style.background = "#4caf50";
    btn.style.color = "#fff";
    setTimeout(() => {
      btn.textContent = "Add to Cart";
      btn.style.background = "";
      btn.style.color = "";
    }, 2000);
  }

  showToast(`${qty}× SleepSync Lens (${color}) added to your cart!`, "✅");
}


/* =====================================================
   7. BUY NOW
===================================================== */
function buyNow() {
  addToCart();
  setTimeout(() => {
    showToast("Redirecting to checkout… (demo only)", "⚡");
  }, 400);
}


/* =====================================================
   8. ADD BUNDLE TO CART
===================================================== */
function addBundleToCart() {
  cartState.count += 3;
  updateCartBadge();
  showToast("Bundle (3 items) added to your cart!", "📦");
}


/* =====================================================
   9. ADD TO WISHLIST
===================================================== */
function addToWishlist() {
  showToast("SleepSync Lens added to your Wish List ♡", "💜");
}


/* =====================================================
   10. COUPON CHECKBOX – PRICE UPDATE
===================================================== */
(function initCoupon() {
  const couponCheck = document.getElementById("couponCheck");
  const buyBoxPrice = document.getElementById("buyBoxPrice");
  const BASE_PRICE  = 249.99;
  const COUPON_DISC = 0.05; // 5 %

  if (!couponCheck) return;

  couponCheck.addEventListener("change", () => {
    if (couponCheck.checked) {
      const discounted = (BASE_PRICE * (1 - COUPON_DISC)).toFixed(2);
      if (buyBoxPrice) buyBoxPrice.textContent = discounted;
      showToast("5% coupon applied! New price: $" + discounted, "🏷️");
    } else {
      if (buyBoxPrice) buyBoxPrice.textContent = BASE_PRICE.toFixed(2);
    }
  });
})();


/* =====================================================
   11. DELIVERY DATE – DYNAMIC
===================================================== */
(function initDeliveryDate() {
  const deliveryEl = document.getElementById("deliveryDate");
  if (!deliveryEl) return;

  const today     = new Date();
  const target    = new Date(today);
  target.setDate(today.getDate() + 8); // ~8 days free shipping

  const opts = { weekday: "long", month: "long", day: "numeric" };
  deliveryEl.textContent = target.toLocaleDateString("en-US", opts);
})();


/* =====================================================
   12. LOAD MORE REVIEWS
===================================================== */
function loadMoreReviews() {
  const hidden = document.querySelectorAll(".review--hidden");
  const btn    = document.getElementById("loadMoreBtn");

  if (hidden.length === 0) {
    if (btn) btn.textContent = "No more reviews to load";
    return;
  }

  hidden.forEach((rev) => {
    rev.classList.remove("review--hidden");
  });

  if (btn) btn.textContent = "All reviews loaded ✓";
}


/* =====================================================
   13. SCROLL REVEAL ANIMATION
===================================================== */
(function initScrollReveal() {
  // Add .reveal class to major sections
  const targets = document.querySelectorAll(
    ".specs-section, .reviews-section, .related-section, .related-card, .review"
  );

  targets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
})();


/* =====================================================
   14. SEARCH BAR – DEMO SUBMIT
===================================================== */
(function initSearch() {
  const form = document.querySelector(".nav-search");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = form.querySelector(".nav-search__input")?.value.trim();
    if (query) showToast(`Searching for "${query}"… (demo)`, "🔍");
  });
})();


/* =====================================================
   15. RELATED PRODUCT – ADD TO CART BUTTONS
===================================================== */
(function initRelatedButtons() {
  document.querySelectorAll(".btn-related-cart").forEach((btn) => {
    btn.addEventListener("click", function () {
      const card  = this.closest(".related-card");
      const title = card?.querySelector(".related-card__title")?.textContent?.trim() || "Item";
      const name  = title.length > 40 ? title.slice(0, 40) + "…" : title;

      cartState.count += 1;
      updateCartBadge();
      showToast(`"${name}" added to cart!`, "✅");

      this.textContent = "✓ Added";
      this.style.background = "#4caf50";
      this.style.color = "#fff";

      const self = this;
      setTimeout(() => {
        self.textContent = "Add to Cart";
        self.style.background = "";
        self.style.color = "";
      }, 2000);
    });
  });
})();


/* =====================================================
   16. SMOOTH SCROLL for nav sub-links
===================================================== */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});


/* =====================================================
   17. CART BADGE – TRANSITION STYLE
===================================================== */
(function styleCartBadge() {
  const badge = document.getElementById("cartCount");
  if (badge) {
    badge.style.transition = "transform .2s cubic-bezier(.36,.07,.19,.97)";
  }
})();


/* =====================================================
   18. MOBILE NAV – SUBNAV SCROLL INDICATOR
===================================================== */
(function initSubnavFade() {
  const subnav = document.querySelector(".nav-sub__inner");
  if (!subnav) return;
  // Adds a subtle gradient fade on small screens when content overflows
  subnav.addEventListener("scroll", () => {
    const atEnd = subnav.scrollLeft + subnav.clientWidth >= subnav.scrollWidth - 4;
    subnav.style.maskImage = atEnd
      ? "none"
      : "linear-gradient(to right, white 85%, transparent 100%)";
    subnav.style.webkitMaskImage = subnav.style.maskImage;
  });
})();


/* =====================================================
   19. STAR RATING CLICK – REVIEW FILTER (DEMO)
===================================================== */
(function initRatingBarFilter() {
  document.querySelectorAll(".rating-bar-row").forEach((row) => {
    row.addEventListener("click", () => {
      const label = row.querySelector(".rating-bar-label")?.textContent || "";
      showToast(`Filtering by ${label}… (demo)`, "⭐");
    });
    row.style.cursor = "pointer";
  });
})();


/* =====================================================
   20. PAGE LOAD – GENTLE INTRO ANIMATION
===================================================== */
window.addEventListener("load", () => {
  document.body.style.opacity = "0";
  document.body.style.transition = "opacity .4s ease";
  requestAnimationFrame(() => {
    document.body.style.opacity = "1";
  });
});
