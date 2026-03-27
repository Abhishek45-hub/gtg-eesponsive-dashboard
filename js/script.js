const assetPath = (name) => `./assets/${name}`;

const galleryImages = [
  assetPath("f7d2a29c6a0c7e783b9b54e2b2dd33f72b786b44.jpg"),
  assetPath("a8c8f067b9a3a2d097a82012c1bf9fd831a81dcb.jpg"),
  assetPath("0f17cfd29207b586b6636514f0a6a41abb0984fd.jpg"),
  assetPath("aed0e9a718e6863cb177edc099de63dbd908eb05.jpg"),
  assetPath("f7d2a29c6a0c7e783b9b54e2b2dd33f72b786b44.jpg"),
  assetPath("a8c8f067b9a3a2d097a82012c1bf9fd831a81dcb.jpg"),
  assetPath("0f17cfd29207b586b6636514f0a6a41abb0984fd.jpg"),
  assetPath("aed0e9a718e6863cb177edc099de63dbd908eb05.jpg")
];

const fragrances = [
  { name: "Original", image: assetPath("a206a3992f8dd3b83e58b96d68af3ba37d448aff.png") },
  { name: "Lily", image: assetPath("b2f71c4475324f34aad0a5dfd4ccc2ae5d683571.png") },
  { name: "Rose", image: assetPath("image1.png") }
];

const plans = {
  single: 99.99,
  double: 169.99,
  triple: 129.99
};

let activeImageIndex = 0;
let activePlan = "single";
let activeSingleFragrance = fragrances[0];
let activeDoubleFragranceOne = fragrances[0];
let activeDoubleFragranceTwo = fragrances[1] || fragrances[0];
let imageSwapToken = 0;

const mainImage = document.getElementById("mainProductImage");
const thumbGrid = document.getElementById("thumbGrid");
const galleryDots = document.getElementById("galleryDots");
const fragranceList = document.getElementById("fragranceList");
const fragranceListOne = document.getElementById("fragranceListOne");
const fragranceListTwo = document.getElementById("fragranceListTwo");
const monthlyBottle = document.getElementById("monthlyBottle");
const freeBottles = document.getElementById("freeBottles");
const doubleMonthlyBottles = document.getElementById("doubleMonthlyBottles");
const doubleFreeBottles = document.getElementById("doubleFreeBottles");
const cartNote = document.getElementById("cartNote");
const addToCartLink = document.getElementById("addToCartLink");
const toast = document.getElementById("toast");

const cartLinks = {
  single: {
    Original: "https://example.com/cart?plan=single&fragrance=original",
    Lily: "https://example.com/cart?plan=single&fragrance=lily",
    Rose: "https://example.com/cart?plan=single&fragrance=rose"
  },
  double: {
    Original: "https://example.com/cart?plan=double&fragrance=original",
    Lily: "https://example.com/cart?plan=double&fragrance=lily",
    Rose: "https://example.com/cart?plan=double&fragrance=rose"
  },
  triple: {
    Original: "https://example.com/cart?plan=triple&fragrance=original",
    Lily: "https://example.com/cart?plan=triple&fragrance=lily",
    Rose: "https://example.com/cart?plan=triple&fragrance=rose"
  }
};

function createProductImage(src, alt, loading = "lazy") {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  img.loading = loading;
  img.decoding = "async";
  return img;
}

function renderGallery() {
  thumbGrid.innerHTML = "";
  galleryDots.innerHTML = "";

  galleryImages.forEach((src, index) => {
    const thumbBtn = document.createElement("button");
    thumbBtn.type = "button";
    thumbBtn.className = index === activeImageIndex ? "active" : "";
    const thumbImg = createProductImage(src, `Product thumbnail ${index + 1}`);
    thumbBtn.appendChild(thumbImg);
    thumbBtn.addEventListener("click", () => setMainImage(index));
    thumbGrid.appendChild(thumbBtn);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `dot ${index === activeImageIndex ? "active" : ""}`;
    dot.setAttribute("aria-label", `Go to image ${index + 1}`);
    dot.addEventListener("click", () => setMainImage(index));
    galleryDots.appendChild(dot);
  });
}

function setMainImage(index) {
  const nextIndex = (index + galleryImages.length) % galleryImages.length;
  const nextSrc = galleryImages[nextIndex];
  const preloaded = new Image();
  const token = ++imageSwapToken;

  mainImage.classList.add("is-switching");

  preloaded.onload = () => {
    if (token !== imageSwapToken) {
      return;
    }

    activeImageIndex = nextIndex;
    mainImage.src = nextSrc;
    requestAnimationFrame(() => {
      mainImage.classList.remove("is-switching");
    });
    renderGallery();
  };

  preloaded.onerror = () => {
    if (token !== imageSwapToken) {
      return;
    }

    activeImageIndex = nextIndex;
    mainImage.src = nextSrc;
    mainImage.classList.remove("is-switching");
    renderGallery();
  };

  preloaded.src = nextSrc;
}

function renderSingleFragrances() {
  fragranceList.innerHTML = "";
  freeBottles.innerHTML = "";

  fragrances.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `fragrance ${item.name === activeSingleFragrance.name ? "active" : ""}`;
    button.innerHTML = `<small>${item.name}</small>`;
    button.appendChild(createProductImage(item.image, `${item.name} fragrance`));
    button.addEventListener("click", () => {
      activeSingleFragrance = item;
      monthlyBottle.src = item.image;
      renderSingleFragrances();
      updateCartNote();
    });
    fragranceList.appendChild(button);

    const mini = createProductImage(item.image, `${item.name} sample bottle`);
    freeBottles.appendChild(mini);
  });
}

function renderDoubleOptions(container, selectedFragrance, onSelect) {
  container.innerHTML = "";

  fragrances.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `fragrance double-fragrance ${item.name === selectedFragrance.name ? "active" : ""}`;
    const checked = item.name === selectedFragrance.name ? "checked" : "";
    button.innerHTML = `
      <div class="double-fragrance-head">
        <input type="radio" ${checked} tabindex="-1" aria-hidden="true" />
        <small>${item.name}</small>
      </div>
    `;
    button.appendChild(createProductImage(item.image, `${item.name} fragrance`));
    button.addEventListener("click", () => onSelect(item));
    container.appendChild(button);
  });
}

function renderDoubleIncluded() {
  doubleMonthlyBottles.innerHTML = "";
  doubleFreeBottles.innerHTML = "";

  [activeDoubleFragranceOne, activeDoubleFragranceTwo].forEach((item) => {
    const bottle = createProductImage(item.image, `${item.name} monthly bottle`);
    doubleMonthlyBottles.appendChild(bottle);
  });

  fragrances.forEach((item) => {
    const mini = createProductImage(item.image, `${item.name} sample bottle`);
    doubleFreeBottles.appendChild(mini);
  });
}

function renderDoubleFragrances() {
  renderDoubleOptions(fragranceListOne, activeDoubleFragranceOne, (item) => {
    activeDoubleFragranceOne = item;
    renderDoubleFragrances();
    updateCartNote();
  });

  renderDoubleOptions(fragranceListTwo, activeDoubleFragranceTwo, (item) => {
    activeDoubleFragranceTwo = item;
    renderDoubleFragrances();
    updateCartNote();
  });

  renderDoubleIncluded();
}

function updatePlanRows() {
  document.querySelectorAll(".plan-row").forEach((row) => {
    row.classList.toggle("active", row.dataset.plan === activePlan);
  });

  document.querySelectorAll("[data-plan-content]").forEach((block) => {
    block.classList.toggle("active", block.dataset.planContent === activePlan);
  });

  updateCartNote();
}

function updateCartNote() {
  const price = plans[activePlan].toFixed(2);
  const selectedFragrance = activePlan === "double" ? activeDoubleFragranceOne.name : activeSingleFragrance.name;

  addToCartLink.href = cartLinks[activePlan][selectedFragrance];

  if (activePlan === "single") {
    cartNote.textContent = `Single plan, ${selectedFragrance} selected - $${price}`;
    return;
  }

  if (activePlan === "double") {
    cartNote.textContent = `Double plan, ${activeDoubleFragranceOne.name} + ${activeDoubleFragranceTwo.name} selected - $${price}`;
    return;
  }

  cartNote.textContent = `One-time plan, ${selectedFragrance} selected - $${price}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

function setupGalleryNav() {
  document.querySelectorAll(".gallery-nav").forEach((button) => {
    button.addEventListener("click", () => {
      const dir = Number(button.dataset.dir);
      setMainImage(activeImageIndex + dir);
    });
  });
}

function setupPlanSelection() {
  document.querySelectorAll('input[name="plan"]').forEach((radio) => {
    radio.addEventListener("change", (event) => {
      activePlan = event.target.value;
      updatePlanRows();
    });
  });
}

function setupAccordion() {
  const items = document.querySelectorAll(".accordion-item");

  items.forEach((item) => {
    item.querySelector(".accordion-head").addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      items.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".accordion-head span").textContent = "+";
      });

      if (!isOpen) {
        item.classList.add("open");
        item.querySelector(".accordion-head span").textContent = "-";
      }
    });
  });
}

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const next = !nav.classList.contains("open");
    nav.classList.toggle("open", next);
    toggle.setAttribute("aria-expanded", String(next));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupSearch() {
  const searchButton = document.querySelector(".icon-btn");
  const panel = document.getElementById("searchPanel");
  const input = document.getElementById("siteSearchInput");
  const suggestions = document.getElementById("searchSuggestions");

  if (!searchButton || !panel || !input || !suggestions) {
    return;
  }

  const sourceItems = [
    { label: "Home", hint: "Navigation", target: "#home" },
    { label: "Shop", hint: "Navigation", target: "#shop" },
    { label: "Fragrances", hint: "Navigation", target: "#fragrances" },
    { label: "About Us", hint: "Navigation", target: "#about" },
    { label: "Blog", hint: "Navigation", target: "#blog" },
    { label: "Contact", hint: "Navigation", target: "#contact" },
    { label: "GTG Perfumes", hint: "Product", target: "#shop" },
    { label: "Single Subscription", hint: "Plan", target: "#shop" },
    { label: "Double Subscription", hint: "Plan", target: "#shop" },
    { label: "Our Collection", hint: "Section", target: "#fragrances" },
    { label: "Signature Scents", hint: "Collection", target: "#fragrances" },
    { label: "Citrus Series", hint: "Collection", target: "#fragrances" },
    { label: "Floral Reserve", hint: "Collection", target: "#fragrances" },
    { label: "Night Oud", hint: "Collection", target: "#fragrances" },
    { label: "How to choose your daily scent profile", hint: "Blog Topic", target: "#blog" },
    { label: "Layering tips for longer-lasting perfumes", hint: "Blog Topic", target: "#blog" },
    { label: "Understanding notes: top, middle, and base", hint: "Blog Topic", target: "#blog" }
  ];

  const renderSuggestions = (query) => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? sourceItems.filter((item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)).slice(0, 7)
      : sourceItems.slice(0, 6);

    suggestions.innerHTML = "";

    if (filtered.length === 0) {
      const li = document.createElement("li");
      li.innerHTML = '<div class="search-suggestion" aria-disabled="true">No matching result<small>Try terms like shop, blog, fragrance, subscription</small></div>';
      suggestions.appendChild(li);
      return;
    }

    filtered.forEach((item) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-suggestion";
      btn.innerHTML = `${item.label}<small>${item.hint}</small>`;
      btn.addEventListener("click", () => {
        const target = document.querySelector(item.target);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        panel.hidden = true;
        searchButton.setAttribute("aria-expanded", "false");
        input.value = "";
      });
      li.appendChild(btn);
      suggestions.appendChild(li);
    });
  };

  searchButton.setAttribute("aria-controls", "searchPanel");
  searchButton.setAttribute("aria-expanded", "false");

  searchButton.addEventListener("click", (event) => {
    event.stopPropagation();
    panel.hidden = !panel.hidden;
    searchButton.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) {
      renderSuggestions(input.value);
      input.focus();
    }
  });

  input.addEventListener("input", () => renderSuggestions(input.value));

  document.addEventListener("click", (event) => {
    if (panel.hidden) {
      return;
    }

    if (!panel.contains(event.target) && !searchButton.contains(event.target)) {
      panel.hidden = true;
      searchButton.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      panel.hidden = true;
      searchButton.setAttribute("aria-expanded", "false");
    }
  });
}

function setupInPageNavigation() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const hash = link.getAttribute("href");
      event.preventDefault();

      if (!hash || hash === "#") {
        return;
      }

      const target = document.querySelector(hash);
      if (!target) {
        return;
      }

      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function setupCartAction() {
  if (!addToCartLink) {
    return;
  }

  addToCartLink.addEventListener("click", () => {
    const price = plans[activePlan].toFixed(2);
    if (activePlan === "single") {
      showToast(`${activeSingleFragrance.name} (${activePlan}) selected - $${price}`);
      return;
    }

    if (activePlan === "double") {
      showToast(`${activeDoubleFragranceOne.name} + ${activeDoubleFragranceTwo.name} (${activePlan}) selected - $${price}`);
      return;
    }

    showToast(`${activeSingleFragrance.name} (${activePlan}) selected - $${price}`);
  });
}

function setupPercentageCounters() {
  const counters = document.querySelectorAll(".percent-value");

  if (!counters.length) {
    return;
  }

  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(progress * target);
      el.textContent = `${value}%`;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function setupNewsletter() {
  const form = document.getElementById("newsletterForm");
  const email = document.getElementById("newsletterEmail");
  const msg = document.getElementById("newsletterMsg");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!email.checkValidity()) {
      msg.textContent = "Please enter a valid email address.";
      msg.style.color = "#ffd6d6";
      return;
    }

    msg.textContent = `Subscribed successfully with ${email.value}`;
    msg.style.color = "#c9ffd6";
    form.reset();
  });
}

function setupRevealAnimation() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

renderGallery();
renderSingleFragrances();
renderDoubleFragrances();
setupGalleryNav();
setupPlanSelection();
setupAccordion();
setupMenu();
setupSearch();
setupInPageNavigation();
setupCartAction();
setupNewsletter();
setupRevealAnimation();
setupPercentageCounters();
updatePlanRows();