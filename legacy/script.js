/* ============================================
   NETFLIX CLONE — MAIN JAVASCRIPT
   ============================================ */

(function () {
  "use strict";

  // ==========================================
  // NAVBAR SCROLL EFFECT
  // ==========================================
  const navbar = document.querySelector(".navbar");

  if (navbar) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 80) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    });
  }

  // ==========================================
  // ACTIVE NAV LINK
  // ==========================================
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav .nav-link");

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  // ==========================================
  // HAMBURGER MENU
  // ==========================================
  const hamburger = document.querySelector(".hamburger");
  const mobileNav = document.querySelector(".mobile-nav");

  if (hamburger && mobileNav) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      mobileNav.classList.toggle("open");
      document.body.style.overflow = mobileNav.classList.contains("open")
        ? "hidden"
        : "";
    });

    // Close mobile nav on link click
    mobileNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("open");
        mobileNav.classList.remove("open");
        document.body.style.overflow = "";
      });
    });

    // Close on backdrop click
    mobileNav.addEventListener("click", (e) => {
      if (e.target === mobileNav) {
        hamburger.classList.remove("open");
        mobileNav.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  // ==========================================
  // SEARCH OVERLAY
  // ==========================================
  const searchIcon = document.querySelector(".fa-search");
  const searchOverlay = document.querySelector(".search-overlay");
  const searchClose = document.querySelector(".search-close");
  const searchInput = document.querySelector(".search-box input");

  if (searchIcon && searchOverlay) {
    searchIcon.addEventListener("click", () => {
      searchOverlay.classList.add("open");
      document.body.style.overflow = "hidden";
      setTimeout(() => {
        if (searchInput) searchInput.focus();
      }, 100);
    });

    if (searchClose) {
      searchClose.addEventListener("click", closeSearch);
    }

    searchOverlay.addEventListener("click", (e) => {
      if (e.target === searchOverlay) closeSearch();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && searchOverlay.classList.contains("open")) {
        closeSearch();
      }
    });
  }

  function closeSearch() {
    if (searchOverlay) {
      searchOverlay.classList.remove("open");
      document.body.style.overflow = "";
    }
  }

  // ==========================================
  // SCROLL ARROWS FOR CONTENT ROWS
  // ==========================================
  const rowWrappers = document.querySelectorAll(".row-wrapper");

  rowWrappers.forEach((wrapper) => {
    const row = wrapper.querySelector(".content-row");
    const leftBtn = wrapper.querySelector(".scroll-btn.left");
    const rightBtn = wrapper.querySelector(".scroll-btn.right");

    if (!row) return;

    const scrollAmount = () => {
      // Scroll by approximately 3 card widths
      const card = row.querySelector(".content-card");
      return card ? card.offsetWidth * 3 + 24 : 600;
    };

    if (leftBtn) {
      leftBtn.addEventListener("click", () => {
        row.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
      });
    }

    if (rightBtn) {
      rightBtn.addEventListener("click", () => {
        row.scrollBy({ left: scrollAmount(), behavior: "smooth" });
      });
    }

    // Show/hide arrows based on scroll position
    const updateArrows = () => {
      if (leftBtn) leftBtn.style.opacity = row.scrollLeft > 0 ? "" : "0";
      if (rightBtn) {
        const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 5;
        rightBtn.style.opacity = atEnd ? "0" : "";
      }
    };

    row.addEventListener("scroll", updateArrows, { passive: true });
    updateArrows();
  });

  // ==========================================
  // MY LIST — localStorage Watchlist
  // ==========================================
  const WATCHLIST_KEY = "netflix_watchlist";

  function getWatchlist() {
    try {
      return JSON.parse(localStorage.getItem(WATCHLIST_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveWatchlist(list) {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
  }

  function isInWatchlist(title) {
    return getWatchlist().some((item) => item.title === title);
  }

  function addToWatchlist(item) {
    const list = getWatchlist();
    if (!list.some((i) => i.title === item.title)) {
      list.push(item);
      saveWatchlist(list);
      return true;
    }
    return false;
  }

  function removeFromWatchlist(title) {
    const list = getWatchlist().filter((i) => i.title !== title);
    saveWatchlist(list);
  }

  // Initialize add buttons on content cards
  const contentCards = document.querySelectorAll(".content-card");

  contentCards.forEach((card) => {
    const addBtn = card.querySelector(".add-btn");
    const titleEl = card.querySelector(".overlay-title");
    const imgEl = card.querySelector("img");

    if (!addBtn || !titleEl || !imgEl) return;

    const title = titleEl.textContent.trim();
    const imgSrc = imgEl.getAttribute("src");

    // Set initial state
    if (isInWatchlist(title)) {
      addBtn.classList.add("added");
      addBtn.title = "Remove from My List";
    } else {
      addBtn.title = "Add to My List";
    }

    addBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isInWatchlist(title)) {
        removeFromWatchlist(title);
        addBtn.classList.remove("added");
        addBtn.title = "Add to My List";
        showToast(`"${title}" removed from My List`);
      } else {
        addToWatchlist({ title, imgSrc });
        addBtn.classList.add("added");
        addBtn.title = "Remove from My List";
        showToast(`"${title}" added to My List ✓`);
      }
    });
  });

  // ==========================================
  // MY LIST PAGE — Render watchlist
  // ==========================================
  const watchlistContainer = document.querySelector(".watchlist-container");

  if (watchlistContainer) {
    renderWatchlist();
  }

  function renderWatchlist() {
    if (!watchlistContainer) return;

    const list = getWatchlist();
    watchlistContainer.innerHTML = "";

    if (list.length === 0) {
      watchlistContainer.innerHTML = `
        <div class="watchlist-empty" style="grid-column: 1 / -1;">
          <i class="fas fa-film"></i>
          <p>Your list is empty.</p>
          <p style="margin-top:8px; font-size:14px;">Browse content and hit <strong>+</strong> to add titles here.</p>
        </div>`;
      return;
    }

    list.forEach((item) => {
      const card = document.createElement("div");
      card.className = "movie-card";
      card.innerHTML = `
        <img src="${escapeHtml(item.imgSrc)}" alt="${escapeHtml(item.title)}" onerror="this.src='https://via.placeholder.com/300x170/141414/999?text=No+Image'" />
        <div class="movie-title">${escapeHtml(item.title)}</div>
        <button class="remove-btn" title="Remove from My List" aria-label="Remove ${escapeHtml(item.title)}">✕</button>
      `;

      card.querySelector(".remove-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        removeFromWatchlist(item.title);
        card.style.transform = "scale(0.9)";
        card.style.opacity = "0";
        card.style.transition = "all 0.3s ease";
        setTimeout(() => {
          renderWatchlist();
          showToast(`"${item.title}" removed`);
        }, 300);
      });

      watchlistContainer.appendChild(card);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
  }

  // ==========================================
  // TOAST NOTIFICATION
  // ==========================================
  let toastTimeout = null;

  function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  // ==========================================
  // CARD HOVER SCALE (enhanced)
  // ==========================================
  contentCards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      // CSS handles this via :hover — JS cleanup only
    });
  });

})();
