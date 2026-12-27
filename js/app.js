/**
 * VSS LABEL — 2026 Local Storefront Application (PC + Mobile)
 * Hash router, full interactive Cart, Wishlist, Search, PDP, Auth (dd/mm/yyyy),
 * Demo Checkout (NO real charge) + Branded Email Preview & Admin Inbox.
 */
(() => {
  const CFG = window.VSS_CONFIG;
  const PRODUCTS = window.VSS_PRODUCTS;
  const esc = window.VSSEmail.esc;
  const money = window.VSSEmail.money;

  const KEYS = {
    cart: "vss_cart_v1",
    wish: "vss_wish_v1",
    recent: "vss_recent_v1",
    members: "vss_members_v1",
    user: "vss_current_user_v1",
    orders: "vss_orders_v1"
  };

  const state = {
    cart: readStore(KEYS.cart, []),
    wish: readStore(KEYS.wish, []),
    recent: readStore(KEYS.recent, []),
    members: readStore(KEYS.members, []),
    user: readStore(KEYS.user, null),
    orders: readStore(KEYS.orders, []),
    cardSel: {},       // { sku: { colorIdx, size } }
    appliedVoucher: null,
    pdpState: { sku: null, colorIdx: 0, size: "S", qty: 1 },
    lastEmail: null,
    lang: "VI"
  };

  function readStore(k, fallback) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  }
  function writeStore(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ }
  }
  function getProduct(sku) { return PRODUCTS.find(p => p.sku === sku); }
  function getCardSel(p) {
    if (!state.cardSel[p.sku]) state.cardSel[p.sku] = { colorIdx: 0, size: p.sizes[0] || "S" };
    return state.cardSel[p.sku];
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function openDialog(id) {
    const d = document.getElementById(id);
    if (d && !d.open) {
      const sx = window.scrollX, sy = window.scrollY;
      d.showModal();
      if (document.activeElement && d.contains(document.activeElement) && document.activeElement.tagName !== "INPUT") {
        document.activeElement.blur();
      }
      if (window.VSSI18n?.getLang() === "en" && typeof applyLangToDom === "function") applyLangToDom();
      window.scrollTo({ left: sx, top: sy, behavior: "instant" });
      requestAnimationFrame(() => window.scrollTo({ left: sx, top: sy, behavior: "instant" }));
    }
  }
  function closeDialog(id, skipScrollRestore = false) {
    const d = document.getElementById(id);
    if (d && d.open) {
      d.querySelectorAll(".cart-dd-menu, .vss-dd-menu").forEach(m => m.classList.add("hidden"));
      d.querySelectorAll(".cart-dd.open, .vss-dd.open").forEach(w => w.classList.remove("open"));
      const sx = window.scrollX, sy = window.scrollY;
      const hashAtClose = location.hash;
      d.close();
      if (!skipScrollRestore) {
        window.scrollTo({ left: sx, top: sy, behavior: "instant" });
        requestAnimationFrame(() => {
          if (location.hash === hashAtClose) {
            window.scrollTo({ left: sx, top: sy, behavior: "instant" });
          }
        });
      }
    }
  }

  function renderVssDropdown(id, ariaLabel, options, selectedVal = "") {
    const cur = options.find(o => o.value === selectedVal) || options[0] || { value: "", label: "" };
    const chev = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;opacity:.65"><path d="M6 9l6 6 6-6"/></svg>`;
    return `
      <div class="vss-dd" data-vss-dd="${esc(id)}">
        <input type="hidden" id="${esc(id)}" value="${esc(cur.value)}">
        <button type="button" class="vss-dd-trigger" data-vss-dd-toggle aria-label="${esc(ariaLabel)}">
          <span data-vss-dd-label>${esc(cur.label)}</span>${chev}
        </button>
        <div class="vss-dd-menu hidden">
          ${options.map(o => `<button type="button" class="vss-dd-opt ${o.value === cur.value ? "active" : ""}" data-vss-dd-opt="${esc(o.value)}">${esc(o.label)}</button>`).join("")}
        </div>
      </div>`;
  }

  function bindVssDropdowns(root, onChange) {
    root.querySelectorAll("[data-vss-dd]").forEach(dd => {
      if (dd.dataset.ddBound === "1") return;
      dd.dataset.ddBound = "1";
      const inp = dd.querySelector('input[type="hidden"]');
      const trigger = dd.querySelector("[data-vss-dd-toggle]");
      const labelEl = dd.querySelector("[data-vss-dd-label]");
      const menu = dd.querySelector(".vss-dd-menu");
      trigger?.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = menu.classList.contains("hidden");
        document.querySelectorAll(".vss-dd-menu").forEach(m => { if (m !== menu) m.classList.add("hidden"); });
        document.querySelectorAll(".vss-dd.open").forEach(w => { if (w !== dd) w.classList.remove("open"); });
        menu.classList.toggle("hidden", !willOpen);
        dd.classList.toggle("open", willOpen);
      });
      dd.querySelectorAll("[data-vss-dd-opt]").forEach(opt => {
        opt.addEventListener("click", e => {
          e.preventDefault();
          e.stopPropagation();
          const val = opt.dataset.vssDdOpt;
          if (inp) inp.value = val;
          if (labelEl) labelEl.textContent = opt.textContent;
          dd.querySelectorAll("[data-vss-dd-opt]").forEach(o => o.classList.toggle("active", o === opt));
          menu.classList.add("hidden");
          dd.classList.remove("open");
          if (typeof onChange === "function") onChange(inp?.id, val);
        });
      });
    });
  }

  // Wire light-dismiss & close buttons for all native <dialog> elements
  document.querySelectorAll("dialog").forEach(d => {
    d.addEventListener("click", e => {
      if (e.target === d) closeDialog(d.id);
    });
  });
  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => closeDialog(btn.dataset.close));
  });

  // Marquee track (duplicated seamlessly)
  const marqueeEl = document.getElementById("marqueeTrack");
  marqueeEl.innerHTML = Array(8).fill(`<span>${esc(CFG.announcementText)}</span>`).join("");
  const annBar = marqueeEl.closest(".announcement-bar");
  if (annBar) {
    annBar.addEventListener("touchstart", () => annBar.classList.add("is-paused"), { passive: true });
    const resumeAnn = () => annBar.classList.remove("is-paused");
    annBar.addEventListener("touchend", resumeAnn, { passive: true });
    annBar.addEventListener("touchcancel", resumeAnn, { passive: true });
  }

  function updateCounters() {
    const qty = state.cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById("cartCount").textContent = qty;
    document.getElementById("wishCount").textContent = state.wish.length;
    document.getElementById("mobileWishCount").textContent = state.wish.length;
    document.getElementById("inboxCount").textContent = state.orders.length + window.VSSEmail.loadLog().length;
  }

  // =========================================================================
  // PRODUCT CARD RENDERER (Garment swatches + Quick size + Quick bag + Heart)
  // =========================================================================
  function normColorKey(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
  }
  function isVariantAvailable(p, colName, sz) {
    if (!p || !p.stockMap || !Object.keys(p.stockMap).length) return true;
    const ck = normColorKey(colName);
    const colStock = p.stockMap[ck];
    if (!colStock) return true;
    const val = colStock[String(sz || "").toUpperCase()];
    return val === undefined ? true : Boolean(val);
  }
  function isProductSoldOut(p) {
    if (!p) return false;
    if (p.haravanAvailable === false) return true;
    if (!p.stockMap || !Object.keys(p.stockMap).length) return false;
    return p.colors.every(c => p.sizes.every(sz => !isVariantAvailable(p, c.name, sz)));
  }

  function renderCard(p) {
    const sel = getCardSel(p);
    const col = p.colors[sel.colorIdx] || p.colors[0];
    const mainImg = col.images[0] || "";
    const hoverImg = col.images[1] || "";
    const wished = state.wish.includes(p.sku);
    const soldOutAll = isProductSoldOut(p);
    const colSoldOut = p.sizes.every(sz => !isVariantAvailable(p, col.name, sz));
    if (!isVariantAvailable(p, col.name, sel.size)) {
      const firstAvail = p.sizes.find(sz => isVariantAvailable(p, col.name, sz));
      if (firstAvail) sel.size = firstAvail;
    }
    const badgeHtml = soldOutAll
      ? `<span class="badge-soldout">SOLD OUT</span>`
      : p.badges.includes("Hot")
        ? `<span class="badge-new badge-hot">Hot</span>`
        : p.badges.includes("New")
          ? `<span class="badge-new">New</span>`
          : "";

    return `
      <article class="product-card ${soldOutAll ? "is-sku-soldout" : ""}" data-card-sku="${esc(p.sku)}">
        <div class="card-media">
          <div class="story-bars" aria-hidden="true">${col.images.map(() => `<span class="story-bar"><span class="story-bar-fill"></span></span>`).join("")}</div>
          ${badgeHtml}
          <button type="button" class="card-wish ${wished ? "active" : ""}" data-wish="${esc(p.sku)}" aria-label="Yêu thích ${esc(p.shortName)}">
            <svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5.2 5.2 0 0 1 9-5 5.2 5.2 0 0 1 9 5c-2 4.6-9 9-9 9z"/></svg>
          </button>
          <a href="#/product/${esc(p.sku)}" aria-label="Xem ${esc(p.name)}">
            <img class="main-img ${hoverImg ? "has-hover" : ""}" src="${esc(mainImg)}" alt="${esc(p.name)} - ${esc(col.name)}" loading="lazy">
            ${hoverImg ? `<img class="hover-img" src="${esc(hoverImg)}" alt="" loading="lazy">` : ""}
          </a>
          <button type="button" class="card-mobile-bag-btn ${(soldOutAll || colSoldOut) ? "btn-oos-disabled" : ""}" data-mobile-bag-toggle="${esc(p.sku)}" ${(soldOutAll || colSoldOut) ? "disabled" : ""} aria-label="Chọn size thêm vào giỏ">
            <svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
          </button>
          <div class="card-quick-add-bar" aria-label="Thêm nhanh theo size">
            <div class="quick-size-pills-row">
              ${p.sizes.map(sz => {
                const oos = !isVariantAvailable(p, col.name, sz);
                return `<button type="button" class="quick-size-pill ${oos ? "is-oos" : ""}" data-quick-size-add="${esc(p.sku)}:${esc(sz)}" ${oos ? 'disabled title="Hết hàng"' : `title="Thêm size ${esc(sz)} vào giỏ"`}>${esc(sz)}</button>`;
              }).join("")}
            </div>
            <button type="button" class="card-size-guide-btn" data-card-size-guide="${esc(p.sku)}" aria-label="Xem bảng size ${esc(p.shortName)}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4"/></svg>
              <span>Bảng size</span>
            </button>
          </div>
        </div>
        <div class="card-swatch-row">
          <div class="swatch-list" role="group" aria-label="Chọn màu">
            ${p.colors.map((c, idx) => {
              const cOos = p.sizes.every(sz => !isVariantAvailable(p, c.name, sz));
              return `
              <button type="button" class="swatch-btn ${idx === sel.colorIdx ? "active" : ""} ${cOos ? "is-oos" : ""}" data-card-color="${esc(p.sku)}:${idx}" title="${esc(c.name)}${cOos ? " (Hết hàng)" : ""}" aria-label="${esc(c.name)}">
                <img src="${esc(c.swatch)}" alt="${esc(c.name)}">
              </button>`;
            }).join("")}
          </div>
        </div>
        <div class="card-info">
          <a class="card-title" href="#/product/${esc(p.sku)}">${esc(p.shortName)}</a>
          <div class="card-price tabular">${money(p.price)}</div>
          <div class="card-sizes-row">
            <div class="card-sizes" role="group" aria-label="Chọn size">
              ${p.sizes.map(sz => {
                const oos = !isVariantAvailable(p, col.name, sz);
                return `<button type="button" class="size-pill-sm ${oos ? "is-oos" : (sz === sel.size ? "active" : "")}" data-card-size="${esc(p.sku)}:${esc(sz)}" ${oos ? 'disabled title="Hết hàng"' : ""}>${esc(sz)}</button>`;
              }).join("")}
            </div>
            <button type="button" class="card-size-guide-btn" data-card-size-guide="${esc(p.sku)}" aria-label="Xem bảng size ${esc(p.shortName)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7h18v10H3z"/><path d="M7 7v4M11 7v3M15 7v4M19 7v3"/></svg>
              Bảng size
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents(root = document) {
    root.querySelectorAll("[data-card-sku]").forEach(card => {
      let preloaded = false;
      const preloadColors = () => {
        if (preloaded) return;
        preloaded = true;
        const p = getProduct(card.dataset.cardSku);
        p?.colors?.forEach(c => {
          if (c.images?.[0]) { const im = new Image(); im.src = c.images[0]; }
        });
        if (p) preloadSizeChart(p);
      };
      card.addEventListener("pointerenter", preloadColors, { once: true, passive: true });
      card.addEventListener("touchstart", preloadColors, { once: true, passive: true });
    });

    root.querySelectorAll("[data-card-color]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [sku, idxStr] = btn.dataset.cardColor.split(":");
        const p = getProduct(sku);
        const sel = getCardSel(p);
        const nextIdx = Number(idxStr);
        if (sel.colorIdx === nextIdx) return;
        sel.colorIdx = nextIdx;
        const card = btn.closest("[data-card-sku]");
        if (card) {
          const col = p.colors[sel.colorIdx];
          const main = card.querySelector(".main-img");
          const hov = card.querySelector(".hover-img");
          const media = card.querySelector(".card-media");
          if (media && media._stopStory) media._stopStory();
          const nextMain = col.images[0] || col.swatch || "";
          const nextHov = col.images[1] || nextMain;
          if (main && main.getAttribute("src") !== nextMain) { main.src = nextMain; main.alt = `${p.name} - ${col.name}`; }
          if (hov && hov.getAttribute("src") !== nextHov) hov.src = nextHov;
          const barsWrap = card.querySelector(".story-bars");
          if (barsWrap) barsWrap.innerHTML = col.images.map(() => `<span class="story-bar"><span class="story-bar-fill"></span></span>`).join("");
          card.querySelectorAll(".swatch-btn").forEach((s, i) => s.classList.toggle("active", i === sel.colorIdx));
          card.querySelectorAll("[data-quick-size-add]").forEach(sb => {
            const sz = sb.dataset.quickSizeAdd.split(":")[1];
            const oos = !isVariantAvailable(p, col.name, sz);
            sb.classList.toggle("is-oos", oos);
            sb.disabled = oos;
          });
          const colOos = isProductSoldOut(p) || p.sizes.every(sz => !isVariantAvailable(p, col.name, sz));
          const mobBag = card.querySelector(".card-mobile-bag-btn");
          if (mobBag) {
            mobBag.classList.toggle("btn-oos-disabled", colOos);
            mobBag.disabled = colOos;
          }
        }
      });
    });

    // IG Story-style hover slideshow: immediately shows image #2, cycles every 2s, stops & returns to image #1
    root.querySelectorAll(".product-card .card-media").forEach(media => {
      if (media._storyBound) return;
      media._storyBound = true;
      let timer = null;
      const card = media.closest("[data-card-sku]");
      const sku = card?.dataset.cardSku;

      function getActiveImgs() {
        const p = getProduct(sku);
        if (!p) return [];
        const sel = getCardSel(p);
        const col = p.colors[sel.colorIdx] || p.colors[0];
        return (col && Array.isArray(col.images)) ? col.images.filter(Boolean) : [];
      }

      function setBars(activeIdx) {
        const bars = media.querySelectorAll(".story-bar");
        bars.forEach((b, i) => {
          b.classList.remove("done", "active");
          const fill = b.querySelector(".story-bar-fill");
          if (fill) { fill.style.transition = "none"; fill.style.width = i < activeIdx ? "100%" : "0%"; }
        });
        void media.offsetWidth;
        bars.forEach((b, i) => {
          const fill = b.querySelector(".story-bar-fill");
          if (fill) fill.style.transition = "";
          if (i < activeIdx) b.classList.add("done");
          else if (i === activeIdx) { if (fill) fill.style.width = ""; b.classList.add("active"); }
        });
      }

      function stopStory() {
        if (timer) { clearTimeout(timer); timer = null; }
        media.classList.remove("story-playing");
        const imgs = getActiveImgs();
        const main = media.querySelector(".main-img");
        if (main && imgs[0] && main.getAttribute("src") !== imgs[0]) {
          main.src = imgs[0];
        }
        media.querySelectorAll(".story-bar").forEach(b => b.classList.remove("done", "active"));
      }
      media._stopStory = stopStory;

      media.addEventListener("mouseenter", () => {
        const imgs = getActiveImgs();
        if (imgs.length < 2) return;
        const main = media.querySelector(".main-img");
        if (!main) return;
        if (timer) { clearTimeout(timer); timer = null; }
        imgs.forEach(src => { const pre = new Image(); pre.src = src; });
        let idx = 1;
        media.classList.add("story-playing");
        function showStep() {
          if (main.getAttribute("src") !== imgs[idx]) main.src = imgs[idx];
          setBars(idx);
          timer = setTimeout(() => {
            idx++;
            if (idx < imgs.length) {
              showStep();
            } else {
              // Finished full cycle -> stop & return to initial image #1
              stopStory();
            }
          }, 1650);
        }
        showStep();
      });

      media.addEventListener("mouseleave", stopStory);
      media.addEventListener("touchstart", () => {
        const imgs = getActiveImgs();
        if (imgs.length < 2) return;
        const main = media.querySelector(".main-img");
        if (!main) return;
        if (timer) { clearTimeout(timer); timer = null; }
        imgs.forEach(src => { const pre = new Image(); pre.src = src; });
        let idx = 1;
        media.classList.add("story-playing");
        function showTouchStep() {
          if (main.getAttribute("src") !== imgs[idx]) main.src = imgs[idx];
          setBars(idx);
          timer = setTimeout(() => {
            idx++;
            if (idx < imgs.length) showTouchStep();
            else stopStory();
          }, 1650);
        }
        showTouchStep();
      }, { passive: true });
      media.addEventListener("touchend", stopStory, { passive: true });
      media.addEventListener("touchcancel", stopStory, { passive: true });
    });

    root.querySelectorAll("[data-card-size]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [sku, sz] = btn.dataset.cardSize.split(":");
        const p = getProduct(sku);
        getCardSel(p).size = sz;
        const card = btn.closest("[data-card-sku]");
        if (card) {
          card.querySelectorAll(".size-pill-sm").forEach(b => b.classList.toggle("active", b.textContent.trim() === sz));
        }
      });
    });

    root.querySelectorAll("[data-quick-add]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = getProduct(btn.dataset.quickAdd);
        const sel = getCardSel(p);
        addToCart(p, sel.colorIdx, sel.size, 1);
      });
    });

    root.querySelectorAll("[data-quick-size-add]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.dataset.confirming === "1") return;
        const [sku, sz] = btn.dataset.quickSizeAdd.split(":");
        const p = getProduct(sku);
        if (!p) return;
        const sel = getCardSel(p);
        const col = p.colors[sel.colorIdx] || p.colors[0];
        const media = btn.closest(".card-media");
        btn.dataset.confirming = "1";
        const origHtml = btn.innerHTML;
        btn.classList.add("is-loading");
        btn.innerHTML = `<span class="vss-mini-spinner" aria-hidden="true"></span>`;
        if (media) media.classList.add("is-confirming");
        addToCart(p, sel.colorIdx, sz, 1, true);
        // Step 1: 0.3s thin loading ring -> Step 2: 0.5s refined thin tick SIMULTANEOUSLY with cart toast popup
        setTimeout(() => {
          btn.classList.remove("is-loading");
          btn.classList.add("is-added-check");
          btn.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>`;
          showMiniCartToast(p, col, sz);
          setTimeout(() => {
            btn.innerHTML = origHtml;
            btn.classList.remove("is-added-check");
            delete btn.dataset.confirming;
            if (media) {
              media.classList.remove("is-confirming");
              media.classList.remove("quick-size-open");
            }
          }, 500);
        }, 300);
      });
    });

    root.querySelectorAll("[data-mobile-bag-toggle]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        const media = btn.closest(".card-media");
        if (media) media.classList.toggle("quick-size-open");
      });
    });

    root.querySelectorAll("[data-wish]").forEach(btn => {
      btn.addEventListener("click", () => toggleWish(btn.dataset.wish, btn));
    });

    root.querySelectorAll("[data-card-size-guide]").forEach(btn => {
      btn.addEventListener("click", () => openSizeGuide(getProduct(btn.dataset.cardSizeGuide)));
    });
  }

  function toggleWish(sku, btnEl) {
    const idx = state.wish.indexOf(sku);
    if (idx === -1) {
      state.wish.push(sku);
      toast("Đã thêm vào sản phẩm yêu thích");
    } else {
      state.wish.splice(idx, 1);
      toast("Đã bỏ khỏi sản phẩm yêu thích");
    }
    writeStore(KEYS.wish, state.wish);
    updateCounters();
    if (btnEl) btnEl.classList.toggle("active", state.wish.includes(sku));
    if (location.hash === "#/wishlist") renderWishlist();
  }

  // =========================================================================
  // CART LOGIC & SLIDE-OVER DRAWER
  // =========================================================================
  let miniToastTimer = null;
  function showMiniCartToast(p, col, size) {
    const el = document.getElementById("miniCartToast");
    if (!el) return;
    el.innerHTML = `
      <img src="${esc(col.images[0] || col.swatch)}" alt="${esc(p.shortName)}">
      <div style="flex:1;min-width:0;font-size:12.5px;line-height:1.4">
        <div style="font-weight:700;color:var(--vss-ink)">Đã thêm vào giỏ hàng</div>
        <div style="color:var(--vss-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.shortName)} · ${esc(col.name)} / ${esc(size)}</div>
        <button type="button" id="miniToastOpenCart" style="margin-top:4px;font-size:12px;font-weight:600;color:var(--vss-wine);text-decoration:underline">Xem giỏ hàng ›</button>
      </div>
      <button type="button" class="mini-cart-toast-close" id="miniToastClose" aria-label="Đóng thông báo">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg>
      </button>
    `;
    el.classList.remove("hidden", "is-visible");
    void el.offsetWidth;
    requestAnimationFrame(() => el.classList.add("is-visible"));
    const hideToast = () => {
      clearTimeout(miniToastTimer);
      el.classList.remove("is-visible");
      el.classList.add("hidden");
    };
    document.getElementById("miniToastClose")?.addEventListener("click", e => {
      e.stopPropagation();
      hideToast();
    });
    document.getElementById("miniToastOpenCart")?.addEventListener("click", () => {
      hideToast();
      renderCartDrawer();
      openDialog("cartDialog");
    });
    clearTimeout(miniToastTimer);
    miniToastTimer = setTimeout(hideToast, 3200);
  }

  function addToCart(p, colorIdx, size, qty, suppressToast = false) {
    const col = p.colors[colorIdx] || p.colors[0];
    const existing = state.cart.find(i => i.sku === p.sku && i.colorSlug === col.slug && i.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        sku: p.sku,
        name: p.shortName,
        price: p.price,
        colorSlug: col.slug,
        colorName: col.name,
        size,
        qty,
        img: col.images[0] || col.swatch
      });
    }
    writeStore(KEYS.cart, state.cart);
    updateCounters();
    renderCartDrawer();
    if (!suppressToast) showMiniCartToast(p, col, size);
  }

  function calcCartTotals() {
    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= CFG.freeShipThreshold ? 0 : 25000;
    let discount = 0;
    let voucherCode = "";
    if (state.appliedVoucher && subtotal > 0) {
      const v = CFG.vouchers[state.appliedVoucher];
      if (v) {
        voucherCode = state.appliedVoucher;
        discount = v.type === "percent" ? Math.round(subtotal * v.value / 100) : Math.min(v.value, subtotal);
      }
    }
    return { subtotal, shipping, discount, voucherCode, total: Math.max(0, subtotal + shipping - discount) };
  }

  function renderCartItemsHtml() {
    if (!state.cart.length) {
      return `<p style="text-align:center;color:var(--vss-muted);padding:38px 12px">Giỏ hàng của bạn đang trống.</p>`;
    }
    // Auto-repair any legacy/incomplete cart items so image, name & price always display
    let repaired = false;
    state.cart.forEach(it => {
      const p = getProduct(it.sku);
      if (p) {
        const col = p.colors.find(c => c.slug === it.colorSlug || c.name === it.colorName || c.name === it.color) || p.colors[0];
        if (!it.name) { it.name = p.shortName; repaired = true; }
        if (!it.price) { it.price = p.price; repaired = true; }
        if (!it.colorSlug && col) { it.colorSlug = col.slug; repaired = true; }
        if (!it.colorName && col) { it.colorName = col.name; repaired = true; }
        if (!it.img && col) { it.img = col.images[0] || col.swatch; repaired = true; }
      }
    });
    if (repaired) writeStore(KEYS.cart, state.cart);
    return state.cart.map((it, idx) => {
      const p = getProduct(it.sku);
      const colors = p ? p.colors : [{ slug: it.colorSlug, name: it.colorName }];
      const sizes = p ? p.sizes : [it.size];
      const colorMenu = colors.map(c => `<button type="button" class="cart-dd-opt ${c.slug === it.colorSlug ? "active" : ""}" data-cart-color-opt="${idx}:${esc(c.slug)}">${esc(c.name)}</button>`).join("");
      const sizeMenu = sizes.map(sz => `<button type="button" class="cart-dd-opt ${sz === it.size ? "active" : ""}" data-cart-size-opt="${idx}:${esc(sz)}">Size ${esc(sz)}</button>`).join("");
      const chevSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;opacity:.65"><path d="M6 9l6 6 6-6"/></svg>`;
      return `
      <div class="cart-item">
        <a href="#/product/${esc(it.sku)}" class="cart-thumb"><img src="${esc(it.img)}" alt="${esc(it.name)}"></a>
        <div>
          <div class="cart-item-top">
            <a href="#/product/${esc(it.sku)}" class="cart-item-title">${esc(it.name)}</a>
            <button type="button" class="trash-btn" data-cart-del="${idx}" aria-label="Xóa">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
            </button>
          </div>
          <div class="cart-selectors">
            <div class="cart-dd" data-cart-dd>
              <button type="button" class="cart-dd-trigger" data-cart-dd-toggle aria-label="Đổi màu ${esc(it.name)}">
                <span>${esc(it.colorName)}</span>${chevSvg}
              </button>
              <div class="cart-dd-menu hidden">${colorMenu}</div>
            </div>
            <div class="cart-dd" data-cart-dd>
              <button type="button" class="cart-dd-trigger" data-cart-dd-toggle aria-label="Đổi size ${esc(it.name)}">
                <span>Size ${esc(it.size)}</span>${chevSvg}
              </button>
              <div class="cart-dd-menu hidden">${sizeMenu}</div>
            </div>
          </div>
          <div class="cart-item-bot">
            <div style="display:flex;align-items:center">
              <div class="qty-stepper" style="height:28px">
                <button type="button" data-cart-qty="${idx}:-1" style="width:26px">−</button>
                <span style="min-width:24px;font-size:12px">${it.qty}</span>
                <button type="button" data-cart-qty="${idx}:1" style="width:26px">+</button>
              </div>
              <span class="cart-unit-price tabular">× ${money(it.price)}</span>
            </div>
            <div class="cart-item-price tabular">${money(it.price * it.qty)}</div>
          </div>
        </div>
      </div>`;
    }).join("");
  }

  function bindCartItemEvents(container, afterChange) {
    container.querySelectorAll("[data-cart-dd-toggle]").forEach(btn => {
      if (btn.dataset.ddBound === "1") return;
      btn.dataset.ddBound = "1";
      btn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        const dd = btn.closest("[data-cart-dd]");
        const menu = dd?.querySelector(".cart-dd-menu");
        if (!menu) return;
        const willOpen = menu.classList.contains("hidden");
        container.querySelectorAll(".cart-dd-menu").forEach(m => { if (m !== menu) m.classList.add("hidden"); });
        container.querySelectorAll(".cart-dd").forEach(d => { if (d !== dd) d.classList.remove("open"); });
        menu.classList.toggle("hidden", !willOpen);
        dd.classList.toggle("open", willOpen);
      });
    });
    container.querySelectorAll("[data-cart-color-opt]").forEach(opt => {
      opt.addEventListener("click", e => {
        e.stopPropagation();
        const [idxStr, slug] = opt.dataset.cartColorOpt.split(":");
        const idx = Number(idxStr);
        const it = state.cart[idx];
        const p = getProduct(it.sku);
        const col = p?.colors.find(c => c.slug === slug);
        if (col) {
          const dupIdx = state.cart.findIndex((o, i) => i !== idx && o.sku === it.sku && o.colorSlug === col.slug && o.size === it.size);
          if (dupIdx !== -1) {
            state.cart[dupIdx].qty += it.qty;
            state.cart.splice(idx, 1);
          } else {
            it.colorSlug = col.slug;
            it.colorName = col.name;
            it.img = col.images[0] || col.swatch;
          }
          writeStore(KEYS.cart, state.cart);
          updateCounters();
          afterChange();
        }
      });
    });
    container.querySelectorAll("[data-cart-size-opt]").forEach(opt => {
      opt.addEventListener("click", e => {
        e.stopPropagation();
        const [idxStr, newSize] = opt.dataset.cartSizeOpt.split(":");
        const idx = Number(idxStr);
        const it = state.cart[idx];
        const dupIdx = state.cart.findIndex((o, i) => i !== idx && o.sku === it.sku && o.colorSlug === it.colorSlug && o.size === newSize);
        if (dupIdx !== -1) {
          state.cart[dupIdx].qty += it.qty;
          state.cart.splice(idx, 1);
        } else {
          it.size = newSize;
        }
        writeStore(KEYS.cart, state.cart);
        updateCounters();
        afterChange();
      });
    });
    container.querySelectorAll("[data-cart-qty]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [idx, delta] = btn.dataset.cartQty.split(":").map(Number);
        state.cart[idx].qty += delta;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        writeStore(KEYS.cart, state.cart);
        updateCounters();
        afterChange();
      });
    });
    container.querySelectorAll("[data-cart-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.cart.splice(Number(btn.dataset.cartDel), 1);
        writeStore(KEYS.cart, state.cart);
        updateCounters();
        afterChange();
      });
    });
  }

  function renderCartDrawer() {
    const t = calcCartTotals();
    const bar = document.getElementById("freeShipBar");
    if (t.subtotal >= CFG.freeShipThreshold) {
      bar.innerHTML = `Bạn đã đủ điều kiện <strong>MIỄN PHÍ GIAO HÀNG TOÀN QUỐC</strong>`;
    } else {
      bar.innerHTML = `Mua thêm <span class="money-red tabular">${money(CFG.freeShipThreshold - t.subtotal)}</span> để được <strong>MIỄN PHÍ GIAO HÀNG</strong>`;
    }
    const itemsEl = document.getElementById("cartItems");
    itemsEl.innerHTML = renderCartItemsHtml();
    document.getElementById("btnGoCheckout").textContent = `THANH TOÁN | ${money(t.subtotal)}`;
    bindCartItemEvents(itemsEl, () => {
      renderCartDrawer();
      if (location.hash === "#/checkout") renderCheckout();
      if (location.hash === "#/cart") renderFullCart();
    });
  }

  // =========================================================================
  // ROUTES & PAGE RENDERERS
  // =========================================================================
  const app = document.getElementById("app");
  const headerLogo = document.getElementById("headerLogo");

  function updateHeaderNavState(active) {
    document.querySelectorAll(".nav-link").forEach(a => {
      if (a.dataset.nav === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderHome() {
    updateHeaderNavState("home");
    const newList = PRODUCTS.filter(p => p.isNew).slice(0, 8);
    const bestList = PRODUCTS.filter(p => p.isBestSeller).slice(0, 8);

    app.innerHTML = `
      <section class="hero-stack" id="heroStack">
        <div class="hero-sticky-layer" aria-hidden="true">
          <div class="hero-sticky-frame">
            <img class="hero-wordmark" src="assets/brand/wordmark-cream-trim.png" alt="VSS® LABEL">
          </div>
        </div>
        <div class="hero-slides">
          <div class="hero-slide" data-go="#/shop/new">
            <img class="hero-bg" src="assets/hero/hero-1.jpg" alt="VSS LABEL SS26 Campaign">
          </div>
          <div class="hero-slide" data-go="#/shop/bestseller">
            <img class="hero-bg" src="assets/hero/hero-2.jpg" alt="VSS LABEL Lookbook 2026" loading="lazy">
          </div>
          <div class="hero-slide" data-go="#/shop/all">
            <img class="hero-bg" src="assets/hero/hero-3.jpg" alt="VSS LABEL Resort Editorial" loading="lazy">
          </div>
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">SẢN PHẨM MỚI</h2>
        <div class="product-grid">${newList.map(renderCard).join("")}</div>
        <div class="section-more"><a href="#/shop/new" class="btn-outline">XEM TẤT CẢ</a></div>
      </section>

      <section class="section" style="padding-top:12px">
        <h2 class="section-title">SẢN PHẨM BÁN CHẠY</h2>
        <div class="product-grid">${bestList.map(renderCard).join("")}</div>
        <div class="section-more"><a href="#/shop/bestseller" class="btn-outline">XEM TẤT CẢ</a></div>
      </section>
    `;

    app.querySelectorAll("[data-go]").forEach(el => {
      el.addEventListener("click", e => {
        e.stopPropagation();
        location.hash = el.dataset.go;
      });
    });
    bindCardEvents(app);
    document.getElementById("pdpAddMob")?.addEventListener("click", () => document.getElementById("btnAddToCart")?.click());
    document.getElementById("pdpBuyMob")?.addEventListener("click", () => document.getElementById("btnBuyNow")?.click());
    document.getElementById("pdpOpenProfileSize")?.addEventListener("click", () => { switchAuthTab("login"); openDialog("authDialog"); });
    onScrollEffects();
  }

  function renderShop(catSlug = "all") {
    updateHeaderNavState("shop");
    const label = window.VSS_CATEGORY_LABELS[catSlug] || "Tất cả sản phẩm";
    let list = PRODUCTS.filter(p => {
      if (catSlug === "all") return true;
      if (catSlug === "new") return p.isNew;
      if (catSlug === "bestseller") return p.isBestSeller;
      if (catSlug === "ao") return p.group === "ao";
      return p.category === catSlug;
    });

    const allColors = [...new Set(list.flatMap(p => p.colors.map(c => c.name)))];
    const allSizes = [...new Set(list.flatMap(p => p.sizes))];
    const filters = ["all", "new", "bestseller", "ao-tay-dai", "ao-tay-ngan", "ao-ba-lo", "ao-yem", "quan", "dam"];
    const sortOptions = [
      { value: "featured", label: "Sắp xếp: Nổi bật" },
      { value: "newest", label: "Mới đến cũ" },
      { value: "oldest", label: "Cũ đến mới" },
      { value: "price-asc", label: "Giá: Thấp đến cao" },
      { value: "price-desc", label: "Giá: Cao đến thấp" }
    ];
    const colorOptions = [{ value: "", label: "Tất cả màu sắc" }, ...allColors.map(c => ({ value: c, label: c }))];
    const sizeOptions = [{ value: "", label: "Tất cả size" }, ...allSizes.map(s => ({ value: s, label: `Size ${s}` }))];
    const priceOptions = [
      { value: "", label: "Tất cả mức giá" },
      { value: "under150", label: "Dưới 150.000đ" },
      { value: "150to250", label: "150.000đ – 250.000đ" },
      { value: "over250", label: "Trên 250.000đ" }
    ];
    app.innerHTML = `
      <div class="breadcrumb"><a href="#/">Trang chủ</a> / <strong>${esc(label)}</strong></div>
      <section class="section" style="padding-top:26px">
        <h1 class="section-title">${esc(label)}</h1>
        <div class="filter-bar">
          <div class="filter-chips">
            ${filters.map(f => `<a class="chip ${f === catSlug ? "active" : ""}" href="#/shop/${f}">${esc(window.VSS_CATEGORY_LABELS[f])}</a>`).join("")}
          </div>
          ${renderVssDropdown("shopSort", "Sắp xếp sản phẩm", sortOptions, "featured")}
        </div>
        <div class="shop-subfilters">
          <div class="shop-subfilters-left">
            ${renderVssDropdown("sfColor", "Lọc màu", colorOptions, "")}
            ${renderVssDropdown("sfSize", "Lọc size", sizeOptions, "")}
          </div>
          <div class="shop-subfilters-row2">
            ${renderVssDropdown("sfPrice", "Lọc giá", priceOptions, "")}
            <div class="grid-toggle-group" aria-label="Chuyển bố cục lưới">
              <button type="button" class="grid-toggle-btn" id="btnGridCompact" title="Lưới lớn" aria-label="Lưới lớn">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="11" height="11"/>
                </svg>
              </button>
              <button type="button" class="grid-toggle-btn active" id="btnGridDefault" title="Lưới nhiều cột" aria-label="Lưới nhiều cột">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="2" y="2" width="5.2" height="5.2"/>
                  <rect x="8.8" y="2" width="5.2" height="5.2"/>
                  <rect x="2" y="8.8" width="5.2" height="5.2"/>
                  <rect x="8.8" y="8.8" width="5.2" height="5.2"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div class="product-grid" id="shopGrid">
          ${list.length ? list.map(renderCard).join("") : `<p style="grid-column:1/-1;text-align:center;color:var(--vss-muted);padding:40px 0">Danh mục này đang cập nhật thêm mẫu mới. Bạn xem tất cả sản phẩm nhé!</p>`}
        </div>
      </section>
    `;

    const grid = document.getElementById("shopGrid");
    bindCardEvents(grid);
    function applyShopFilters() {
      const colVal = document.getElementById("sfColor").value;
      const szVal = document.getElementById("sfSize").value;
      const prVal = document.getElementById("sfPrice").value;
      const sortVal = document.getElementById("shopSort").value;
      let res = list.filter(p => {
        if (colVal && !p.colors.some(c => c.name === colVal)) return false;
        if (szVal && !p.sizes.includes(szVal)) return false;
        if (prVal === "under150" && p.price >= 150000) return false;
        if (prVal === "150to250" && (p.price < 150000 || p.price > 250000)) return false;
        if (prVal === "over250" && p.price <= 250000) return false;
        return true;
      });
      if (sortVal === "newest") res.sort((a, b) => (b.releaseOrder || 0) - (a.releaseOrder || 0));
      if (sortVal === "oldest") res.sort((a, b) => (a.releaseOrder || 0) - (b.releaseOrder || 0));
      if (sortVal === "price-asc") res.sort((a, b) => a.price - b.price);
      if (sortVal === "price-desc") res.sort((a, b) => b.price - a.price);
      grid.innerHTML = res.length ? res.map(renderCard).join("") : `<p style="grid-column:1/-1;text-align:center;color:var(--vss-muted);padding:40px 0">Không có sản phẩm phù hợp bộ lọc hiện tại.</p>`;
      bindCardEvents(grid);
    }
    bindVssDropdowns(app, applyShopFilters);
    const btnCompact = document.getElementById("btnGridCompact");
    const btnDef = document.getElementById("btnGridDefault");
    btnCompact?.addEventListener("click", () => {
      grid.classList.add("cols-2", "cols-1");
      btnCompact.classList.add("active");
      btnDef.classList.remove("active");
    });
    btnDef?.addEventListener("click", () => {
      grid.classList.remove("cols-2", "cols-1");
      btnDef.classList.add("active");
      btnCompact.classList.remove("active");
    });
  }

  function recommendSizeForProduct(p, m) {
    if (!m || (!m.bust && !m.waist && !m.lowWaist && !m.hip && !m.thigh && !m.weight)) return null;
    const spec = p.sizeSpec || { stretch: "high", maxBust: { S: 82, M: 86, L: 90, XL: 94 }, maxWaist: { S: 64, M: 68, L: 72, XL: 76 } };
    const sizes = p.sizes && p.sizes.length ? p.sizes : ["S", "M", "L"];
    const bust = Number(m.bust) || 0, waist = Number(m.waist) || 0, lowWaist = Number(m.lowWaist) || 0, hip = Number(m.hip) || 0, thigh = Number(m.thigh) || 0;

    let fitIdx = 0;
    for (let i = 0; i < sizes.length; i++) {
      const sz = sizes[i];
      let ok = true;
      if (p.category === "quan") {
        if (waist && spec.maxWaist?.[sz] && waist > spec.maxWaist[sz]) ok = false;
        if (lowWaist && spec.maxLowWaist?.[sz] && lowWaist > spec.maxLowWaist[sz]) ok = false;
        if (hip && spec.maxHip?.[sz] && hip > spec.maxHip[sz]) ok = false;
        if (thigh && spec.maxThigh?.[sz] && thigh > spec.maxThigh[sz]) ok = false;
      } else {
        if (bust && spec.maxBust?.[sz] && bust > spec.maxBust[sz]) ok = false;
        if (waist && spec.maxWaist?.[sz] && waist > spec.maxWaist[sz]) ok = false;
        if (p.category === "dam" && hip && spec.maxHip?.[sz] && hip > spec.maxHip[sz]) ok = false;
      }
      if (ok) { fitIdx = i; break; }
      fitIdx = i;
    }
    const fitSz = sizes[fitIdx];
    const upSz = sizes[Math.min(sizes.length - 1, fitIdx + 1)];
    return { fitSz, upSz: upSz !== fitSz ? upSz : null, stretch: spec.stretch || "high" };
  }

  function renderPDP(sku) {
    const p = getProduct(sku);
    if (!p) { location.hash = "#/shop/all"; return; }
    updateHeaderNavState("shop");

    // Track recently viewed
    state.recent = [sku, ...state.recent.filter(x => x !== sku)].slice(0, 4);
    writeStore(KEYS.recent, state.recent);

    if (state.pdpState.sku !== sku) {
      state.pdpState = { sku, colorIdx: 0, size: p.sizes[0] || "S", qty: 1 };
    }
    const st = state.pdpState;
    const col = p.colors[st.colorIdx] || p.colors[0];
    const imgs = col.images.length ? col.images : [col.swatch];
    const related = PRODUCTS.filter(x => x.sku !== sku).slice(0, 4);
    const recentProds = state.recent.map(getProduct).filter(x => x && x.sku !== sku).slice(0, 4);

    app.innerHTML = `
      <div class="breadcrumb">
        <a href="#/">Trang chủ</a> / <a href="#/shop/all">Tất cả sản phẩm</a> / <strong>${esc(p.shortName)}</strong>
      </div>

      <section class="pdp">
        <div class="pdp-gallery">
          <div class="pdp-thumbs" id="pdpThumbs">
            ${imgs.map((src, i) => `
              <button type="button" class="pdp-thumb ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Ảnh ${i + 1}">
                <img src="${esc(src)}" alt="${esc(p.name)}">
              </button>
            `).join("")}
          </div>
          <div class="pdp-main-wrap">
            <div class="pdp-track" id="pdpTrack">
              ${imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.name)} - ${esc(col.name)} ${i + 1}">`).join("")}
            </div>
            <div class="pdp-dots" id="pdpDots">
              ${imgs.map((_, i) => `<span class="${i === 0 ? "active" : ""}"></span>`).join("")}
            </div>
          </div>
        </div>

        <div class="pdp-info">
          <h1 class="pdp-title">${esc(p.shortName)}</h1>
          <div class="pdp-sku">SKU: ${esc(p.sku)} · <span>${esc(window.VSS_CATEGORY_LABELS[p.category] || "")}</span></div>
          <div class="pdp-price tabular">${money(p.price)}</div>

          <div class="pdp-label-row"><strong>Màu sắc</strong><span id="pdpColorName">${esc(col.name)}</span></div>
          <div class="pdp-swatches">
            ${p.colors.map((c, idx) => `
              <button type="button" class="pdp-swatch ${idx === st.colorIdx ? "active" : ""}" data-pdp-color="${idx}" title="${esc(c.name)}" aria-label="${esc(c.name)}">
                <img src="${esc(c.swatch)}" alt="${esc(c.name)}">
              </button>
            `).join("")}
          </div>

          <div class="pdp-size-qty">
            <div>
              <div class="pdp-label-row"><strong>Kích thước</strong></div>
              <div class="pdp-sizes">
                ${p.sizes.map(sz => {
                  const oos = !isVariantAvailable(p, col.name, sz);
                  return `<button type="button" class="size-btn ${oos ? "is-oos" : (sz === st.size ? "active" : "")}" data-pdp-size="${esc(sz)}" ${oos ? 'disabled title="Hết hàng"' : ""}>${esc(sz)}</button>`;
                }).join("")}
              </div>
            </div>
            <div>
              <div class="pdp-label-row" style="justify-content:flex-end"><strong>Số lượng</strong></div>
              <div class="qty-stepper">
                <button type="button" id="pdpQtyMinus">−</button>
                <span id="pdpQtyVal">${st.qty}</span>
                <button type="button" id="pdpQtyPlus">+</button>
              </div>
            </div>
          </div>

          <button type="button" class="size-guide-link" id="btnOpenSizeGuide">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h18v10H3z"/><path d="M7 7v4M11 7v3M15 7v4M19 7v3"/></svg>
            Bảng size
          </button>

          <p class="pdp-error" id="pdpError" role="status"></p>
          ${(() => {
            const rec = recommendSizeForProduct(p, state.user?.measurements);
            if (rec) {
              if (rec.stretch === "low" && rec.upSz) {
                return `<div class="pdp-size-rec">✨ <strong>Gợi ý size riêng cho ${esc(p.shortName)}:</strong> Mẫu này chất liệu ít co giãn — theo số đo của bạn nên <strong>up lên Size ${esc(rec.upSz)}</strong> để mặc thoải mái (Size ${esc(rec.fitSz)} sẽ khá ôm).</div>`;
              }
              return `<div class="pdp-size-rec">✨ <strong>Gợi ý size riêng cho ${esc(p.shortName)}:</strong> Chọn <strong>Size ${esc(rec.fitSz)}</strong> nếu muốn mặc ôm fit tôn dáng${rec.upSz ? `, hoặc <strong>up lên Size ${esc(rec.upSz)}</strong> nếu muốn mặc thoải mái hơn` : ""}.</div>`;
            }
            return `<div class="pdp-size-rec">✨ <button type="button" id="pdpOpenProfileSize" style="text-decoration:underline;color:var(--vss-wine);font-weight:600">Nhập số đo cơ thể trong Hồ sơ thành viên</button> để hệ thống tự gợi ý size chuẩn theo từng mẫu &amp; độ co giãn vải.</div>`;
          })()}
          ${(() => {
            const colOos = p.sizes.every(sz => !isVariantAvailable(p, col.name, sz));
            const curOos = colOos || (st.size && !isVariantAvailable(p, col.name, st.size));
            return `
              <div class="pdp-ctas">
                <button type="button" class="btn-primary btn-full ${curOos ? "btn-oos-disabled" : ""}" id="btnAddToCart" ${curOos ? "disabled" : ""}>${colOos ? "MÀU NÀY TẠM HẾT HÀNG" : "THÊM VÀO GIỎ"}</button>
                <button type="button" class="btn-dark btn-full ${curOos ? "btn-oos-disabled" : ""}" id="btnBuyNow" ${curOos ? "disabled" : ""}>${colOos ? "TẠM HẾT HÀNG" : "MUA NGAY"}</button>
              </div>
              <div class="pdp-sticky-mobile">
                <button type="button" class="btn-primary ${curOos ? "btn-oos-disabled" : ""}" id="pdpAddMob" ${curOos ? "disabled" : ""} style="padding:11px 8px;font-size:12px">${colOos ? "HẾT HÀNG" : "THÊM VÀO GIỎ"}</button>
                <button type="button" class="btn-dark ${curOos ? "btn-oos-disabled" : ""}" id="pdpBuyMob" ${curOos ? "disabled" : ""} style="padding:11px 8px;font-size:12px">${colOos ? "HẾT HÀNG" : "MUA NGAY"}</button>
              </div>`;
          })()}

          <details class="accordion" open>
            <summary>Thông tin sản phẩm</summary>
            <div class="accordion-body">
              <ul>
                <li><strong>Chất liệu:</strong> ${esc(p.material)}</li>
                <li><strong>Form dáng:</strong> ${esc(p.form)}</li>
                <li><strong>Chi tiết sản phẩm:</strong> ${esc(p.description.join(" "))}</li>
                <li><strong>Model mặc size S:</strong> ${esc(p.modelInfo || "1m64 - 45kg, 80 - 60 - 89")}</li>
              </ul>
            </div>
          </details>
          <details class="accordion">
            <summary>Chính sách vận chuyển</summary>
            <div class="accordion-body">${window.VSS_POLICIES.shipping.body}</div>
          </details>
          <details class="accordion">
            <summary>Chính sách đổi trả</summary>
            <div class="accordion-body">${window.VSS_POLICIES.returns.body}</div>
          </details>
        </div>
      </section>

      <section class="cart-carousel-sec">
        <h2 class="cart-carousel-title">CÓ THỂ BẠN SẼ THÍCH</h2>
        ${renderCarouselHtml("pdpRelatedRail", PRODUCTS.filter(x => x.sku !== p.sku).slice(0, 10))}
      </section>

      <section class="cart-carousel-sec" style="padding-bottom:44px">
        <h2 class="cart-carousel-title">ĐÃ XEM GẦN ĐÂY</h2>
        ${renderCarouselHtml("pdpRecentRail", [...recentProds, ...PRODUCTS.filter(x => x.sku !== p.sku)].slice(0, 10))}
      </section>
    `;

    setupCarousels(["pdpRelatedRail", "pdpRecentRail"]);
    document.getElementById("pdpAddMob")?.addEventListener("click", () => document.getElementById("btnAddToCart")?.click());
    document.getElementById("pdpBuyMob")?.addEventListener("click", () => document.getElementById("btnBuyNow")?.click());
    document.getElementById("pdpOpenProfileSize")?.addEventListener("click", () => { switchAuthTab("login"); openDialog("authDialog"); });

    // Preload all color lead images for instant swatch switching
    p.colors.forEach(c => {
      if (c.images?.[0]) { const im = new Image(); im.src = c.images[0]; }
    });

    // Gallery thumbnail + mobile swipe sync
    const track = document.getElementById("pdpTrack");
    const thumbsWrap = document.getElementById("pdpThumbs");
    const dotsWrap = document.getElementById("pdpDots");
    function bindGalleryThumbs() {
      const thumbs = thumbsWrap ? thumbsWrap.querySelectorAll(".pdp-thumb") : [];
      thumbs.forEach(t => {
        t.addEventListener("click", () => {
          const idx = Number(t.dataset.slide);
          track.scrollTo({ left: idx * track.clientWidth, behavior: "smooth" });
        });
      });
    }
    bindGalleryThumbs();
    track.addEventListener("scroll", () => {
      const idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      thumbsWrap?.querySelectorAll(".pdp-thumb").forEach((t, i) => t.classList.toggle("active", i === idx));
      dotsWrap?.querySelectorAll("span").forEach((d, i) => d.classList.toggle("active", i === idx));
    }, { passive: true });

    function updatePdpStockUi(activeCol) {
      const colOos = p.sizes.every(sz => !isVariantAvailable(p, activeCol.name, sz));
      if (st.size && !isVariantAvailable(p, activeCol.name, st.size)) {
        const firstAvail = p.sizes.find(sz => isVariantAvailable(p, activeCol.name, sz));
        if (firstAvail) st.size = firstAvail;
      }
      const curOos = colOos || (st.size && !isVariantAvailable(p, activeCol.name, st.size));
      app.querySelectorAll("[data-pdp-size]").forEach(sb => {
        const sz = sb.dataset.pdpSize;
        const oos = !isVariantAvailable(p, activeCol.name, sz);
        sb.classList.toggle("is-oos", oos);
        sb.classList.toggle("active", !oos && sz === st.size);
        sb.disabled = oos;
        if (oos) sb.title = "Hết hàng"; else sb.removeAttribute("title");
      });
      const isEn = window.VSSI18n?.getLang() === "en";
      const btnAdd = document.getElementById("btnAddToCart");
      const btnBuy = document.getElementById("btnBuyNow");
      const btnAddMob = document.getElementById("pdpAddMob");
      const btnBuyMob = document.getElementById("pdpBuyMob");
      [btnAdd, btnBuy, btnAddMob, btnBuyMob].forEach(el => {
        if (!el) return;
        el.disabled = curOos;
        el.classList.toggle("btn-oos-disabled", curOos);
      });
      if (btnAdd) btnAdd.textContent = colOos ? (isEn ? "COLOR OUT OF STOCK" : "MÀU NÀY TẠM HẾT HÀNG") : (isEn ? "ADD TO CART" : "THÊM VÀO GIỎ");
      if (btnBuy) btnBuy.textContent = colOos ? (isEn ? "OUT OF STOCK" : "TẠM HẾT HÀNG") : (isEn ? "BUY NOW" : "MUA NGAY");
      if (btnAddMob) btnAddMob.textContent = colOos ? (isEn ? "SOLD OUT" : "HẾT HÀNG") : (isEn ? "ADD TO CART" : "THÊM VÀO GIỎ");
      if (btnBuyMob) btnBuyMob.textContent = colOos ? (isEn ? "SOLD OUT" : "HẾT HÀNG") : (isEn ? "BUY NOW" : "MUA NGAY");
    }

    app.querySelectorAll("[data-pdp-color]").forEach(b => {
      b.addEventListener("click", () => {
        const nextIdx = Number(b.dataset.pdpColor);
        if (st.colorIdx === nextIdx) return;
        st.colorIdx = nextIdx;
        const nextCol = p.colors[st.colorIdx] || p.colors[0];
        const nextImgs = nextCol.images.length ? nextCol.images : [nextCol.swatch];
        app.querySelectorAll("[data-pdp-color]").forEach(s => s.classList.toggle("active", Number(s.dataset.pdpColor) === st.colorIdx));
        const nameEl = document.getElementById("pdpColorName");
        if (nameEl) {
          nameEl.textContent = nextCol.name;
          if (window.VSSI18n?.getLang() === "en") window.VSSI18n.apply(nameEl);
        }
        if (thumbsWrap) {
          thumbsWrap.innerHTML = nextImgs.map((src, i) => `
            <button type="button" class="pdp-thumb ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Ảnh ${i + 1}">
              <img src="${esc(src)}" alt="${esc(p.name)}">
            </button>
          `).join("");
          bindGalleryThumbs();
        }
        if (track) {
          track.innerHTML = nextImgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.name)} - ${esc(nextCol.name)} ${i + 1}">`).join("");
          track.scrollTo({ left: 0, behavior: "instant" });
        }
        if (dotsWrap) {
          dotsWrap.innerHTML = nextImgs.map((_, i) => `<span class="${i === 0 ? "active" : ""}"></span>`).join("");
        }
        updatePdpStockUi(nextCol);
      });
    });
    app.querySelectorAll("[data-pdp-size]").forEach(b => {
      b.addEventListener("click", () => {
        st.size = b.dataset.pdpSize;
        app.querySelectorAll("[data-pdp-size]").forEach(x => x.classList.toggle("active", x.dataset.pdpSize === st.size));
      });
    });
    document.getElementById("pdpQtyMinus").addEventListener("click", () => {
      st.qty = Math.max(1, st.qty - 1);
      document.getElementById("pdpQtyVal").textContent = st.qty;
    });
    document.getElementById("pdpQtyPlus").addEventListener("click", () => {
      st.qty = Math.min(20, st.qty + 1);
      document.getElementById("pdpQtyVal").textContent = st.qty;
    });
    document.getElementById("btnAddToCart").addEventListener("click", () => addToCart(p, st.colorIdx, st.size, st.qty));
    document.getElementById("btnBuyNow").addEventListener("click", () => {
      addToCart(p, st.colorIdx, st.size, st.qty);
      closeDialog("cartDialog");
      location.hash = "#/checkout";
    });
    document.getElementById("btnOpenSizeGuide").addEventListener("click", () => openSizeGuide(p));
    preloadSizeChart(p);
  }

  const SIZE_CHART_CACHE = new Map();
  function getSizeChartSrc(p) {
    if (!p) return "";
    const isEn = window.VSSI18n?.getLang() === "en";
    return (isEn && p.sizeChartEn) ? p.sizeChartEn : (p.sizeChart || p.sizeChartImg || "");
  }
  function preloadSizeChart(p) {
    const src = getSizeChartSrc(p);
    if (!src || SIZE_CHART_CACHE.has(src)) return SIZE_CHART_CACHE.get(src) || null;
    const im = new Image();
    im.decoding = "async";
    im.src = src;
    SIZE_CHART_CACHE.set(src, im);
    return im;
  }

  let sizeGuideReqId = 0;
  function openSizeGuide(p) {
    const reqId = ++sizeGuideReqId;
    const isEn = window.VSSI18n?.getLang() === "en";
    document.getElementById("sizeDialogTitle").textContent = `${isEn ? "SIZE GUIDE" : "BẢNG SIZE"} — ${p ? p.shortName : "VSS LABEL"}`;
    const body = document.getElementById("sizeDialogBody");
    const scEn = p && p.sizeChartEn;
    const scSrc = getSizeChartSrc(p);
    if (scSrc) {
      const isBottom = p && p.category === "quan";
      const enKeyHtml = (isEn && !scEn) ? `
        <div style="margin-top:12px;padding:12px 14px;border:1px solid var(--vss-border);border-radius:8px;background:#FAFAFA;font-size:12px;line-height:1.65;color:#222">
          <div style="font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:6px;color:var(--vss-wine)">English Translation Guide</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:3px 12px;margin-bottom:8px">
            ${isBottom
              ? `<div><strong>Dài quần:</strong> Length</div>
                 <div><strong>Ngang eo:</strong> Waist Width</div>
                 <div><strong>Ngang mông:</strong> Hip Width</div>
                 <div><strong>Rộng ống / Lai quần:</strong> Leg Opening</div>
                 <div><strong>Eo dưới rốn:</strong> Low Waist (below navel)</div>
                 <div><strong>Vòng đùi:</strong> Thigh</div>`
              : `<div><strong>Ngang ngực:</strong> Chest Width</div>
                 <div><strong>Dài áo / Dài đầm:</strong> Length</div>
                 <div><strong>Vòng ngực:</strong> Bust</div>
                 <div><strong>Vòng eo:</strong> Waist</div>
                 <div><strong>Vòng mông:</strong> Hips</div>
                 <div><strong>Cân nặng (kg):</strong> Weight (kg)</div>`}
          </div>
          <div style="color:#D91E2A;font-style:italic;border-top:1px solid #E5E5E5;padding-top:6px;margin-bottom:6px">
            * Flat garment measurements (cm). For a more relaxed fit or if between sizes, consider sizing up.<br>
            * Wash light shades separately from dark items. Contact Customer Care for tailored sizing advice.
          </div>
          <div style="color:#555;font-size:11.5px">
            <strong>* Please note:</strong> Measurements may vary by ±1–2 cm due to mass production; studio lighting may cause a 5–10% color difference across screens.
          </div>
        </div>` : "";
      const showNow = () => {
        if (reqId !== sizeGuideReqId) return;
        body.innerHTML = `<div class="size-chart-frame"><img src="${esc(scSrc)}" alt="${isEn ? "Size guide" : "Bảng size"} ${esc(p.shortName)}" decoding="sync"></div>${enKeyHtml}`;
        openDialog("sizeDialog");
      };
      const cached = preloadSizeChart(p);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        showNow();
      } else if (cached) {
        let opened = false;
        const done = () => { if (!opened) { opened = true; showNow(); } };
        if (typeof cached.decode === "function") {
          cached.decode().then(done).catch(done);
        } else {
          cached.addEventListener("load", done, { once: true });
          cached.addEventListener("error", done, { once: true });
        }
        setTimeout(done, 420);
      } else {
        showNow();
      }
      return;
    } else {
      body.innerHTML = `
        <p style="font-size:13px;color:var(--vss-muted);margin-top:0">${isEn ? "Standard VSS LABEL body-fit reference measurements (tolerance ±1–2 cm)." : "Thông số tham khảo chuẩn body-fit VSS LABEL (sai số cho phép ±1–2cm)."}</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;text-align:center">
          <thead>
            <tr style="background:var(--vss-soft)">
              <th style="padding:10px;border:1px solid var(--vss-border)">Size</th>
              <th style="padding:10px;border:1px solid var(--vss-border)">${isEn ? "Bust (cm)" : "Vòng ngực (cm)"}</th>
              <th style="padding:10px;border:1px solid var(--vss-border)">${isEn ? "Waist (cm)" : "Vòng eo (cm)"}</th>
              <th style="padding:10px;border:1px solid var(--vss-border)">${isEn ? "Hips (cm)" : "Vòng mông (cm)"}</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding:10px;border:1px solid var(--vss-border)"><strong>S</strong></td><td style="border:1px solid var(--vss-border)">80 – 84</td><td style="border:1px solid var(--vss-border)">62 – 66</td><td style="border:1px solid var(--vss-border)">86 – 90</td></tr>
            <tr><td style="padding:10px;border:1px solid var(--vss-border)"><strong>M</strong></td><td style="border:1px solid var(--vss-border)">85 – 89</td><td style="border:1px solid var(--vss-border)">67 – 71</td><td style="border:1px solid var(--vss-border)">91 – 95</td></tr>
            <tr><td style="padding:10px;border:1px solid var(--vss-border)"><strong>L</strong></td><td style="border:1px solid var(--vss-border)">90 – 94</td><td style="border:1px solid var(--vss-border)">72 – 76</td><td style="border:1px solid var(--vss-border)">96 – 100</td></tr>
          </tbody>
        </table>
      `;
    }
    openDialog("sizeDialog");
  }

  function renderWishlist() {
    updateHeaderNavState("");
    const items = state.wish.map(getProduct).filter(Boolean);
    app.innerHTML = `
      <div class="breadcrumb"><a href="#/">Trang chủ</a> / <strong>Sản phẩm yêu thích</strong></div>
      <section class="section" style="padding-top:26px">
        <h1 class="section-title">SẢN PHẨM YÊU THÍCH (${items.length})</h1>
        <div class="product-grid">
          ${items.length ? items.map(renderCard).join("") : `<p style="grid-column:1/-1;text-align:center;color:var(--vss-muted);padding:48px 0">Chưa có sản phẩm yêu thích nào. Hãy bấm icon trái tim ở sản phẩm bạn thích nhé!</p>`}
        </div>
      </section>
    `;
    bindCardEvents(app);
    document.getElementById("pdpAddMob")?.addEventListener("click", () => document.getElementById("btnAddToCart")?.click());
    document.getElementById("pdpBuyMob")?.addEventListener("click", () => document.getElementById("btnBuyNow")?.click());
    document.getElementById("pdpOpenProfileSize")?.addEventListener("click", () => { switchAuthTab("login"); openDialog("authDialog"); });
  }

  function renderCarouselHtml(railId, items) {
    const unique = [];
    const seen = new Set();
    items.forEach(p => { if (p && !seen.has(p.sku)) { seen.add(p.sku); unique.push(p); } });
    const list = unique.slice(0, 10);
    return `
      <div class="drag-rail-wrap">
        ${list.length > 4 ? `
          <div class="drag-hint-badge" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 7L2 10l3 3M19 7l3 3-3 3M2 10h4M18 10h4"/>
              <path d="M12 6v6M12 12a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v3.5a4.5 4.5 0 0 1-4.5 4.5h-1.8a4.5 4.5 0 0 1-3.6-1.8l-1.9-2.5a1.3 1.3 0 0 1 2-1.6l.8.8V6a1.5 1.5 0 0 1 3 0z"/>
            </svg>
          </div>` : ""}
        <div class="drag-rail" id="${railId}">${list.map(renderCard).join("")}</div>
      </div>`;
  }

  function setupCarousels(railIds, onQuickAddOverride) {
    if (window._vssAutoSlideTimer) clearInterval(window._vssAutoSlideTimer);
    if (window._vssCarouselAC) {
      try { window._vssCarouselAC.abort(); } catch {}
    }
    const ac = new AbortController();
    window._vssCarouselAC = ac;
    const sig = ac.signal;
    const stateMap = {};

    railIds.forEach(id => {
      const rail = document.getElementById(id);
      if (!rail) return;
      const st = { hovering: false, holding: false, manualStopped: false };
      stateMap[id] = st;
      bindCardEvents(rail);
      rail.querySelectorAll("img, a").forEach(el => el.setAttribute("draggable", "false"));
      if (onQuickAddOverride) {
        rail.querySelectorAll("[data-quick-add]").forEach(btn => {
          const clone = btn.cloneNode(true);
          btn.replaceWith(clone);
          clone.addEventListener("click", () => onQuickAddOverride(clone.dataset.quickAdd));
        });
      }

      // Desktop hover pause & mouse drag
      let isDown = false, startX = 0, startScroll = 0, dragged = false;
      rail.addEventListener("mouseenter", () => { st.hovering = true; }, { signal: sig });
      rail.addEventListener("mouseleave", () => { st.hovering = false; }, { signal: sig });
      rail.addEventListener("mousedown", e => {
        if (e.button !== 0 || e.target.closest("button, select, input")) return;
        isDown = true; dragged = false; st.holding = true;
        rail.classList.add("is-dragging");
        startX = e.clientX;
        startScroll = rail.scrollLeft;
      }, { signal: sig });
      const onMove = e => {
        if (!isDown) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 6) {
          dragged = true;
          st.manualStopped = true;
        }
        rail.scrollLeft = startScroll - dx * 1.3;
      };
      const onUp = () => {
        if (!isDown) return;
        isDown = false;
        st.holding = false;
        rail.classList.remove("is-dragging");
      };
      document.addEventListener("mousemove", onMove, { signal: sig });
      document.addEventListener("mouseup", onUp, { signal: sig });
      rail.addEventListener("click", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, { capture: true, signal: sig });

      // Mobile / Touch: holding pauses auto-scroll; releasing without swipe resumes; manual swipe disables auto-scroll cleanly
      let touchStartX = 0, touchStartScroll = 0;
      rail.addEventListener("touchstart", e => {
        st.holding = true;
        if (e.touches && e.touches[0]) {
          touchStartX = e.touches[0].clientX;
          touchStartScroll = rail.scrollLeft;
        }
      }, { passive: true, signal: sig });
      rail.addEventListener("touchmove", e => {
        if (!e.touches || !e.touches[0]) return;
        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const ds = Math.abs(rail.scrollLeft - touchStartScroll);
        if (dx > 10 || ds > 8) {
          st.manualStopped = true;
        }
      }, { passive: true, signal: sig });
      const onTouchDone = () => {
        st.holding = false;
      };
      rail.addEventListener("touchend", onTouchDone, { passive: true, signal: sig });
      rail.addEventListener("touchcancel", onTouchDone, { passive: true, signal: sig });

      // Trackpad horizontal wheel scroll also counts as manual browsing
      rail.addEventListener("wheel", e => {
        if (Math.abs(e.deltaX) > 6) st.manualStopped = true;
      }, { passive: true, signal: sig });
    });

    window._vssAutoSlideTimer = setInterval(() => {
      railIds.forEach(id => {
        const st = stateMap[id];
        if (!st || st.hovering || st.holding || st.manualStopped) return;
        const rail = document.getElementById(id);
        if (!rail || rail.scrollWidth <= rail.clientWidth + 10) return;
        const card = rail.querySelector(".product-card");
        const step = (card ? card.offsetWidth : 240) + 18;
        if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8) rail.scrollTo({ left: 0, behavior: "smooth" });
        else rail.scrollBy({ left: step, behavior: "smooth" });
      });
    }, 2400);
  }

  function renderFullCart() {
    updateHeaderNavState("");
    const t = calcCartTotals();
    const recentSkus = readStore("vss_recently_viewed", []);
    const recentProducts = recentSkus.map(s => getProduct(s)).filter(Boolean);
    const recentList = recentProducts.length ? recentProducts.slice(0, 10) : PRODUCTS.slice(0, 10);
    // Row 2 ALWAYS shows FULL product list (up to 10 unique items, no duplicates)
    const inCartSkus = new Set(state.cart.map(i => i.sku));
    const fbtFirst = PRODUCTS.filter(p => !inCartSkus.has(p.sku));
    const fbtRest = PRODUCTS.filter(p => inCartSkus.has(p.sku));
    const fbtList = [...fbtFirst, ...fbtRest].slice(0, 10);

    app.innerHTML = `
      <div class="breadcrumb"><a href="#/">Trang chủ</a> / <strong>Giỏ hàng</strong></div>
      <section class="section" style="max-width:860px;padding-top:26px;padding-bottom:16px">
        <h1 class="section-title">GIỎ HÀNG CỦA BẠN</h1>
        <div id="fullCartItems">${renderCartItemsHtml()}</div>
        <div id="fullCartFoot">
          ${state.cart.length ? `
            <div style="margin-top:24px;text-align:right">
              <p style="font-size:16px;font-weight:700" class="tabular">Tạm tính: ${money(t.subtotal)}</p>
              <a href="#/checkout" class="btn-dark" style="display:inline-block;margin-top:10px">TIẾN HÀNH THANH TOÁN</a>
            </div>` : `<div style="text-align:center"><a href="#/shop/all" class="btn-outline" style="display:inline-block">TIẾP TỤC MUA SẮM</a></div>`}
        </div>
      </section>

      <section class="cart-carousel-sec">
        <h2 class="cart-carousel-title">ĐÃ XEM GẦN ĐÂY</h2>
        ${renderCarouselHtml("cartRecentRail", recentList)}
      </section>

      <section class="cart-carousel-sec" style="padding-bottom:56px">
        <h2 class="cart-carousel-title">THƯỜNG ĐƯỢC MUA VỚI</h2>
        ${renderCarouselHtml("cartFbtRail", fbtList)}
      </section>
    `;

    function refreshCartSectionOnly() {
      const itemsEl = document.getElementById("fullCartItems");
      const footEl = document.getElementById("fullCartFoot");
      if (!itemsEl || !footEl) return;
      const nt = calcCartTotals();
      itemsEl.innerHTML = renderCartItemsHtml();
      footEl.innerHTML = state.cart.length
        ? `<div style="margin-top:24px;text-align:right"><p style="font-size:16px;font-weight:700" class="tabular">Tạm tính: ${money(nt.subtotal)}</p><a href="#/checkout" class="btn-dark" style="display:inline-block;margin-top:10px">TIẾN HÀNH THANH TOÁN</a></div>`
        : `<div style="text-align:center"><a href="#/shop/all" class="btn-outline" style="display:inline-block">TIẾP TỤC MUA SẮM</a></div>`;
      bindCartItemEvents(itemsEl, refreshCartSectionOnly);
    }
    bindCartItemEvents(document.getElementById("fullCartItems"), refreshCartSectionOnly);

    setupCarousels(["cartRecentRail", "cartFbtRail"], sku => {
      const p = getProduct(sku);
      if (!p) return;
      const sel = getCardSel(p);
      const col = p.colors[sel.colorIdx] || p.colors[0];
      const existing = state.cart.find(i => i.sku === p.sku && i.colorSlug === col.slug && i.size === sel.size);
      if (existing) existing.qty += 1;
      else state.cart.push({ sku: p.sku, name: p.shortName, price: p.price, colorSlug: col.slug, colorName: col.name, size: sel.size, qty: 1, img: col.images[0] || col.swatch });
      writeStore(KEYS.cart, state.cart);
      updateCounters();
      refreshCartSectionOnly();
      showMiniCartToast(p, col, sel.size);
    });
  }

  function renderCheckout() {
    updateHeaderNavState("");
    if (!state.cart.length) {
      app.innerHTML = `
        <section class="section" style="text-align:center;padding:80px 20px">
          <h1 class="section-title">GIỎ HÀNG TRỐNG</h1>
          <p style="color:var(--vss-muted);margin-bottom:24px">Vui lòng thêm sản phẩm trước khi tiến hành thanh toán thử nghiệm.</p>
          <a href="#/shop/all" class="btn-primary" style="display:inline-block">XEM SẢN PHẨM</a>
        </section>`;
      return;
    }

    const t = calcCartTotals();
    const u = state.user || {};
    const savedShip = u.email ? readStore("vss_last_shipping_" + u.email.toLowerCase(), {}) : {};
    app.innerHTML = `
      <div class="checkout-wrap">
        <div>
          ${!state.user ? `
            <div class="co-login-banner">
              <span>Đăng nhập để mua hàng tiện lợi và nhận nhiều ưu đãi hơn nữa</span>
              <button type="button" class="btn-outline" id="coOpenLogin" style="padding:8px 18px">Đăng nhập</button>
            </div>` : `
            <div class="co-login-banner">
              <span>Đang đặt hàng với tài khoản <strong>${esc(u.fullName)}</strong> (${esc(u.email)})</span>
            </div>`}

          <form id="checkoutForm">
            <div class="co-section">
              <h3>THÔNG TIN GIAO HÀNG</h3>
              <div class="field co-ac-wrap">
                <input id="coName" autocomplete="off" required placeholder="Họ và tên" value="${esc(savedShip.fullName || u.fullName || "")}">
                <div class="co-ac-menu hidden" id="coNameMenu"></div>
              </div>
              <div class="field co-ac-wrap">
                <div class="phone-prefix-wrap">
                  <span class="phone-prefix">+84</span>
                  <input id="coPhone" type="tel" autocomplete="off" required placeholder="Số điện thoại (tự bỏ số 0 đầu)" value="${esc((savedShip.phone || u.phone || "").replace(/^(\+84|0)/, ""))}">
                </div>
                <div class="co-ac-menu hidden" id="coPhoneMenu"></div>
              </div>
              <div class="field"><input id="coEmail" type="email" required placeholder="Email (để nhận xác nhận đơn hàng)" value="${esc(savedShip.email || u.email || "")}"></div>
              <div class="field">
                ${renderVssDropdown("coCountry", "Quốc gia", [{ value: "Việt Nam", label: "Quốc gia: Việt Nam (+84)" }], "Việt Nam")}
              </div>
              <div class="field co-ac-wrap">
                <input id="coArea" autocomplete="off" readonly required placeholder="Chọn Tỉnh / TP — Phường / Xã (đơn vị hành chính sau sáp nhập)" value="${esc(savedShip.wardDistrictProvince || "")}" style="cursor:pointer">
                <span style="font-size:11.5px;color:var(--vss-muted);display:block;margin-top:4px">*Vui lòng chọn Tỉnh/TP &amp; Phường/Xã theo đơn vị hành chính mới sau sáp nhập.</span>
                <span class="field-err-msg hidden" id="coAreaErr">Vui lòng chọn đầy đủ Tỉnh/TP và Phường/Xã trước khi nhập địa chỉ.</span>
                <div class="area-picker-panel hidden" id="coAreaPanel">
                  <div class="area-picker-tabs">
                    <button type="button" class="area-picker-tab active" data-area-tab="prov">Tỉnh / TP</button>
                    <button type="button" class="area-picker-tab" data-area-tab="ward">Phường / Xã</button>
                  </div>
                  <div style="padding:8px 8px 4px"><input id="coAreaSearch" type="search" placeholder="Gõ tên Tỉnh/TP hoặc Phường/Xã để tìm nhanh..." style="width:100%;padding:7px 10px;border:1px solid var(--vss-border);border-radius:6px;font-size:12.5px"></div>
                  <div class="area-picker-list" id="coAreaList"></div>
                </div>
              </div>
              <div class="field co-ac-wrap">
                <input id="coAddress" autocomplete="off" required placeholder="Số nhà, tên đường (chính xác theo khu vực đã chọn)" value="${esc(savedShip.address || "")}">
                <span class="field-err-msg hidden" id="coAddrErr">Vui lòng nhập số nhà và tên đường chính xác thuộc Tỉnh/TP &amp; Phường/Xã đã chọn.</span>
                <div class="co-ac-menu hidden" id="coAddrMenu"></div>
              </div>
              <div class="co-est-box hidden" id="coEstBox"></div>
              <div class="field"><textarea id="coNote" placeholder="Ghi chú đơn hàng"></textarea></div>
            </div>

            <div class="co-section">
              <h3>HÌNH THỨC VẬN CHUYỂN</h3>
              <label class="radio-card">
                <span class="radio-card-left"><input type="radio" name="ship" checked> Giao hàng tận nơi</span>
                <strong class="tabular">${t.shipping === 0 ? "Miễn phí" : money(t.shipping)}</strong>
              </label>
            </div>

            <div class="co-section">
              <h3>PHƯƠNG THỨC THANH TOÁN</h3>
              <label class="radio-card">
                <span class="radio-card-left"><input type="radio" name="pay" value="COD" checked> Thanh toán khi giao hàng (COD)</span>
                <span>💵</span>
              </label>
              <div class="cod-note-box" id="codNoteBox">
                Quý khách vui lòng kiểm tra sản phẩm cùng nhân viên giao hàng trước khi nhận.<br>
                Nếu đơn hàng phát sinh lỗi hoặc thiếu sót, Quý khách vui lòng liên hệ Hotline <strong>0703 030 331</strong> để VSS LABEL hỗ trợ xử lý ngay.
              </div>
              <label class="radio-card">
                <span class="radio-card-left"><input type="radio" name="pay" value="BANK"> Chuyển khoản qua ngân hàng</span>
                <span>🏦</span>
              </label>
              <label class="radio-card">
                <span class="radio-card-left"><input type="radio" name="pay" value="QR"> Chuyển khoản qua QR - Techcombank</span>
                <span>📱</span>
              </label>
              <div id="qrBox" class="qr-preview hidden">
                <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
                  <svg width="84" height="84" viewBox="0 0 84 84" aria-label="Mã QR thử nghiệm" style="flex-shrink:0;background:#fff;border:1px solid #e9e1d6;border-radius:6px;padding:4px">
                    <rect x="4" y="4" width="22" height="22" fill="#231F20"/><rect x="8" y="8" width="14" height="14" fill="#fff"/><rect x="11" y="11" width="8" height="8" fill="#231F20"/>
                    <rect x="58" y="4" width="22" height="22" fill="#231F20"/><rect x="62" y="8" width="14" height="14" fill="#fff"/><rect x="65" y="11" width="8" height="8" fill="#231F20"/>
                    <rect x="4" y="58" width="22" height="22" fill="#231F20"/><rect x="8" y="62" width="14" height="14" fill="#fff"/><rect x="11" y="65" width="8" height="8" fill="#231F20"/>
                    <rect x="34" y="6" width="6" height="6" fill="#231F20"/><rect x="44" y="10" width="6" height="6" fill="#231F20"/><rect x="34" y="20" width="10" height="6" fill="#7A1121"/>
                    <rect x="6" y="34" width="8" height="6" fill="#231F20"/><rect x="20" y="36" width="8" height="8" fill="#231F20"/><rect x="34" y="34" width="16" height="16" fill="#7A1121"/><rect x="38" y="38" width="8" height="8" fill="#fff"/>
                    <rect x="58" y="34" width="8" height="6" fill="#231F20"/><rect x="70" y="38" width="10" height="8" fill="#231F20"/>
                    <rect x="34" y="58" width="6" height="10" fill="#231F20"/><rect x="46" y="60" width="8" height="6" fill="#231F20"/><rect x="58" y="58" width="10" height="10" fill="#231F20"/><rect x="72" y="64" width="8" height="14" fill="#231F20"/>
                    <rect x="34" y="72" width="18" height="8" fill="#231F20"/><rect x="58" y="74" width="10" height="6" fill="#7A1121"/>
                  </svg>
                  <div>
                    <strong>Chuyển khoản ngân hàng — ${esc(CFG.bankInfo.bank)}</strong><br>
                    STK: <strong>${esc(CFG.bankInfo.accountNo)}</strong> <button type="button" class="btn-outline" id="btnCopyStk" style="padding:2px 8px;font-size:10.5px;margin-left:4px">Sao chép</button><br>
                    Chủ TK: ${esc(CFG.bankInfo.accountName)}<br>
                    Nội dung CK: <strong id="coTransferNote">VSS ${esc((savedShip.phone || u.phone || "DONHANG").replace(/\D/g, ""))}</strong> <button type="button" class="btn-outline" id="btnCopyCkNote" style="padding:2px 8px;font-size:10.5px;margin-left:4px">Sao chép</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="co-section">
              <details>
                <summary style="display:flex;justify-content:space-between;cursor:pointer;font-size:13px;font-weight:700;text-transform:uppercase">
                  <span>HOÁ ĐƠN ĐIỆN TỬ</span>
                  <span style="font-weight:400;text-transform:none;color:var(--vss-muted)">Yêu cầu xuất ›</span>
                </summary>
                <div class="invoice-box">
                  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-bottom:10px;cursor:pointer">
                    <input type="checkbox" id="invCheck"> Tôi muốn yêu cầu xuất Hóa đơn điện tử (VAT)
                  </label>
                  <div class="inv-type-row">
                    <label><input type="radio" name="invType" value="personal"> Cá nhân</label>
                    <label><input type="radio" name="invType" value="company" checked> Công ty</label>
                  </div>
                  <div class="field"><input id="invCompany" placeholder="Tên công ty / Họ tên người mua"></div>
                  <div class="field"><input id="invTax" placeholder="MST / CCCD (10 hoặc 12 chữ số)"></div>
                  <div class="field"><input id="invEmail" type="email" placeholder="Email nhận hóa đơn điện tử"></div>
                  <div class="field"><input id="invAddr" placeholder="Địa chỉ xuất hóa đơn"></div>
                  <button type="button" class="btn-outline" id="btnInvUseShip" style="width:100%;padding:8px;font-size:12px">Sử dụng địa chỉ giao hàng</button>
                  <div class="inv-note-box">
                    <strong>Lưu ý:</strong>
                    <ul>
                      <li>VSS LABEL chỉ hỗ trợ xuất hóa đơn 1 lần duy nhất và không thể thay đổi sau khi xác nhận đặt hàng.</li>
                      <li>MST/CCCD hợp lệ gồm 10 hoặc 12 chữ số (hoặc MST 14 ký tự dạng xxxxxxxxxx-xxx).</li>
                    </ul>
                  </div>
                </div>
              </details>
            </div>

            <p class="pdp-error" id="coError" role="status"></p>
            <button type="submit" class="btn-dark btn-full">HOÀN TẤT ĐƠN HÀNG</button>
          </form>
        </div>

        <aside class="co-summary">
          <button type="button" class="co-summary-toggle" id="coToggle">
            <span>Xem đơn hàng (${state.cart.reduce((s, i) => s + i.qty, 0)} sản phẩm)</span>
            <strong class="tabular">${money(t.total)} ▾</strong>
          </button>
          <div class="co-summary-inner" id="coSummaryInner">
            <h3 style="margin:0 0 10px;font-size:14px">GIỎ HÀNG</h3>
            <div class="co-freeship-bar">
              ${t.subtotal >= CFG.freeShipThreshold
                ? `<strong style="color:var(--vss-wine)">🎉 Bạn đã đạt điều kiện Miễn phí vận chuyển!</strong>`
                : `Còn thiếu <strong style="color:#D91E2A">${money(CFG.freeShipThreshold - t.subtotal)}</strong> để được <strong>Miễn phí vận chuyển</strong>`}
              <div class="co-freeship-track"><div class="co-freeship-fill" style="width:${Math.min(100, Math.round((t.subtotal / CFG.freeShipThreshold) * 100))}%"></div></div>
            </div>
            <div class="co-items" id="coItems">${renderCartItemsHtml()}</div>
            <div class="voucher-row">
              <input id="voucherInput" placeholder="${state.user ? "Nhập mã giảm giá" : "Đăng nhập thành viên để dùng mã giảm giá"}" value="${esc(state.appliedVoucher || "")}" ${!state.user ? "readonly" : ""}>
              <button type="button" id="btnApplyVoucher">${state.user ? "Áp dụng" : "🔒 Thành viên"}</button>
            </div>
            <div class="voucher-chips">
              ${Object.entries(CFG.vouchers).map(([code, v]) => `
                <button type="button" class="voucher-chip ${!state.user ? "is-locked" : (state.appliedVoucher === code ? "active" : "")}" data-quick-voucher="${esc(code)}" title="${!state.user ? "Đăng nhập thành viên để mở khóa ưu đãi" : ""}">${!state.user ? "🔒 " : ""}${esc(code)} (${esc(v.label)})</button>
              `).join("")}
            </div>
            <div class="totals-row"><span>Tổng tiền hàng</span><span class="tabular">${money(t.subtotal)}</span></div>
            <div class="totals-row"><span>Phí vận chuyển</span><span class="tabular">${t.shipping === 0 ? "Miễn phí" : money(t.shipping)}</span></div>
            ${t.discount > 0 ? `<div class="totals-row" style="color:var(--vss-wine)"><span>Voucher (${esc(t.voucherCode)})</span><span class="tabular">-${money(t.discount)}</span></div>` : ""}
            <div class="totals-row grand"><span>Tổng thanh toán</span><span class="tabular">${money(t.total)}</span></div>
            <label class="co-confirm-check"><input type="checkbox" id="coConfirmCall" checked> Đồng ý nhận cuộc gọi xác thực đơn hàng</label>
          </div>
        </aside>
      </div>
    `;

    bindCartItemEvents(document.getElementById("coItems"), renderCheckout);
    const loginBtn = document.getElementById("coOpenLogin");
    if (loginBtn) loginBtn.addEventListener("click", () => { switchAuthTab("login"); openDialog("authDialog"); });

    document.getElementById("coToggle").addEventListener("click", () => {
      document.getElementById("coSummaryInner").classList.toggle("collapsed");
    });

    // Lalamove-style recent 7 phones & 7 addresses dropdown
    function saveRecentHistory(key, val) {
      const clean = (val || "").trim();
      if (!clean) return;
      const list = readStore(key, []).filter(x => x !== clean);
      list.unshift(clean);
      writeStore(key, list.slice(0, 7));
    }
    function bindRecentDropdown(inputId, menuId, storeKey) {
      const inp = document.getElementById(inputId);
      const menu = document.getElementById(menuId);
      if (!inp || !menu) return;
      function renderMenu() {
        const list = readStore(storeKey, []);
        if (!list.length) { menu.classList.add("hidden"); return; }
        menu.innerHTML = list.map((val, idx) => `
          <div class="co-ac-item" data-ac-val="${esc(val)}">
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(val)}</span>
            <button type="button" class="co-ac-del" data-ac-del="${idx}" aria-label="Xóa">×</button>
          </div>`).join("");
        menu.classList.remove("hidden");
        menu.querySelectorAll(".co-ac-item").forEach(row => {
          row.addEventListener("mousedown", e => {
            if (e.target.closest(".co-ac-del")) return;
            inp.value = row.dataset.acVal;
            menu.classList.add("hidden");
            if (inputId === "coAddress") updateMapEmbed(inp.value);
          });
        });
        menu.querySelectorAll(".co-ac-del").forEach(btn => {
          btn.addEventListener("mousedown", e => {
            e.preventDefault();
            e.stopPropagation();
            const cur = readStore(storeKey, []);
            cur.splice(Number(btn.dataset.acDel), 1);
            writeStore(storeKey, cur);
            renderMenu();
          });
        });
      }
      inp.addEventListener("focus", renderMenu);
      inp.addEventListener("click", renderMenu);
      inp.addEventListener("blur", () => setTimeout(() => menu.classList.add("hidden"), 160));
    }
    bindRecentDropdown("coName", "coNameMenu", "vss_recent_names");
    bindRecentDropdown("coPhone", "coPhoneMenu", "vss_recent_phones");
    bindRecentDropdown("coAddress", "coAddrMenu", "vss_recent_addrs");

    // Auto-strip leading '0' on phone with +84 prefix
    const coPhoneInp = document.getElementById("coPhone");
    coPhoneInp?.addEventListener("input", () => {
      coPhoneInp.value = coPhoneInp.value.replace(/^(\+84|0+)/, "").replace(/[^\d\s]/g, "");
    });

    // Post-merger 2-tier Vietnam Provinces & Wards API (v2: 34 Provinces/Cities -> Wards/Communes, no District)
    const coAreaInp = document.getElementById("coArea");
    const coAreaPanel = document.getElementById("coAreaPanel");
    const coAreaList = document.getElementById("coAreaList");
    const coAreaSearch = document.getElementById("coAreaSearch");
    let vnProvinces = window._vssVnProvincesV2 || null;
    let vnWardsCache = window._vssVnWardsCacheV2 || {};
    let areaSel = { prov: null, ward: "", tab: "prov" };

    async function ensureProvinces() {
      if (vnProvinces) return vnProvinces;
      coAreaList.innerHTML = `<div style="padding:12px;font-size:12.5px;color:var(--vss-muted)">Đang tải danh sách Tỉnh/TP mới sau sáp nhập...</div>`;
      try {
        const res = await fetch("https://provinces.open-api.vn/api/v2/p/");
        if (!res.ok) throw new Error("v2 unavailable");
        vnProvinces = await res.json();
        window._vssVnProvincesV2 = vnProvinces;
      } catch {
        vnProvinces = [
          { code: 79, name: "Thành phố Hồ Chí Minh" },
          { code: 1, name: "Thành phố Hà Nội" },
          { code: 48, name: "Thành phố Đà Nẵng" },
          { code: 31, name: "Thành phố Hải Phòng" },
          { code: 92, name: "Thành phố Cần Thơ" },
          { code: 46, name: "Thành phố Huế" }
        ];
      }
      return vnProvinces;
    }

    async function ensureWards(provObj) {
      if (!provObj) return [];
      if (vnWardsCache[provObj.code]) return vnWardsCache[provObj.code];
      coAreaList.innerHTML = `<div style="padding:12px;font-size:12.5px;color:var(--vss-muted)">Đang tải Phường/Xã mới thuộc ${esc(provObj.name)}...</div>`;
      try {
        const res = await fetch(`https://provinces.open-api.vn/api/v2/p/${provObj.code}?depth=2`);
        if (!res.ok) throw new Error("v2 ward unavailable");
        const data = await res.json();
        const wards = (data.wards || []).map(w => w.name);
        vnWardsCache[provObj.code] = wards;
        window._vssVnWardsCacheV2 = vnWardsCache;
        return wards;
      } catch {
        return ["Phường Sài Gòn", "Phường Bến Thành", "Phường Tân Định", "Phường An Lạc", "Phường Tây Thạnh"];
      }
    }

    async function renderAreaPicker() {
      coAreaPanel.querySelectorAll("[data-area-tab]").forEach(t => t.classList.toggle("active", t.dataset.areaTab === areaSel.tab));
      const q = (coAreaSearch?.value || "").trim().toLowerCase();
      if (areaSel.tab === "prov") {
        const provs = await ensureProvinces();
        const filtered = q ? provs.filter(p => p.name.toLowerCase().includes(q)) : provs;
        coAreaList.innerHTML = filtered.length
          ? filtered.map(p => `<button type="button" class="area-picker-opt" data-prov-code="${p.code}">${esc(p.name)}</button>`).join("")
          : `<div style="padding:12px;font-size:12.5px;color:var(--vss-muted)">Không tìm thấy tỉnh/thành phù hợp.</div>`;
        coAreaList.querySelectorAll("[data-prov-code]").forEach(b => b.addEventListener("click", () => {
          areaSel.prov = provs.find(x => String(x.code) === b.dataset.provCode);
          areaSel.tab = "ward";
          if (coAreaSearch) coAreaSearch.value = "";
          coAreaInp.value = areaSel.prov.name;
          renderAreaPicker();
        }));
      } else {
        if (!areaSel.prov) { areaSel.tab = "prov"; renderAreaPicker(); return; }
        const wards = await ensureWards(areaSel.prov);
        const filtered = q ? wards.filter(w => w.toLowerCase().includes(q)) : wards;
        coAreaList.innerHTML = filtered.length
          ? filtered.map(w => `<button type="button" class="area-picker-opt" data-ward="${esc(w)}">${esc(w)}</button>`).join("")
          : `<div style="padding:12px;font-size:12.5px;color:var(--vss-muted)">Không tìm thấy phường/xã phù hợp.</div>`;
        coAreaList.querySelectorAll("[data-ward]").forEach(b => b.addEventListener("click", () => {
          areaSel.ward = b.dataset.ward;
          coAreaInp.value = `${areaSel.ward}, ${areaSel.prov.name}`;
          coAreaPanel.classList.add("hidden");
        }));
      }
    }
    coAreaInp?.addEventListener("click", () => { coAreaPanel.classList.toggle("hidden"); if (!coAreaPanel.classList.contains("hidden")) renderAreaPicker(); });
    coAreaSearch?.addEventListener("input", renderAreaPicker);
    coAreaPanel?.querySelectorAll("[data-area-tab]").forEach(t => t.addEventListener("click", () => { areaSel.tab = t.dataset.areaTab; if (coAreaSearch) coAreaSearch.value = ""; renderAreaPicker(); }));
    document.addEventListener("click", e => { if (coAreaPanel && !e.target.closest("#coAreaPanel") && e.target !== coAreaInp) coAreaPanel.classList.add("hidden"); });

    // Invoice helper: Use shipping address & toggle personal/company placeholder
    document.getElementById("btnInvUseShip")?.addEventListener("click", () => {
      const full = [document.getElementById("coAddress").value.trim(), document.getElementById("coArea").value.trim()].filter(Boolean).join(", ");
      document.getElementById("invAddr").value = full;
      toast("Đã điền địa chỉ giao hàng vào hóa đơn");
    });
    app.querySelectorAll('input[name="invType"]').forEach(r => r.addEventListener("change", () => {
      const isPers = r.value === "personal";
      document.getElementById("invCompany").placeholder = isPers ? "Họ và tên người mua" : "Tên công ty / đơn vị";
      document.getElementById("invTax").placeholder = isPers ? "CCCD (12 chữ số, không bắt buộc)" : "Mã số thuế (10 hoặc 14 ký tự)";
    }));

    // Copy STK & Transfer Note buttons + 1-tap Voucher chips + Est Delivery + Street Validation
    document.getElementById("btnCopyStk")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(CFG.bankInfo.accountNo).catch(() => {});
      toast(`Đã sao chép STK: ${CFG.bankInfo.accountNo}`);
    });
    document.getElementById("btnCopyCkNote")?.addEventListener("click", () => {
      const txt = document.getElementById("coTransferNote")?.textContent || "";
      navigator.clipboard?.writeText(txt).catch(() => {});
      toast(`Đã sao chép nội dung CK: ${txt}`);
    });
    app.querySelectorAll("[data-quick-voucher]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!state.user) {
          toast("Vui lòng đăng nhập / đăng ký thành viên để mở khóa Voucher ưu đãi!");
          switchAuthTab("login");
          openDialog("authDialog");
          return;
        }
        const code = btn.dataset.quickVoucher;
        state.appliedVoucher = state.appliedVoucher === code ? null : code;
        if (state.appliedVoucher) toast(`Đã áp dụng mã ${code}`);
        renderCheckout();
      });
    });

    const coAddrInp = document.getElementById("coAddress");
    const coAddrMenu = document.getElementById("coAddrMenu");
    const coAreaErr = document.getElementById("coAreaErr");
    const coAddrErr = document.getElementById("coAddrErr");
    const coEstBox = document.getElementById("coEstBox");

    function updateEstDeliveryBox() {
      const areaVal = (coAreaInp?.value || "").trim();
      const addrVal = (coAddrInp?.value || "").trim();
      if (areaVal && addrVal.length >= 4) {
        const isHcm = /hồ chí minh/i.test(areaVal);
        const now = new Date();
        const d1 = new Date(now.getTime() + (isHcm ? 1 : 3) * 86400000);
        const d2 = new Date(now.getTime() + (isHcm ? 2 : 5) * 86400000);
        const fmt = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
        coEstBox.innerHTML = `🚚 <strong>Dự kiến giao hàng:</strong> Từ ngày <strong>${fmt(d1)} - ${fmt(d2)}</strong> (${isHcm ? "Nội thành TP.HCM" : "Giao hàng toàn quốc"}).`;
        coEstBox.classList.remove("hidden");
      } else {
        coEstBox.classList.add("hidden");
      }
    }
    updateEstDeliveryBox();

    let streetTimer = null;
    coAddrInp?.addEventListener("focus", () => {
      if (!(coAreaInp?.value || "").trim()) {
        coAreaInp.classList.add("input-invalid");
        coAreaErr.classList.remove("hidden");
      }
      const pairs = readStore("vss_recent_addr_objs", []);
      if (pairs.length && !coAddrInp.value.trim()) {
        coAddrMenu.innerHTML = pairs.map((item, idx) => `
          <div class="co-ac-item" data-pair-idx="${idx}">
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><strong>${esc(item.addr)}</strong><br><span style="font-size:11.5px;color:var(--vss-muted)">${esc(item.area)}</span></span>
            <button type="button" class="co-ac-del" data-pair-del="${idx}" aria-label="Xóa">×</button>
          </div>`).join("");
        coAddrMenu.classList.remove("hidden");
        coAddrMenu.querySelectorAll("[data-pair-idx]").forEach(row => row.addEventListener("mousedown", e => {
          if (e.target.closest(".co-ac-del")) return;
          const pick = pairs[Number(row.dataset.pairIdx)];
          if (pick) {
            coAddrInp.value = pick.addr;
            if (pick.area) { coAreaInp.value = pick.area; coAreaInp.classList.remove("input-invalid"); coAreaErr.classList.add("hidden"); }
            coAddrMenu.classList.add("hidden");
            updateEstDeliveryBox();
          }
        }));
        coAddrMenu.querySelectorAll("[data-pair-del]").forEach(btn => btn.addEventListener("mousedown", e => {
          e.preventDefault(); e.stopPropagation();
          pairs.splice(Number(btn.dataset.pairDel), 1);
          writeStore("vss_recent_addr_objs", pairs);
          coAddrMenu.classList.add("hidden");
        }));
      }
    });
    coAddrInp?.addEventListener("input", () => {
      const areaVal = (coAreaInp?.value || "").trim();
      const q = coAddrInp.value.trim();
      coAddrInp.classList.remove("input-invalid");
      coAddrErr.classList.add("hidden");
      if (!areaVal) { coAreaInp.classList.add("input-invalid"); coAreaErr.classList.remove("hidden"); }
      updateEstDeliveryBox();
      clearTimeout(streetTimer);
      if (areaVal && q.length >= 4) {
        streetTimer = setTimeout(async () => {
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=4&countrycodes=vn&q=${encodeURIComponent(q + ", " + areaVal)}`);
            const hits = await res.json();
            if (Array.isArray(hits) && hits.length) {
              coAddrMenu.innerHTML = hits.map(h => {
                const shortName = h.display_name.split(",").slice(0, 2).join(", ");
                return `<div class="co-ac-item" data-street-hit="${esc(shortName)}"><span>📍 ${esc(shortName)}</span></div>`;
              }).join("");
              coAddrMenu.classList.remove("hidden");
              coAddrMenu.querySelectorAll("[data-street-hit]").forEach(r => r.addEventListener("mousedown", () => {
                coAddrInp.value = r.dataset.streetHit;
                coAddrMenu.classList.add("hidden");
                updateEstDeliveryBox();
              }));
            }
          } catch { /* ignore */ }
        }, 420);
      }
    });
    coAddrInp?.addEventListener("blur", () => {
      setTimeout(() => coAddrMenu.classList.add("hidden"), 180);
      const v = coAddrInp.value.trim();
      if (v && (v.length < 4 || /^[^a-zA-Z0-9À-ỹ]+$/.test(v))) {
        coAddrInp.classList.add("input-invalid");
        coAddrErr.classList.remove("hidden");
      }
    });

    app.querySelectorAll('input[name="pay"]').forEach(r => {
      r.addEventListener("change", () => {
        const showQr = r.value === "QR" || r.value === "BANK";
        document.getElementById("qrBox").classList.toggle("hidden", !showQr);
        document.getElementById("codNoteBox")?.classList.toggle("hidden", r.value !== "COD");
      });
    });

    document.getElementById("btnApplyVoucher").addEventListener("click", () => {
      if (!state.user) {
        toast("Vui lòng đăng nhập / đăng ký thành viên để sử dụng mã giảm giá!");
        switchAuthTab("login");
        openDialog("authDialog");
        return;
      }
      const code = document.getElementById("voucherInput").value.trim().toUpperCase();
      if (!code) { state.appliedVoucher = null; renderCheckout(); return; }
      if (CFG.vouchers[code]) {
        state.appliedVoucher = code;
        toast(`Đã áp dụng mã ${code}: ${CFG.vouchers[code].label}`);
      } else {
        toast("Mã khuyến mãi chưa hợp lệ (thử: VSS10, WELCOME, SS26)");
      }
      renderCheckout();
    });

    document.getElementById("checkoutForm").addEventListener("submit", async e => {
      e.preventDefault();
      const payVal = app.querySelector('input[name="pay"]:checked')?.value || "COD";
      const payLabels = {
        COD: "Thanh toán khi giao hàng (COD)",
        BANK: "Chuyển khoản qua ngân hàng",
        QR: "Chuyển khoản qua QR - Techcombank"
      };
      const totals = calcCartTotals();
      const order = {
        code: `VSS-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`,
        createdAt: new Date().toLocaleString("vi-VN"),
        customer: {
          fullName: document.getElementById("coName").value.trim(),
          phone: "+84" + document.getElementById("coPhone").value.trim().replace(/^(\+84|0+)/, ""),
          email: document.getElementById("coEmail").value.trim(),
          address: document.getElementById("coAddress").value.trim(),
          wardDistrictProvince: document.getElementById("coArea").value.trim(),
          note: document.getElementById("coNote").value.trim()
        },
        items: [...state.cart],
        ...totals,
        payment: payVal,
        paymentLabel: payLabels[payVal],
        confirmCall: document.getElementById("coConfirmCall").checked,
        invoice: {
          requested: document.getElementById("invCheck").checked,
          company: document.getElementById("invCompany").value.trim(),
          taxCode: document.getElementById("invTax").value.trim(),
          email: document.getElementById("invEmail").value.trim()
        }
      };

      state.orders.unshift(order);
      writeStore(KEYS.orders, state.orders);
      saveRecentHistory("vss_recent_names", order.customer.fullName);
      saveRecentHistory("vss_recent_phones", order.customer.phone.replace(/^\+84/, ""));
      saveRecentHistory("vss_recent_addrs", order.customer.address);
      const addrPairs = readStore("vss_recent_addr_objs", []).filter(x => x.addr !== order.customer.address);
      addrPairs.unshift({ addr: order.customer.address, area: order.customer.wardDistrictProvince });
      writeStore("vss_recent_addr_objs", addrPairs.slice(0, 7));
      if (totals.voucherCode) {
        const uses = readStore("vss_voucher_uses", {});
        uses[totals.voucherCode] = (uses[totals.voucherCode] || 0) + 1;
        writeStore("vss_voucher_uses", uses);
      }
      if (state.user?.email) {
        writeStore("vss_last_shipping_" + state.user.email.toLowerCase(), {
          fullName: order.customer.fullName,
          phone: order.customer.phone,
          email: order.customer.email,
          address: order.customer.address,
          wardDistrictProvince: order.customer.wardDistrictProvince
        });
      }
      state.cart = [];
      state.appliedVoucher = null;
      writeStore(KEYS.cart, state.cart);

      const mail = await window.VSSEmail.dispatch(window.VSSEmail.buildOrderEmail(order));
      updateCounters();
      showEmailPreview(mail, `ĐẶT HÀNG THÀNH CÔNG (${order.code})`);
      location.hash = "#/";
    });
  }

  function renderAbout() {
    updateHeaderNavState("about");
    app.innerHTML = `
      <section class="about-centered">
        <h1>Về VSS LABEL</h1>
        <p>VSS LABEL là thương hiệu thời trang nữ được thành lập tại Việt Nam 2026, hướng đến hình ảnh người phụ nữ tự tin, nữ tính và hiện đại.</p>
        <p>VSS tập trung vào những thiết kế tối giản, tinh tế và dễ ứng dụng, nhưng vẫn có điểm nhấn riêng. Mỗi sản phẩm được chăm chút từ chất liệu đến form dáng, giúp tôn lên vẻ đẹp cá nhân và mang lại sự tự tin khi mặc.</p>
        <p>Tại VSS LABEL, chúng tôi tạo ra những thiết kế dành cho người phụ nữ bạn đang trở thành — rõ nét hơn, tinh gọn hơn và có sức hút hơn.</p>
        <p class="about-tagline">"Made for you<br>To make you feel more like yourself."</p>
      </section>
    `;
  }

  function renderContact() {
    updateHeaderNavState("about");
    app.innerHTML = `
      <div class="breadcrumb"><a href="#/">Trang chủ</a> / <strong>Liên hệ</strong></div>
      <section class="contact-grid">
        <div class="contact-form">
          <h1>GỬI TIN NHẮN CHO VSS</h1>
          <form id="contactMsgForm">
            <div class="co-ac-wrap">
              <input id="ctName" class="underline-field" type="text" autocomplete="off" required placeholder="Họ và tên">
              <div class="co-ac-menu hidden" id="ctNameMenu"></div>
            </div>
            <div class="field-row" style="gap:18px">
              <div class="co-ac-wrap" style="flex:1">
                <input id="ctPhone" class="underline-field" type="tel" autocomplete="off" required placeholder="Số điện thoại">
                <div class="co-ac-menu hidden" id="ctPhoneMenu"></div>
              </div>
              <input id="ctEmail" class="underline-field" type="email" required placeholder="Email">
            </div>
            <textarea class="underline-field" rows="4" required placeholder="Nội dung" style="border:1px solid #BDBDBD;padding:12px;margin-top:4px"></textarea>
            <button type="submit" class="btn-outline" style="padding:10px 30px">GỬI</button>
            <p id="contactSentMsg" style="font-size:13px;color:var(--vss-wine);margin-top:10px" role="status"></p>
          </form>

          <div class="contact-info-block">
            <h2>THÔNG TIN LIÊN HỆ</h2>
            <div class="ci-group">
              <strong>Hotline &amp; dịch vụ khách hàng</strong>
              <a href="tel:0703030331" class="smart-phone-link" data-phone="0703030331">${esc(CFG.hotline)}</a><br>
              <a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>
            </div>
            <div class="ci-group">
              <strong>Hợp tác &amp; kinh doanh</strong>
              <a href="mailto:${esc(CFG.collabEmail || "collab@vsslabel.com")}">${esc(CFG.collabEmail || "collab@vsslabel.com")}</a>
            </div>
            <div class="ci-group">
              <strong>Thời gian hỗ trợ</strong>
              <span>${esc(CFG.hours)}</span>
            </div>
          </div>
        </div>
        <div class="contact-visual">
          <img src="assets/brand/contact-ss.jpg" alt="VSS LABEL Monogram">
        </div>
      </section>
    `;
    document.getElementById("contactMsgForm").addEventListener("submit", e => {
      e.preventDefault();
      document.getElementById("contactSentMsg").textContent = "Đã ghi nhận tin nhắn của bạn. Cảm ơn bạn đã liên hệ VSS LABEL!";
      e.target.reset();
    });
    // Reuse order history dropdown for Contact Name & Phone
    function bindContactHistory(inputId, menuId, storeKey) {
      const inp = document.getElementById(inputId);
      const menu = document.getElementById(menuId);
      if (!inp || !menu) return;
      function show() {
        const list = readStore(storeKey, []);
        if (!list.length) { menu.classList.add("hidden"); return; }
        menu.innerHTML = list.map(v => `<div class="co-ac-item" data-val="${esc(v)}"><span>${esc(v)}</span></div>`).join("");
        menu.classList.remove("hidden");
        menu.querySelectorAll(".co-ac-item").forEach(r => r.addEventListener("mousedown", () => { inp.value = r.dataset.val; menu.classList.add("hidden"); }));
      }
      inp.addEventListener("focus", show);
      inp.addEventListener("click", show);
      inp.addEventListener("blur", () => setTimeout(() => menu.classList.add("hidden"), 160));
    }
    bindContactHistory("ctName", "ctNameMenu", "vss_recent_names");
    bindContactHistory("ctPhone", "ctPhoneMenu", "vss_recent_phones");
  }

  function renderCareers() {
    updateHeaderNavState("about");
    const isEn = window.VSSI18n?.getLang() === "en";
    const jobs = window.VSS_JOBS || [];
    const pick = j => (isEn && j.en ? { ...j, ...j.en } : j);
    app.innerHTML = `
      <div class="breadcrumb"><a href="#/">${isEn ? "Home" : "Trang chủ"}</a> / <strong>${isEn ? "Careers" : "Tuyển dụng"}</strong></div>
      <section class="section" style="padding-top:26px">
        <h1 class="section-title">${isEn ? "CAREERS — VSS LABEL" : "TUYỂN DỤNG — VSS LABEL"}</h1>
        <p class="section-subtitle">${isEn ? "Join the young, creative team at VSS LABEL. Click any role to view full details." : "Gia nhập đội ngũ trẻ trung, sáng tạo của VSS LABEL. Bấm vào từng vị trí để xem chi tiết."}</p>
        <div class="careers-grid">
          ${jobs.map(rawJ => {
            const j = pick(rawJ);
            return `
            <button type="button" class="job-card" data-job-id="${esc(rawJ.id)}">
              <span class="job-card-tag">${esc(j.dept)}</span>
              <h3 style="margin:8px 0 6px">${esc(j.title)}</h3>
              <p style="margin:0 0 12px;color:var(--vss-muted)">${esc(j.summary)}</p>
              <div class="job-card-foot" style="display:flex;justify-content:flex-end;align-items:center;margin-top:auto;padding-top:10px;border-top:1px solid var(--vss-border);width:100%">
                <span class="job-card-cta" style="margin:0">${isEn ? "View details ›" : "Xem chi tiết ›"}</span>
              </div>
            </button>`;
          }).join("")}
        </div>
      </section>
    `;
    app.querySelectorAll("[data-job-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rawJob = jobs.find(x => x.id === btn.dataset.jobId);
        if (!rawJob) return;
        const enNow = window.VSSI18n?.getLang() === "en";
        const job = enNow && rawJob.en ? { ...rawJob, ...rawJob.en } : rawJob;
        document.getElementById("jobDialogTitle").textContent = job.title.toUpperCase();
        document.getElementById("jobDialogBody").innerHTML = `
          <div class="job-dept-sub"><strong>${enNow ? "Department:" : "Bộ phận:"}</strong> ${esc(job.dept)}</div>
          <div class="job-modal-grid">
            <div class="job-modal-col">
              <h3>${enNow ? "1. Job Description" : "1. Mô tả công việc"}</h3>
              <ul>${job.responsibilities.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
              <h3>${enNow ? "2. Requirements" : "2. Yêu cầu ứng viên"}</h3>
              <ul>${job.requirements.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
            </div>
            <div class="job-modal-col">
              <h3>${enNow ? "3. Benefits & Perks" : "3. Quyền lợi & Phúc lợi"}</h3>
              <ul>
                ${job.benefits.map(r => `<li>${esc(r)}</li>`).join("")}
                <li>${enNow ? "Performance bonuses, holiday/birthday gifts, and exclusive VSS LABEL staff discounts." : "Thưởng hiệu suất, lễ Tết, sinh nhật và chính sách ưu đãi mua hàng nội bộ VSS LABEL."}</li>
                <li>${enNow ? "Young, transparent workplace with clear career progression." : "Môi trường làm việc trẻ trung, minh bạch, có lộ trình phát triển rõ ràng."}</li>
              </ul>
              <div class="job-meta-plain">
                <div><strong>${enNow ? "Compensation:" : "Mức lương:"}</strong> <span style="color:var(--vss-wine);font-weight:700">${esc(job.salary)}</span></div>
                <div><strong>${enNow ? "Schedule:" : "Thời gian:"}</strong> ${esc(job.type)}</div>
                <div><strong>${enNow ? "Location:" : "Địa điểm:"}</strong> ${enNow ? "24–26 Street No. 9 (Huong Lo 5), An Lac Ward, Binh Tan, HCMC" : "24–26 Đường số 9 (KDC Hương Lộ 5), P. An Lạc, Bình Tân, TP.HCM"}</div>
              </div>
              <div class="job-apply-card">
                <h3 style="margin-bottom:6px">${enNow ? "4. How to Apply" : "4. Cách thức ứng tuyển"}</h3>
                <p style="margin:0 0 12px">${enNow
                  ? `Send your CV (plus Portfolio for Design/Creative roles) to <strong><a href="mailto:hrteamvss@gmail.com">hrteamvss@gmail.com</a></strong><br>Subject line: <strong>APPLY - [${esc(job.title)}] - [Your Full Name]</strong>`
                  : `Gửi CV (kèm Portfolio với vị trí Thiết kế / Sáng tạo) về email <strong><a href="mailto:hrteamvss@gmail.com">hrteamvss@gmail.com</a></strong><br>Cú pháp tiêu đề: <strong>UT - [${esc(job.title)}] - [Họ tên]</strong>`}</p>
                <a href="mailto:hrteamvss@gmail.com?subject=${encodeURIComponent(`${enNow ? "APPLY" : "UT"} - ${job.title} - `)}" class="btn-primary" style="display:inline-block;padding:10px 20px;font-size:12px">${enNow ? "APPLY VIA EMAIL" : "ỨNG TUYỂN QUA EMAIL"}</a>
              </div>
            </div>
          </div>
        `;
        openDialog("jobDialog");
      });
    });
  }

  function renderPolicy(slug) {
    const pol = window.VSS_POLICIES[slug] || window.VSS_POLICIES.shipping;
    app.innerHTML = `
      <div class="breadcrumb"><a href="#/">Trang chủ</a> / <strong>${esc(pol.title)}</strong></div>
      <div class="static-content">
        <h1>${esc(pol.title)}</h1>
        ${pol.body}
      </div>
    `;
  }

  // =========================================================================
  // AUTH MODAL (Login + Register with NO datepicker DOB dd/mm/yyyy!)
  // =========================================================================
  function switchAuthTab(tab) {
    const dlg = document.getElementById("authDialog");
    const tabsBar = dlg.querySelector(".modal-tabs");
    const loginTab = document.getElementById("tabLogin");
    const regTab = document.getElementById("tabRegister");
    const loginForm = document.getElementById("loginForm");
    const regForm = document.getElementById("registerForm");
    const accView = document.getElementById("accountView");

    if (state.user) {
      dlg.classList.add("modal-member");
      tabsBar.classList.add("hidden");
      loginForm.classList.add("hidden");
      regForm.classList.add("hidden");
      accView.classList.remove("hidden");
      const memberRec = state.members.find(m => m.email.toLowerCase() === (state.user.email || "").toLowerCase());
      const welcomeMail = window.VSSEmail.loadLog().find(m => m.type === "welcome" && m.to.toLowerCase() === (state.user.email || "").toLowerCase());
      const rawRegDate = state.user.registeredAt || memberRec?.createdAt || welcomeMail?.createdAt || new Date().toLocaleDateString("vi-VN");
      const dateMatch = String(rawRegDate).match(/(\d{1,2}\/\d{1,2}\/\d{4})/);
      const regDateDisplay = dateMatch ? dateMatch[1] : String(rawRegDate).split(/\s+/).pop();
      const vUses = readStore("vss_voucher_uses", {});
      const vouchersHtml = Object.entries(CFG.vouchers).map(([code, v]) => {
        const used = vUses[code] || 0;
        return `
        <div class="member-voucher-card">
          <div>
            <strong>${esc(code)}</strong> — ${esc(v.label)}<br>
            <span style="font-size:11.5px;color:var(--vss-muted)">Hạn dùng: ${esc(v.expiry || "31/12/2027")} · Đã dùng: ${used} lần</span>
          </div>
          <button type="button" class="btn-outline" data-copy-voucher="${esc(code)}" style="padding:5px 12px;font-size:11px">Sao chép</button>
        </div>`;
      }).join("");
      const rawTier = state.user.tier || "Tiêu chuẩn";
      const tierDisplay = rawTier === "Standard" ? "Tiêu chuẩn" : rawTier;
      const voucherCount = Object.keys(CFG.vouchers).length;
      const isEnLang = window.VSSI18n?.getLang() === "en";
      const guideImgSrc = isEnLang ? "assets/brand/body-guide-en.png?v=4.9" : "assets/brand/body-guide-vi.png?v=4.9";
      let isEditingInfo = !state.user.dob || !state.user.phone;
      let draftGender = state.user.gender || "Nữ";

      const pencilSvg = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.6 2.1a1.5 1.5 0 0 1 2.1 2.1L5.6 12.3 2.5 13.2l.9-3.1 8.2-8z"/><path d="M10.2 3.5l2.1 2.1"/></svg>`;

      accView.innerHTML = `
        <div class="member-panel" data-member-panel="main">
          <div class="member-profile-head">
            <div>
              <h2 style="margin:0;font-size:19px;font-weight:700">Xin chào, ${esc(state.user.fullName)}!</h2>
              <p style="margin:4px 0 0;font-size:12px;color:var(--vss-muted)">Thành viên chính thức VSS LABEL</p>
            </div>
            <span class="member-tier-badge">${esc(tierDisplay)}</span>
          </div>
          <div class="member-info-card" id="memberInfoCard"></div>
          <div class="member-menu-list">
            <button type="button" class="member-menu-row" data-member-open="vouchers">
              <div>
                <span><span>VOUCHER CỦA TÔI</span> (${voucherCount})</span>
                <small>Xem mã ưu đãi &amp; sao chép nhanh</small>
              </div>
              <span style="font-size:18px">›</span>
            </button>
            <button type="button" class="member-menu-row" data-member-open="measures">
              <div>
                <span>SỐ ĐO CƠ THỂ &amp; GỢI Ý SIZE</span>
                <small>Cập nhật số đo để AI tự gợi ý size chuẩn</small>
              </div>
              <span style="font-size:18px">›</span>
            </button>
          </div>
          <button type="button" class="btn-logout-brand" id="btnLogout">ĐĂNG XUẤT</button>
        </div>

        <div class="member-panel hidden" data-member-panel="vouchers">
          <button type="button" class="member-sub-back" data-member-back>← Quay lại · VOUCHER</button>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${vouchersHtml}
          </div>
        </div>

        <div class="member-panel hidden" data-member-panel="measures">
          <button type="button" class="member-sub-back" data-member-back>← Quay lại · SỐ ĐO CƠ THỂ</button>
          <div class="bm-sub-layout">
            <div class="bm-guide-card">
              <img id="bmGuideImg" class="bm-guide-img" src="${guideImgSrc}" alt="Hướng dẫn vị trí đo cơ thể">
            </div>
            <div class="body-measure-grid">
              <div class="bm-field"><label for="mHeight">Chiều cao (cm)</label><input id="mHeight" type="number" placeholder="VD: 164" value="${esc(state.user.measurements?.height || "")}"></div>
              <div class="bm-field"><label for="mWeight">Cân nặng (kg)</label><input id="mWeight" type="number" placeholder="VD: 48" value="${esc(state.user.measurements?.weight || "")}"></div>
              <div class="bm-field"><label for="mBust">1. Vòng ngực (cm)</label><input id="mBust" type="number" placeholder="VD: 84" value="${esc(state.user.measurements?.bust || "")}"></div>
              <div class="bm-field"><label for="mArm">2. Bắp tay (cm)</label><input id="mArm" type="number" placeholder="VD: 25" value="${esc(state.user.measurements?.arm || "")}"></div>
              <div class="bm-field"><label for="mWaist">3. Vòng eo (cm)</label><input id="mWaist" type="number" placeholder="VD: 64" value="${esc(state.user.measurements?.waist || "")}"></div>
              <div class="bm-field"><label for="mLowWaist">4. Eo dưới rốn (cm)</label><input id="mLowWaist" type="number" placeholder="VD: 76" value="${esc(state.user.measurements?.lowWaist || "")}"></div>
              <div class="bm-field"><label for="mHip">5. Vòng mông (cm)</label><input id="mHip" type="number" placeholder="VD: 90" value="${esc(state.user.measurements?.hip || "")}"></div>
              <div class="bm-field"><label for="mThigh">6. Vòng đùi (cm)</label><input id="mThigh" type="number" placeholder="VD: 50" value="${esc(state.user.measurements?.thigh || "")}"></div>
            </div>
            <button type="button" class="btn-primary btn-full" id="btnSaveMeasures" style="padding:11px;font-size:12px">Lưu số đo cơ thể</button>
          </div>
        </div>
      `;

      function renderInfoCard() {
        const card = document.getElementById("memberInfoCard");
        if (!card) return;
        const genderVal = state.user.gender || "Nữ";
        const dobEditable = !state.user.dob;
        card.innerHTML = `
          <div class="member-info-head">
            <span class="member-info-title">THÔNG TIN</span>
            <button type="button" class="member-edit-btn ${isEditingInfo ? "is-editing" : ""}" id="btnToggleEditInfo" aria-label="Chỉnh sửa thông tin">
              ${pencilSvg}
              <span>${isEditingInfo ? "Đang sửa" : "Chỉnh sửa"}</span>
            </button>
          </div>
          <div class="member-info-rows">
            <div class="member-info-row">
              <span class="member-info-key">Email</span>
              ${isEditingInfo
                ? `<input id="accEmailInput" class="member-info-input" type="email" value="${esc(state.user.email || "")}" placeholder="Nhập Email của bạn">`
                : `<span class="member-info-val">${esc(state.user.email || "—")}</span>`}
            </div>
            <div class="member-info-row">
              <span class="member-info-key">Số điện thoại</span>
              ${isEditingInfo
                ? `<input id="accPhoneInput" class="member-info-input" type="tel" value="${esc(state.user.phone || "")}" placeholder="Số điện thoại">`
                : `<span class="member-info-val">${esc(state.user.phone || "—")}</span>`}
            </div>
            <div class="member-info-row">
              <span class="member-info-key">Giới tính</span>
              ${isEditingInfo
                ? `<div class="member-gender-pills" role="group" aria-label="Giới tính">
                     <button type="button" class="member-gender-pill ${draftGender !== "Nam" ? "active" : ""}" data-gender-pick="Nữ">Nữ</button>
                     <button type="button" class="member-gender-pill ${draftGender === "Nam" ? "active" : ""}" data-gender-pick="Nam">Nam</button>
                   </div>`
                : `<span class="member-info-val">${esc(genderVal)}</span>`}
            </div>
            <div class="member-info-row">
              <span class="member-info-key">Ngày sinh</span>
              ${(isEditingInfo && dobEditable)
                ? `<input id="accDobInput" class="member-info-input" type="text" inputmode="numeric" maxlength="10" placeholder="Ngày sinh*" autocomplete="bday">`
                : `<span class="member-info-val ${isEditingInfo ? "is-locked" : ""}">${esc(state.user.dob || "—")}</span>`}
            </div>
            <div class="member-info-row">
              <span class="member-info-key">Thành viên từ</span>
              <span class="member-info-val ${isEditingInfo ? "is-locked" : ""}">${esc(regDateDisplay)}</span>
            </div>
          </div>
          ${isEditingInfo ? `
            <div class="member-info-actions">
              <button type="button" class="member-info-cancel" id="btnCancelProfileMeta">Hủy</button>
              <button type="button" class="member-info-save" id="btnSaveProfileMeta">LƯU THAY ĐỔI</button>
            </div>` : ""}
        `;

        const accDobEl = document.getElementById("accDobInput");
        if (accDobEl) attachSmartDobInput(accDobEl, "Ngày sinh*");

        document.getElementById("btnToggleEditInfo")?.addEventListener("click", () => {
          isEditingInfo = !isEditingInfo;
          draftGender = state.user.gender || "Nữ";
          renderInfoCard();
          applyLangToDom();
        });
        card.querySelectorAll("[data-gender-pick]").forEach(btn => {
          btn.addEventListener("click", () => {
            draftGender = btn.dataset.genderPick;
            card.querySelectorAll("[data-gender-pick]").forEach(b => b.classList.toggle("active", b === btn));
          });
        });
        document.getElementById("btnCancelProfileMeta")?.addEventListener("click", () => {
          isEditingInfo = false;
          draftGender = state.user.gender || "Nữ";
          renderInfoCard();
          applyLangToDom();
        });
        document.getElementById("btnSaveProfileMeta")?.addEventListener("click", () => {
          if (!saveProfileMeta()) return;
          isEditingInfo = false;
          writeStore(KEYS.user, state.user);
          writeStore(KEYS.members, state.members);
          renderInfoCard();
          applyLangToDom();
          toast("Đã lưu thông tin thành viên!");
        });
      }

      function saveProfileMeta() {
        const emailInput = document.getElementById("accEmailInput");
        const phoneInput = document.getElementById("accPhoneInput");
        const dobInput = document.getElementById("accDobInput");
        const prevEmail = (state.user.email || "").toLowerCase();

        if (emailInput) {
          const em = emailInput.value.trim();
          if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
            toast("Vui lòng nhập email hợp lệ.");
            emailInput.focus();
            return false;
          }
          state.user.email = em;
        }
        if (phoneInput) {
          const ph = phoneInput.value.trim();
          if (ph && !/^[0-9+\s()-]{8,15}$/.test(ph)) {
            toast("Số điện thoại chưa hợp lệ.");
            phoneInput.focus();
            return false;
          }
          if (ph) state.user.phone = ph;
        }
        if (isEditingInfo) {
          state.user.gender = draftGender;
        }
        if (dobInput && dobInput.value.trim()) {
          const val = dobInput.value.trim();
          const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(val);
          if (!m) {
            toast("Vui lòng nhập ngày sinh đúng định dạng dd/mm/yyyy (VD: 15/08/1999).");
            dobInput.focus();
            return false;
          }
          const dd = parseInt(m[1], 10), mm = parseInt(m[2], 10), yyyy = parseInt(m[3], 10);
          const maxYear = new Date().getFullYear();
          const checkDate = new Date(yyyy, mm - 1, dd);
          if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 1940 || yyyy > maxYear ||
              checkDate.getDate() !== dd || checkDate.getMonth() !== mm - 1 || checkDate.getFullYear() !== yyyy) {
            toast(`Ngày sinh chưa hợp lệ (ngày 01–31, tháng 01–12, năm 1940–${maxYear}).`);
            dobInput.focus();
            return false;
          }
          state.user.dob = val;
        }
        const rec = state.members.find(m => (m.email || "").toLowerCase() === prevEmail);
        if (rec) {
          rec.email = state.user.email;
          rec.phone = state.user.phone;
          rec.gender = state.user.gender;
          if (state.user.dob) rec.dob = state.user.dob;
        }
        return true;
      }

      renderInfoCard();

      const showMemberPanel = name => {
        accView.querySelectorAll("[data-member-panel]").forEach(p => {
          p.classList.toggle("hidden", p.dataset.memberPanel !== name);
        });
      };
      accView.querySelectorAll("[data-member-open]").forEach(btn => {
        btn.addEventListener("click", () => showMemberPanel(btn.dataset.memberOpen));
      });
      accView.querySelectorAll("[data-member-back]").forEach(btn => {
        btn.addEventListener("click", () => showMemberPanel("main"));
      });

      document.getElementById("btnSaveMeasures")?.addEventListener("click", () => {
        if (!saveProfileMeta()) return;
        state.user.measurements = {
          height: document.getElementById("mHeight").value.trim(),
          weight: document.getElementById("mWeight").value.trim(),
          bust: document.getElementById("mBust").value.trim(),
          waist: document.getElementById("mWaist").value.trim(),
          lowWaist: document.getElementById("mLowWaist").value.trim(),
          hip: document.getElementById("mHip").value.trim(),
          arm: document.getElementById("mArm").value.trim(),
          thigh: document.getElementById("mThigh").value.trim()
        };
        writeStore(KEYS.user, state.user);
        toast("Đã lưu thông tin & số đo cơ thể! Hệ thống sẽ tự gợi ý size trên từng sản phẩm.");
      });
      accView.querySelectorAll("[data-copy-voucher]").forEach(btn => {
        btn.addEventListener("click", () => {
          navigator.clipboard?.writeText(btn.dataset.copyVoucher).catch(() => {});
          toast(`Đã sao chép mã ${btn.dataset.copyVoucher}`);
        });
      });
      document.getElementById("btnLogout").addEventListener("click", () => {
        state.user = null;
        writeStore(KEYS.user, null);
        closeDialog("authDialog");
        toast("Đã đăng xuất");
      });
      return;
    }

    dlg.classList.remove("modal-member");
    tabsBar.classList.remove("hidden");
    accView.classList.add("hidden");
    const isLogin = tab === "login";
    loginTab.classList.toggle("active", isLogin);
    loginTab.setAttribute("aria-selected", String(isLogin));
    regTab.classList.toggle("active", !isLogin);
    regTab.setAttribute("aria-selected", String(!isLogin));
    loginForm.classList.toggle("hidden", !isLogin);
    regForm.classList.toggle("hidden", isLogin);
  }

  document.getElementById("tabLogin").addEventListener("click", () => { document.getElementById("forgotForm")?.classList.add("hidden"); switchAuthTab("login"); });
  document.getElementById("tabRegister").addEventListener("click", () => { document.getElementById("forgotForm")?.classList.add("hidden"); switchAuthTab("register"); });
  document.getElementById("btnAccount").addEventListener("click", () => { document.getElementById("forgotForm")?.classList.add("hidden"); switchAuthTab("login"); openDialog("authDialog"); });
  document.getElementById("btnForgot").addEventListener("click", () => {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("forgotForm").classList.remove("hidden");
    document.getElementById("forgotMsg").textContent = "";
  });
  document.getElementById("btnBackLogin")?.addEventListener("click", () => {
    document.getElementById("forgotForm").classList.add("hidden");
    switchAuthTab("login");
  });
  document.getElementById("forgotForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const em = document.getElementById("forgotEmail").value.trim();
    document.getElementById("forgotMsg").style.color = "#1B5E20";
    document.getElementById("forgotMsg").textContent = `Đã gửi hướng dẫn khôi phục mật khẩu tới ${em}. Vui lòng kiểm tra hộp thư của bạn!`;
  });
  document.getElementById("btnZaloOa")?.addEventListener("click", () => openDialog("zaloDialog"));

  // Auto-open Member Invite Popup after 16 seconds on page load/refresh (if not logged in)
  function tryOpenWelcomePromo() {
    if (state.user) return;
    if (document.querySelector("dialog[open]")) {
      setTimeout(tryOpenWelcomePromo, 4000);
      return;
    }
    const tops = PRODUCTS.filter(p => p.group === "ao");
    const pick = (tops.length ? tops : PRODUCTS)[Math.floor(Math.random() * (tops.length || PRODUCTS.length))];
    const img = pick?.colors?.[0]?.images?.[0] || "";
    const body = document.getElementById("welcomePromoBody");
    if (!body) return;
    body.innerHTML = `
      <div class="promo-visual">${img ? `<img src="${esc(img)}" alt="${esc(pick.shortName)}">` : ""}</div>
      <div class="promo-content">
        <h2>MỞ KHÓA ĐẶC QUYỀN — GIẢM NGAY 30K</h2>
        <ul>
          <li>Quà tặng sinh nhật &amp; mã <strong>WELCOME -30.000đ</strong></li>
          <li>AI gợi ý size chuẩn theo số đo riêng của bạn</li>
          <li>Ưu đãi sớm BST mới chỉ dành cho thành viên</li>
        </ul>
        <button type="button" class="btn-primary btn-full" id="btnPromoRegister">NHẬN ƯU ĐÃI NGAY</button>
      </div>
    `;
    document.getElementById("btnPromoRegister")?.addEventListener("click", () => {
      closeDialog("welcomePromoDialog");
      switchAuthTab("register");
      openDialog("authDialog");
    });
    openDialog("welcomePromoDialog");
  }
  setTimeout(tryOpenWelcomePromo, 16000);

  // Smart direct-typing DOB auto-validation (dd: 01–31, mm: 01–12, yyyy: 4 digits, NO native calendar popup!)
  function attachSmartDobInput(inp, defaultPh = "Ngày sinh*") {
    if (!inp) return;
    inp.addEventListener("focus", () => { if (!inp.value) inp.placeholder = "dd/mm/yyyy"; });
    inp.addEventListener("blur", () => { if (!inp.value) inp.placeholder = defaultPh; });
    inp.addEventListener("input", () => {
      let digits = inp.value.replace(/\D/g, "").slice(0, 8);
      if (digits.length >= 2) {
        let dd = parseInt(digits.slice(0, 2), 10);
        if (dd === 0) dd = 1;
        if (dd > 31) dd = 31;
        digits = String(dd).padStart(2, "0") + digits.slice(2);
      }
      if (digits.length >= 4) {
        let mm = parseInt(digits.slice(2, 4), 10);
        if (mm === 0) mm = 1;
        if (mm > 12) mm = 12;
        digits = digits.slice(0, 2) + String(mm).padStart(2, "0") + digits.slice(4);
      }
      let out = digits;
      if (digits.length > 4) out = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
      else if (digits.length > 2) out = `${digits.slice(0, 2)}/${digits.slice(2)}`;
      inp.value = out;
    });
  }
  const regDob = document.getElementById("regDob");
  attachSmartDobInput(regDob, "Ngày sinh*");

  document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pass = document.getElementById("loginPass").value;
    const found = state.members.find(m => m.email.toLowerCase() === email && m.pass === pass);
    if (!found) {
      document.getElementById("loginErr").textContent = "Email hoặc mật khẩu chưa đúng (hãy chuyển sang tab ĐĂNG KÝ để tạo tài khoản thử).";
      return;
    }
    state.user = {
      fullName: found.fullName,
      email: found.email,
      phone: found.phone,
      dob: found.dob,
      gender: found.gender,
      registeredAt: found.createdAt || new Date().toLocaleString("vi-VN"),
      tier: "Tiêu chuẩn"
    };
    writeStore(KEYS.user, state.user);
    closeDialog("authDialog");
    toast(`Chào mừng trở lại, ${found.fullName}!`);
  });

  document.getElementById("btnGoogleLogin")?.addEventListener("click", () => {
    const gName = "Khách hàng Google";
    const gEmail = "google.member@vsslabel.vn";
    const gPhone = "0901234567";
    const existing = state.members.find(m => m.email.toLowerCase() === gEmail);
    state.user = {
      fullName: existing?.fullName || gName,
      email: gEmail,
      phone: existing?.phone || gPhone,
      dob: existing?.dob || "",
      gender: existing?.gender || "Nữ",
      provider: "google",
      registeredAt: existing?.createdAt || new Date().toLocaleString("vi-VN"),
      tier: "Tiêu chuẩn"
    };
    writeStore(KEYS.user, state.user);
    renderAccountView();
    toast("Đăng nhập Google thành công! Vui lòng bổ sung ngày sinh & số đo.");
  });

  document.getElementById("registerForm").addEventListener("submit", async e => {
    e.preventDefault();
    const errEl = document.getElementById("regErr");
    errEl.textContent = "";
    const dob = regDob.value.trim();
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dob);
    if (!m) {
      errEl.textContent = "Vui lòng nhập đầy đủ ngày/tháng/năm sinh hợp lệ (dd/mm/yyyy).";
      return;
    }
    const dd = parseInt(m[1], 10), mm = parseInt(m[2], 10), yyyy = parseInt(m[3], 10);
    const maxYear = new Date().getFullYear();
    const checkDate = new Date(yyyy, mm - 1, dd);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 1940 || yyyy > maxYear ||
        checkDate.getDate() !== dd || checkDate.getMonth() !== mm - 1 || checkDate.getFullYear() !== yyyy) {
      errEl.textContent = `Ngày sinh chưa hợp lệ (ngày 01–31, tháng 01–12, năm 1940–${maxYear}).`;
      return;
    }
    const email = document.getElementById("regEmail").value.trim();
    if (state.members.some(x => x.email.toLowerCase() === email.toLowerCase())) {
      errEl.textContent = "Email này đã được đăng ký.";
      return;
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    const member = {
      fullName: document.getElementById("regName").value.trim(),
      phone: document.getElementById("regPhone").value.trim(),
      email,
      pass: document.getElementById("regPass").value,
      gender: document.querySelector('input[name="regGender"]:checked')?.value || "Nữ",
      dob,
      createdAt: nowStr
    };
    state.members.unshift(member);
    writeStore(KEYS.members, state.members);
    state.user = {
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      dob: member.dob,
      gender: member.gender,
      registeredAt: nowStr,
      tier: "Tiêu chuẩn"
    };
    writeStore(KEYS.user, state.user);

    const mail = await window.VSSEmail.dispatch(window.VSSEmail.buildWelcomeEmail(member));
    updateCounters();
    closeDialog("authDialog");
    showEmailPreview(mail, "ĐĂNG KÝ THÀNH CÔNG — EMAIL CHÀO MỪNG");
  });

  // =========================================================================
  // EMAIL PREVIEW & DEMO INBOX
  // =========================================================================
  function showEmailPreview(mail, heading) {
    state.lastEmail = mail;
    document.getElementById("emailDialogTitle").textContent = heading || "EMAIL THÔNG BÁO";
    document.getElementById("emailDialogBody").innerHTML = `
      <div class="email-frame">
        <div class="email-meta">
          <strong>Tới:</strong> ${esc(mail.toName)} &lt;${esc(mail.to)}&gt;<br>
          <strong>Tiêu đề:</strong> ${esc(mail.subject)}<br>
          <strong>Trạng thái:</strong> ${mail.relayStatus === "sent" ? "Đã gửi thật qua Relay" : "Bản xem trước thử nghiệm (đã lưu trong Hộp thư test)"}
        </div>
        ${mail.bodyHtml}
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap">
        <button type="button" class="btn-outline" id="btnDownloadMail">Tải file Email (.html)</button>
        <button type="button" class="btn-dark" data-close-mail>Hoàn tất</button>
      </div>
    `;
    document.getElementById("btnDownloadMail").addEventListener("click", () => window.VSSEmail.downloadHtml(mail));
    document.querySelector("[data-close-mail]").addEventListener("click", () => closeDialog("emailDialog"));
    openDialog("emailDialog");
  }

  function calcEstDelivery(createdAt) {
    const base = new Date();
    const d1 = new Date(base.getTime() + 2 * 86400000);
    const d2 = new Date(base.getTime() + 4 * 86400000);
    const fmt = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    return `${fmt(d1)} - ${fmt(d2)}`;
  }

  let orderTrackCtx = { fromChat: false, tab: "active", detailCode: null };

  function renderOrderTrackingModal() {
    const body = document.getElementById("inboxDialogBody");
    const titleEl = document.getElementById("inboxDialogTitle");
    const activeOrders = state.orders.filter(o => o.status !== "delivered");
    const deliveredOrders = state.orders.filter(o => o.status === "delivered");

    if (orderTrackCtx.detailCode) {
      const o = state.orders.find(x => x.code === orderTrackCtx.detailCode);
      if (o) {
        titleEl.textContent = `CHI TIẾT ĐƠN HÀNG ${o.code}`;
        const itemsHtml = (o.items || []).map(it => {
          const p = PRODUCTS.find(x => x.sku === it.sku || (it.name && it.name.includes(x.sku)));
          const cObj = p ? (p.colors[it.colorIdx] || p.colors.find(x => x.name === it.color) || p.colors[0]) : null;
          const thumb = it.img || (cObj?.images?.[0]) || "";
          const colorName = it.color || (cObj ? cObj.name : "");
          return `
            <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--vss-border)">
              ${thumb ? `<img src="${esc(thumb)}" alt="${esc(it.name)}" style="width:56px;height:74px;object-fit:cover;object-position:center 18%;border:1px solid var(--vss-border);flex-shrink:0">` : ""}
              <div style="flex:1;min-width:0">
                <div style="font-weight:600;font-size:13.5px">${esc(it.name || p?.shortName || it.sku)}</div>
                <div style="font-size:12px;color:var(--vss-muted);margin-top:2px">${colorName ? `${esc(colorName)} / ` : ""}Size ${esc(it.size)} × ${it.qty}</div>
              </div>
              <strong class="tabular" style="font-size:13.5px;white-space:nowrap">${money((it.price || p?.price || 0) * it.qty)}</strong>
            </div>`;
        }).join("");
        const fullAddr = [o.customer?.address, o.customer?.wardDistrictProvince, o.customer?.city].filter(Boolean).join(", ");
        body.innerHTML = `
          <div class="ot-topbar">
            <button type="button" class="ot-back-btn" id="btnOtBackList">← Quay lại danh sách đơn hàng</button>
            <span style="font-size:12px;color:var(--vss-wine);font-weight:600">${o.status === "delivered" ? "Giao hàng thành công" : "Đang vận chuyển"}</span>
          </div>
          <div class="ot-detail-grid">
            <div class="ot-left-sticky">
              <h3 style="font-size:13px;text-transform:uppercase;margin:0 0 10px">Thông tin nhận hàng</h3>
              <div style="font-size:13px;line-height:1.75;color:var(--vss-ink)">
                <div><strong>Người nhận:</strong> ${esc(o.customer?.fullName || "")}</div>
                <div><strong>Số điện thoại:</strong> ${esc(o.customer?.phone || "")}</div>
                <div><strong>Email:</strong> ${esc(o.customer?.email || "")}</div>
                <div><strong>Địa chỉ:</strong> ${esc(fullAddr)}</div>
                ${o.customer?.note ? `<div><strong>Ghi chú:</strong> ${esc(o.customer.note)}</div>` : ""}
                <div><strong>Thanh toán:</strong> ${esc(o.paymentLabel || "COD")}</div>
                <div><strong>Thời gian đặt:</strong> ${esc(o.createdAt || "")}</div>
                ${o.status === "delivered" ? `<div><strong>Giao thành công:</strong> <span style="color:var(--vss-wine);font-weight:600">${esc(o.deliveredAt || o.createdAt || "")}</span></div>` : ""}
              </div>
              ${o.status === "delivered" ? `<button type="button" class="btn-primary" id="btnOtReorderDetail" style="margin-top:16px;padding:10px 20px;font-size:12px">ĐẶT LẠI ĐƠN NÀY</button>` : ""}
            </div>
            <div>
              <h3 style="font-size:13px;text-transform:uppercase;margin:0 0 10px">Sản phẩm đã đặt (${(o.items || []).reduce((s, i) => s + (i.qty || 1), 0)})</h3>
              <div class="ot-items-scroll">${itemsHtml}</div>
              <div style="border-top:1px solid var(--vss-border);padding-top:10px;font-size:13px;display:grid;gap:6px">
                <div style="display:flex;justify-content:space-between"><span>Tạm tính</span><span class="tabular">${money(o.subtotal || o.total)}</span></div>
                <div style="display:flex;justify-content:space-between"><span>Phí vận chuyển</span><span class="tabular">${o.shipping ? money(o.shipping) : "Miễn phí"}</span></div>
                ${o.discount ? `<div style="display:flex;justify-content:space-between;color:var(--vss-wine)"><span>Giảm giá</span><span class="tabular">-${money(o.discount)}</span></div>` : ""}
                <div style="display:flex;justify-content:space-between;font-weight:700;font-size:15px;padding-top:6px;border-top:1px solid var(--vss-border)"><span>Tổng cộng</span><span class="tabular">${money(o.total)}</span></div>
              </div>
            </div>
          </div>
        `;
        document.getElementById("btnOtBackList").addEventListener("click", () => {
          orderTrackCtx.detailCode = null;
          renderOrderTrackingModal();
        });
        document.getElementById("btnOtReorderDetail")?.addEventListener("click", () => reorderIntoCart(o));
        return;
      }
    }

    titleEl.textContent = "THEO DÕI ĐƠN HÀNG";
    const list = orderTrackCtx.tab === "history" ? deliveredOrders : activeOrders;
    body.innerHTML = `
      ${orderTrackCtx.fromChat ? `<div class="ot-topbar"><button type="button" class="ot-back-btn" id="btnOtBackChat">← Quay lại VSS LABEL CARE</button></div>` : ""}
      <div class="ot-tabs">
        <button type="button" class="ot-tab ${orderTrackCtx.tab === "active" ? "active" : ""}" data-ot-tab="active">Đơn đang giao (${activeOrders.length})</button>
        <button type="button" class="ot-tab ${orderTrackCtx.tab === "history" ? "active" : ""}" data-ot-tab="history">Lịch sử đơn hàng — Đã nhận (${deliveredOrders.length})</button>
      </div>
      ${list.length ? list.map(o => {
        const est = o.estDelivery || calcEstDelivery(o.createdAt);
        const isDone = o.status === "delivered";
        return `
          <div class="ot-card">
            <div class="ot-card-head">
              <div>
                <strong style="font-size:14px">${esc(o.code)}</strong> — ${esc(o.customer?.fullName || "")}
                <div style="font-size:12px;color:var(--vss-muted);margin-top:2px">${esc(o.createdAt)} · ${esc(o.paymentLabel || "COD")}</div>
              </div>
              <strong class="tabular" style="font-size:14.5px">${money(o.total)}</strong>
            </div>
            <div class="ot-steps">
              <div class="ot-step done"><strong>1. Xác nhận đơn</strong>Đã tiếp nhận đơn hàng</div>
              <div class="ot-step done"><strong>2. Đang vận chuyển</strong>${isDone ? "Đã giao thành công" : "Đơn vị vận chuyển đang giao"}</div>
              <div class="ot-step ${isDone ? "done" : ""}"><strong>3. ${isDone ? "Giao hàng thành công" : "Dự kiến giao hàng"}</strong>${isDone ? `Nhận lúc: ${esc(o.deliveredAt || o.createdAt || "")}` : `Dự kiến ngày ${est} bạn sẽ nhận được hàng`}</div>
            </div>
            <div class="ot-card-actions">
              <button type="button" class="btn-outline" data-ot-detail="${esc(o.code)}" style="padding:6px 14px;font-size:11.5px">Xem chi tiết đơn</button>
              ${isDone
                ? `<button type="button" class="btn-primary" data-ot-reorder="${esc(o.code)}" style="padding:6px 14px;font-size:11.5px">Đặt lại đơn</button>`
                : `<button type="button" class="btn-dark" data-ot-receive="${esc(o.code)}" style="padding:6px 14px;font-size:11.5px">Đã nhận hàng</button>`}
            </div>
          </div>`;
      }).join("") : `<p style="font-size:13px;color:var(--vss-muted);text-align:center;padding:24px 0">${orderTrackCtx.tab === "history" ? "Chưa có đơn hàng nào trong lịch sử đã nhận." : "Bạn chưa có đơn hàng nào đang giao."}</p>`}
    `;

    const backChat = document.getElementById("btnOtBackChat");
    if (backChat) {
      backChat.addEventListener("click", () => {
        closeDialog("inboxDialog");
        chatPanel.classList.remove("hidden");
      });
    }
    body.querySelectorAll("[data-ot-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        orderTrackCtx.tab = btn.dataset.otTab;
        renderOrderTrackingModal();
      });
    });
    body.querySelectorAll("[data-ot-detail]").forEach(btn => {
      btn.addEventListener("click", () => {
        orderTrackCtx.detailCode = btn.dataset.otDetail;
        renderOrderTrackingModal();
      });
    });
    body.querySelectorAll("[data-ot-receive]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = state.orders.find(x => x.code === btn.dataset.otReceive);
        if (target) {
          target.status = "delivered";
          target.deliveredAt = new Date().toLocaleString("vi-VN");
          writeStore(KEYS.orders, state.orders);
          toast(`Đơn ${target.code} đã giao thành công lúc ${target.deliveredAt}.`);
          renderOrderTrackingModal();
        }
      });
    });
    body.querySelectorAll("[data-ot-reorder]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = state.orders.find(x => x.code === btn.dataset.otReorder);
        if (target) reorderIntoCart(target);
      });
    });
  }

  function reorderIntoCart(order) {
    state.cart = (order.items || []).map(it => {
      const p = PRODUCTS.find(x => x.sku === it.sku || (it.name && it.name.includes(x.sku)));
      const cObj = p ? (p.colors.find(c => c.slug === it.colorSlug || c.name === it.colorName || c.name === it.color) || p.colors[0]) : null;
      return {
        sku: p ? p.sku : it.sku,
        name: it.name || p?.shortName || it.sku,
        price: it.price || p?.price || 0,
        colorSlug: cObj?.slug || it.colorSlug || "",
        colorName: it.colorName || it.color || cObj?.name || "",
        size: it.size || "S",
        qty: it.qty || 1,
        img: it.img || cObj?.images?.[0] || cObj?.swatch || ""
      };
    }).filter(x => x.sku);
    writeStore(KEYS.cart, state.cart);
    updateCounters();
    closeDialog("inboxDialog");
    location.hash = "#/cart";
    toast(`Đã đưa đơn ${order.code} vào Giỏ hàng của bạn!`);
  }

  document.getElementById("btnOpenInbox").addEventListener("click", () => {
    orderTrackCtx = { fromChat: false, tab: "active", detailCode: null };
    renderOrderTrackingModal();
    openDialog("inboxDialog");
  });

  // =========================================================================
  // SEARCH, CART, MOBILE NAV, NEWSLETTER, CHAT, SCROLL EFFECTS
  // =========================================================================
  function openSearch() {
    openDialog("searchDialog");
    const inp = document.getElementById("searchInput");
    inp.value = "";
    document.getElementById("searchResultsWrap").innerHTML = "";
    try { inp.focus({ preventScroll: true }); } catch { inp.focus(); }
  }
  function renderSearch(q) {
    const k = q.trim().toLowerCase();
    const wrap = document.getElementById("searchResultsWrap");
    if (!k) { wrap.innerHTML = ""; return; }
    const list = PRODUCTS.filter(p => p.name.toLowerCase().includes(k) || p.sku.toLowerCase().includes(k) || p.material.toLowerCase().includes(k));
    wrap.innerHTML = list.length
      ? `<div class="product-grid">${list.map(renderCard).join("")}</div>`
      : `<p style="text-align:center;color:var(--vss-muted);margin:14px 0">Không tìm thấy sản phẩm phù hợp với "${esc(q)}".</p>`;
    bindCardEvents(wrap);
    wrap.querySelectorAll("a").forEach(a => a.addEventListener("click", () => closeDialog("searchDialog", true)));
  }
  document.getElementById("searchInput").addEventListener("input", e => renderSearch(e.target.value));
  document.getElementById("btnSearch").addEventListener("click", openSearch);
  document.getElementById("btnMobileSearch").addEventListener("click", openSearch);

  document.getElementById("btnCart").addEventListener("click", () => { renderCartDrawer(); openDialog("cartDialog"); });
  document.getElementById("btnViewFullCart").addEventListener("click", () => closeDialog("cartDialog", true));
  document.getElementById("btnGoCheckout").addEventListener("click", () => {
    closeDialog("cartDialog", true);
    window.scrollTo({ top: 0, behavior: "instant" });
    location.hash = state.cart.length ? "#/checkout" : "#/shop/all";
  });

  document.getElementById("btnMobileMenu").addEventListener("click", () => openDialog("mobileNavDialog"));
  document.querySelectorAll("[data-close-nav]").forEach(el => el.addEventListener("click", () => closeDialog("mobileNavDialog", true)));

  document.getElementById("newsletterForm").addEventListener("submit", e => {
    e.preventDefault();
    const isEn = window.VSSI18n?.getLang() === "en";
    const msgEl = document.getElementById("newsletterMsg");
    if (msgEl) {
      msgEl.innerHTML = isEn
        ? `<div class="newsletter-msg-ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg><span>You're subscribed to the latest VSS LABEL newsletter updates.</span></div>
           <div class="newsletter-msg-note">Note: Newsletter signup is not a member account yet.</div>
           <button type="button" class="newsletter-member-link" id="btnNewsletterJoinMember">Join Membership ›</button>`
        : `<div class="newsletter-msg-ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg><span>Bạn đã đăng ký nhận thông tin mới nhất từ bản tin VSS LABEL.</span></div>
           <div class="newsletter-msg-note">Lưu ý: Đây là đăng ký nhận bản tin (chưa phải tài khoản thành viên).</div>
           <button type="button" class="newsletter-member-link" id="btnNewsletterJoinMember">Đăng ký thành viên ›</button>`;
      document.getElementById("btnNewsletterJoinMember")?.addEventListener("click", () => {
        renderAccountView();
        document.querySelector('[data-auth-tab="register"]')?.click();
        openDialog("authDialog");
      });
    }
    e.target.reset();
  });

  // Password visibility toggle (eye icon)
  document.querySelectorAll("[data-toggle-pass]").forEach(btn => {
    btn.addEventListener("click", () => {
      const inp = document.getElementById(btn.dataset.togglePass);
      if (!inp) return;
      const isPwd = inp.type === "password";
      inp.type = isPwd ? "text" : "password";
      btn.style.color = isPwd ? "var(--vss-wine)" : "var(--vss-muted)";
    });
  });

  // Language switcher: VI / EN in-place without page jump or closing menu
  function applyLangToDom() {
    window.VSSI18n?.apply(document.body);
    const bmImg = document.getElementById("bmGuideImg");
    if (bmImg) {
      const nextSrc = window.VSSI18n?.getLang() === "en" ? "assets/brand/body-guide-en.png?v=4.9" : "assets/brand/body-guide-vi.png?v=4.9";
      if (bmImg.getAttribute("src") !== nextSrc) bmImg.setAttribute("src", nextSrc);
    }
  }
  function switchLanguage(next) {
    if (window.VSSI18n?.getLang() === next) return;
    const sx = window.scrollX, sy = window.scrollY;
    window.VSSI18n?.setLang(next);
    sessionStorage.removeItem("vss_chat_session_v1");
    renderChatHome();
    applyLangToDom();
    window.scrollTo({ left: sx, top: sy, behavior: "instant" });
    requestAnimationFrame(() => window.scrollTo({ left: sx, top: sy, behavior: "instant" }));
    toast(next === "en" ? "Switched to English (Prices remain in VND)" : "Đã chuyển sang Tiếng Việt");
  }
  document.getElementById("btnLangVi")?.addEventListener("click", () => switchLanguage("vi"));
  document.getElementById("btnLangEn")?.addEventListener("click", () => switchLanguage("en"));
  document.getElementById("btnLangViMob")?.addEventListener("click", () => switchLanguage("vi"));
  document.getElementById("btnLangEnMob")?.addEventListener("click", () => switchLanguage("en"));

  // Custom SS Quick Chat with Session-Persistent Support Chatbot
  const chatPanel = document.getElementById("chatPanel");
  const chatBody = document.getElementById("chatBody");
  const CHAT_SESSION_KEY = "vss_chat_session_v1";

  function loadChatHistory() {
    try {
      const raw = sessionStorage.getItem(CHAT_SESSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const isEn = window.VSSI18n?.getLang() === "en";
    return [{
      role: "bot",
      text: isEn
        ? "Hi! I'm VSS LABEL Assistant. Ask me about our products, sizing, shipping, returns, promo codes, or currency conversion."
        : "Xin chào! Mình là trợ lý VSS LABEL. Bạn có thể hỏi về sản phẩm, chọn size, giao hàng, đổi trả, mã ưu đãi hoặc tra cứu đơn hàng nhé!"
    }];
  }
  function saveChatHistory(msgs) {
    try { sessionStorage.setItem(CHAT_SESSION_KEY, JSON.stringify(msgs.slice(-40))); } catch {}
  }

  function getBotReply(q, history) {
    const raw = (q || "").trim();
    const t = raw.toLowerCase();
    const lastBot = [...history].reverse().find(m => m.role === "bot")?.text || "";

    // Strict single language matching current website mode
    const isEn = window.VSSI18n?.getLang() === "en";
    const curMatch = t.match(/(\d+(?:[.,]\d+)?)\s*(k|nghìn|nghin|ngàn|ngan|tr|triệu|trieu|vnd|vnđ|đ|d)?\s*(?:sang|to|into|in|ra|đổi|doi)?\s*(usd|đô|do|dollar|dolars|eur|euro|jpy|yen|yên|krw|won|sgd|gbp|bảng|aud|thb|baht)\b/i)
      || t.match(/\b(usd|dollar|dolars|eur|jpy|krw|sgd)\b.*?(\d+(?:[.,]\d+)?)/i)
      || (/quy đổi|tỷ giá|tiền tệ|exchange rate|convert/i.test(t));
    if (curMatch) {
      const RATES = { usd: 25400, eur: 27500, jpy: 165, krw: 18.2, sgd: 18900, gbp: 32100, aud: 16400, thb: 740 };
      const numM = t.match(/(\d+(?:[.,]\d+)?)\s*(k|nghìn|nghin|ngàn|ngan|tr|triệu|trieu)?/i);
      let vnd = numM ? parseFloat(numM[1].replace(/\./g, "").replace(",", ".")) : 0;
      if (numM && numM[2]) {
        if (/^k|ngh|ngà/i.test(numM[2])) vnd *= 1000;
        else if (/^tr/i.test(numM[2])) vnd *= 1000000;
      }
      if (vnd > 0 && vnd < 1000 && !/usd|eur|sgd|gbp|aud/i.test(t)) vnd *= 1000;
      let target = "usd";
      if (/eur|euro/.test(t)) target = "eur";
      else if (/jpy|yen|yên/.test(t)) target = "jpy";
      else if (/krw|won/.test(t)) target = "krw";
      else if (/sgd/.test(t)) target = "sgd";
      else if (/gbp|bảng/.test(t)) target = "gbp";
      else if (/aud/.test(t)) target = "aud";
      else if (/thb|baht/.test(t)) target = "thb";
      if (vnd > 0) {
        const conv = (vnd / RATES[target]).toFixed(target === "jpy" || target === "krw" ? 0 : 2);
        return {
          text: isEn
            ? `Currency conversion (approx. rate):\n• ${money(vnd)} ≈ ${conv} ${target.toUpperCase()}\n• Note: All orders on VSS LABEL are charged in VND.`
            : `Quy đổi tiền tệ tham khảo:\n• ${money(vnd)} ≈ ${conv} ${target.toUpperCase()}\n• Lưu ý: Website VSS LABEL hiện thanh toán bằng VNĐ nhé ạ.`,
          handoff: false
        };
      }
      return {
        text: isEn
          ? "I can convert VND to USD, EUR, JPY, KRW, SGD, GBP, AUD, THB! Try asking: 'Convert 145k to USD' or '169000vnd into dollars'."
          : "Mình hỗ trợ quy đổi VNĐ sang USD, EUR, JPY, KRW, SGD, GBP, AUD, THB! Bạn thử nhắn: '145k sang USD' hoặc '169.000đ bao nhiêu đô' nhé.",
        handoff: false
      };
    }

    // 0b. CM -> INCH Size Chart Converter (supports quick chip + follow-up SKU/product or direct cm numbers)
    const awaitingInchSku = /sản phẩm nào|which product|chuyển đổi sang inch|convert from cm to inches/i.test(lastBot);
    const isInchIntent = /cm\s*(?:->|→)\s*inch|cm\s*to\s*inch|sang\s*inch|\binch(es)?\b|đổi\s*inch|quy\s*đổi.*size/i.test(t) || awaitingInchSku;
    if (isInchIntent) {
      const toIn = v => (Number(v) / 2.54).toFixed(1);
      const inchProd = PRODUCTS.find(p =>
        t.includes(p.sku.toLowerCase()) ||
        t.includes(p.shortName.toLowerCase().split("(")[0].trim()) ||
        t.includes(p.name.toLowerCase())
      );
      if (inchProd) {
        const spec = inchProd.sizeSpec || { maxBust: { S: 82, M: 86, L: 90, XL: 94 }, maxWaist: { S: 64, M: 68, L: 72, XL: 76 } };
        const szList = inchProd.sizes && inchProd.sizes.length ? inchProd.sizes : ["S", "M", "L"];
        const lines = szList.map(sz => {
          const parts = [];
          if (spec.maxBust?.[sz]) parts.push(`${isEn ? "Bust" : "Ngực"} <${toIn(spec.maxBust[sz])}"`);
          if (spec.maxWaist?.[sz]) parts.push(`${isEn ? "Waist" : "Eo"} <${toIn(spec.maxWaist[sz])}"`);
          if (spec.maxLowWaist?.[sz]) parts.push(`${isEn ? "Low Waist" : "Eo thấp"} <${toIn(spec.maxLowWaist[sz])}"`);
          if (spec.maxHip?.[sz]) parts.push(`${isEn ? "Hips" : "Mông"} <${toIn(spec.maxHip[sz])}"`);
          return `• ${sz}: ${parts.join("  |  ")}`;
        }).join("\n");
        return {
          text: isEn
            ? `${inchProd.shortName} — Size Guide (in)\n(1 inch = 2.54 cm)\n\n${lines}\n\nType another SKU to convert.`
            : `${inchProd.shortName} — Bảng Size (inch)\n(1 inch = 2.54 cm)\n\n${lines}\n\nNhắn thêm mã SKU khác nếu bạn cần đổi tiếp nhé!`,
          handoff: false
        };
      }
      const cmNums = [...raw.matchAll(/(\d{2,3}(?:\.\d+)?)\s*(?:cm)?/gi)].map(m => Number(m[1])).filter(n => n >= 15 && n <= 200);
      if (cmNums.length && (/\bcm\b|inch/i.test(t) || awaitingInchSku)) {
        const convLines = cmNums.slice(0, 6).map(n => `• ${n} cm ≈ ${toIn(n)} inches`).join("\n");
        return {
          text: isEn
            ? `CM → INCH conversion (1 in = 2.54 cm):\n${convLines}\n• You can also type a product name/SKU (e.g. ATD04, QS03, DN01) to convert its full size chart!`
            : `Quy đổi CM → INCH (1 inch = 2.54 cm):\n${convLines}\n• Bạn cũng có thể nhập mã SKU/tên mẫu (VD: ATD04, QS03, DN01) để đổi nguyên bảng size nhé!`,
          handoff: false
        };
      }
      if (!awaitingInchSku || /cm\s*(?:->|→)\s*inch|sang\s*inch|to\s*inch/i.test(t)) {
        return {
          text: isEn
            ? "Sure! Which product or SKU would you like me to convert from cm to inches?\n• Type a SKU or product name (e.g. ATD04, QS03, DN01, Nova Top).\n• Or type any measurement in cm (e.g. 86 cm, 68 cm)."
            : "Bạn muốn quy đổi bảng size sang inch cho sản phẩm nào ạ?\n• Nhắn tên mẫu hoặc mã SKU (VD: ATD04, QS03, DN01, Nova Top).\n• Hoặc nhập trực tiếp số đo cm (VD: 86cm, 68cm) để mình đổi ngay nhé!",
          handoff: false
        };
      }
    }

    // 1. Direct order code lookup (VSS-...)
    const codeMatch = raw.match(/VSS-\d{6}-\d{3}/i);
    if (codeMatch) {
      const ord = state.orders.find(o => o.code.toLowerCase() === codeMatch[0].toLowerCase());
      if (ord) {
        return {
          text: `Thông tin đơn hàng ${ord.code}:\n• Trạng thái: ${ord.status === "delivered" ? `Giao hàng thành công (${ord.deliveredAt || ord.createdAt})` : "Đang vận chuyển"}\n• Tổng thanh toán: ${money(ord.total)}\n• Dự kiến nhận: ${ord.status === "delivered" ? "Đã hoàn tất" : calcEstDelivery(ord.createdAt)}`,
          handoff: false
        };
      }
      return { text: `Mình chưa tìm thấy mã đơn ${codeMatch[0].toUpperCase()} trên thiết bị này.\n• Bạn vui lòng kiểm tra lại mã đơn trong email xác nhận.\n• Hoặc liên hệ CSKH để kiểm tra trực tiếp trên hệ thống nhé:`, handoff: true };
    }

    // 2. Direct product / SKU search in catalog
    const matchedProd = PRODUCTS.find(p =>
      t.includes(p.sku.toLowerCase()) ||
      t.includes(p.shortName.toLowerCase().split("(")[0].trim()) ||
      t.includes(p.name.toLowerCase())
    );
    if (matchedProd) {
      const colors = matchedProd.colors.map(c => c.name).join(", ");
      return {
        text: `Thông tin mẫu ${matchedProd.shortName}:\n• Giá bán: ${money(matchedProd.price)}\n• Màu sắc (${matchedProd.colors.length} màu): ${colors}\n• Size: ${matchedProd.sizes.join(", ")}\n• Chất liệu: ${matchedProd.material}\n• Form dáng: ${matchedProd.form}`,
        handoff: false
      };
    }

    // 3. Smart Shopee-style catalog search: Category + Color + Price (honest, never hallucinates!)
    const catSearch = /pants|short|bottom|jean|quần/.test(t) ? "quan"
      : /dress|đầm|váy/.test(t) ? "dam"
      : /top|shirt|tank|halter|camisole|áo/.test(t) ? "ao" : null;
    const COLOR_MAP = [
      { key: "purple", vi: "tím", re: /purple|lilac|lavender|plum|tím/i },
      { key: "pink", vi: "hồng", re: /pink|rose|hồng/i },
      { key: "black", vi: "đen", re: /black|đen/i },
      { key: "white", vi: "trắng", re: /white|ivory|trắng/i },
      { key: "burgundy/red", vi: "đỏ", re: /red|burgundy|wine|đỏ/i },
      { key: "blue/tiffany", vi: "xanh", re: /blue|tiffany|mint|olive|green|xanh/i },
      { key: "yellow", vi: "vàng", re: /yellow|butter|vàng/i },
      { key: "grey", vi: "xám", re: /grey|gray|xám/i },
      { key: "brown", vi: "nâu", re: /brown|beige|nâu/i }
    ];
    const colorHit = COLOR_MAP.find(c => c.re.test(t));
    if (catSearch || colorHit) {
      const catProds = catSearch ? PRODUCTS.filter(p => catSearch === "ao" ? p.group === "ao" : p.category === catSearch) : PRODUCTS;
      const exactHits = colorHit ? catProds.filter(p => p.colors.some(c => colorHit.re.test(c.name))) : catProds;
      if (exactHits.length) {
        return {
          text: isEn
            ? `Here are our matching items in stock:\n${exactHits.slice(0, 6).map(p => `• ${p.shortName} — ${money(p.price)}`).join("\n")}\nTap any style in the Shop to view colors & sizes.`
            : `Các mẫu phù hợp hiện có tại VSS LABEL:\n${exactHits.slice(0, 6).map(p => `• ${p.shortName} — ${money(p.price)}`).join("\n")}\nBạn bấm tìm tên mẫu để xem đủ màu và size nhé!`,
          handoff: false
        };
      }
      // Honest response when exact combo doesn't exist (e.g. "purple pants") + helpful real alternatives
      const catAlt = catProds.slice(0, 3).map(p => `• ${p.shortName} — ${money(p.price)}`).join("\n");
      const colorAlt = colorHit ? PRODUCTS.filter(p => p.colors.some(c => colorHit.re.test(c.name))).slice(0, 4).map(p => `• ${p.shortName} — ${money(p.price)}`).join("\n") : "";
      return {
        text: isEn
          ? `Currently VSS LABEL does not have ${colorHit ? colorHit.key + " " : ""}${catSearch === "quan" ? "pants/shorts" : catSearch === "dam" ? "dresses" : "tops"} in our catalog.${catAlt ? `\n\nAvailable in this category:\n${catAlt}` : ""}${colorAlt ? `\n\nIf you love ${colorHit.key}, we currently carry:\n${colorAlt}` : ""}`
          : `Hiện VSS LABEL chưa có mẫu ${catSearch === "quan" ? "quần" : catSearch === "dam" ? "đầm" : "áo"} màu ${colorHit ? colorHit.vi : ""} này ạ.${catAlt ? `\n\nMẫu hiện có cùng dòng:\n${catAlt}` : ""}${colorAlt ? `\n\nNếu bạn thích tông màu ${colorHit.vi}, VSS đang có:\n${colorAlt}` : ""}`,
        handoff: false
      };
    }

    if (/dưới\s*150|150k|giá rẻ|rẻ nhất|tiết kiệm|under\s*150|cheap|budget/.test(t)) {
      const picks = PRODUCTS.filter(p => p.price <= 150000);
      return {
        text: isEn
          ? `VSS LABEL styles at 150,000đ or under:\n${picks.map(p => `• ${p.shortName} — ${money(p.price)}`).join("\n")}`
          : `Các mẫu VSS LABEL tầm giá từ 150.000đ trở xuống:\n${picks.map(p => `• ${p.shortName} — ${money(p.price)}`).join("\n")}`,
        handoff: false
      };
    }

    // 4. Smart body measurement / size / SKU-series reasoning (e.g., "mặc vừa size M mấy mã ATD", "ngực 88 eo 68")
    const kgM = t.match(/(\d{2,3})\s*(kg|kí|ký|cân)/);
    const bustM = t.match(/(ngực|v1)\s*[:=]?\s*(\d{2,3})/);
    const waistM = t.match(/(eo|v2)\s*[:=]?\s*(\d{2,3})/);
    const seriesM = raw.match(/\b(ATD|ACL|ATN|AY|QS|DN)\b/i);
    const wornSizeM = raw.match(/size\s*(xs|s|m|l|xl)\b/i);
    if (kgM || bustM || waistM || seriesM || wornSizeM || /mặc size|chọn size|size nào|vừa không|mặc vừa|bắp tay|bụng dưới|nấm lùn/.test(t)) {
      if (seriesM && wornSizeM) {
        const ser = seriesM[1].toUpperCase();
        const sz = wornSizeM[1].toUpperCase();
        const serProds = PRODUCTS.filter(p => p.sku.startsWith(ser));
        const serNames = serProds.map(p => p.shortName).join(", ");
        return {
          text: `Nếu bạn mặc vừa Size ${sz} ở dòng ${ser} (${serNames || "áo ôm VSS"}):\n• Các dòng áo ôm co giãn tương tự (ATD, ACL, ATN, AY): bạn cứ tự tin chọn đúng Size ${sz} nhé.\n• Nếu là Đầm body (DN) hoặc Quần/Short (QS) ít co giãn hơn: bạn kiểm tra thêm vòng eo & mông trong bảng size (hoặc cân nhắc nhích 1 size nếu muốn thoải mái hơn).`,
          handoff: false
        };
      }
      if (seriesM) {
        const ser = seriesM[1].toUpperCase();
        const serProds = PRODUCTS.filter(p => p.sku.startsWith(ser));
        if (serProds.length) {
          return {
            text: `Các mẫu thuộc dòng ${ser} hiện có tại VSS LABEL:\n${serProds.map(p => `• ${p.shortName} — ${money(p.price)} (${p.colors.length} màu)`).join("\n")}\nBạn đang quan tâm chi tiết hoặc cần tư vấn size cho mẫu nào ạ?`,
            handoff: false
          };
        }
      }
      if (kgM || bustM || waistM) {
        const kg = kgM ? Number(kgM[1]) : 0;
        const bust = bustM ? Number(bustM[2]) : 0;
        const waist = waistM ? Number(waistM[2]) : 0;
        const rec = (bust >= 90 || waist >= 70 || kg >= 55) ? "L" : (bust >= 85 || waist >= 66 || kg >= 48) ? "M" : "S";
        return {
          text: `Dựa trên số đo bạn chia sẻ, mình gợi ý:\n• Size phù hợp nhất: Size ${rec}\n• Nếu bạn thích mặc ôm sát tôn dáng: giữ nguyên Size ${rec}\n• Nếu thích mặc thoải mái hơn 1 chút (hoặc vai/bắp tay đầy): cân nhắc nhích lên 1 size.\nBạn có thể lưu đủ số đo trong mục Tài khoản để web tự gợi ý trên từng mẫu nhé!`,
          handoff: false
        };
      }
      if (/bắp tay|vai to|bụng dưới/.test(t)) {
        return {
          text: `Gợi ý chọn dáng tôn body khéo léo:\n• Nếu muốn gọn bắp tay/vai: ưu tiên dáng áo tay dài ôm gọn như SYN TOP (ATD04) hoặc EMBER TOP (ATD03).\n• Nếu muốn tôn eo & giấu bụng dưới: chọn áo cổ lọ/đắp chéo phối cùng quần cạp cao hoặc đầm tối màu (Đen, Đỏ mận).\nBạn cho mình chiều cao, cân nặng hoặc số đo 3 vòng để mình chốt size chuẩn hơn nha!`,
          handoff: false
        };
      }
      return {
        text: `Để mình tư vấn size chuẩn nhất cho bạn, hãy nhắn giúp mình:\n• Chiều cao & cân nặng (VD: 1m60 - 48kg)\n• Số đo Ngực – Eo – Mông (nếu có)\n• Mẫu sản phẩm bạn đang quan tâm\nMình sẽ đối chiếu ngay theo form chuẩn VSS LABEL ạ!`,
        handoff: false
      };
    }

    // 5. Styling / Occasion advice
    if (/phối đồ|mặc đi|đi tiệc|đi chơi|đi biển|đi làm|cà phê|hẹn hò/.test(t)) {
      return {
        text: `Gợi ý phối đồ chuẩn phong cách VSS LABEL:\n• Đi chơi / Cà phê: CALLIA TOP (ATD02) hoặc BELLA TOP (ATN02) phối cùng SANDY SHORT (QS03).\n• Đi tiệc / Hẹn hò tối: EMBER TOP (ATD03) đỏ mận hoặc JESSI DRESS (DN01) tôn dáng cực nổi bật.\n• Đi làm / Năng động: SYN TOP (ATD04) kéo khóa phối chân váy hoặc quần ống suông.`,
        handoff: false
      };
    }

    // 6. Laundry / Fabric care
    if (/giặt|ủi|xù lông|phai màu|bảo quản|co giãn|mỏng|lộ/.test(t)) {
      return {
        text: `Về chất liệu & cách bảo quản đồ VSS LABEL:\n• Vải Rib Cotton / Cotton dày dặn, co giãn đàn hồi tốt và hạn chế lộ nội y.\n• Nên giặt tay hoặc cho vào túi giặt khi giặt máy ở chế độ nhẹ.\n• Phân loại đồ sáng/tối màu khi giặt lần đầu và phơi nơi thoáng mát để giữ form lâu bền.`,
        handoff: false
      };
    }

    // 7. Shipping / Fees / Time / COD check
    if (/ship|giao|vận chuyển|freeship|phí|bao lâu|kiểm hàng|đồng kiểm|delivery|fee/.test(t)) {
      if (isEn) {
        return {
          text: "Shipping Policy:\n• Free nationwide shipping on orders from 300,000đ (25,000đ flat fee under 300,000đ).\n• Ho Chi Minh City: 1–2 business days.\n• Other provinces: 3–5 business days.\n• Package inspection with courier supported upon delivery.",
          handoff: false
        };
      }
      const alt = lastBot.includes("300.000đ");
      return {
        text: alt
          ? `Chi tiết thêm về giao nhận tại VSS LABEL:\n• Quý khách được kiểm tra sản phẩm cùng nhân viên giao hàng trước khi nhận.\n• Thời gian nhận hàng dự kiến sẽ hiện ngay tại bước Thanh toán sau khi chọn Tỉnh/TP & Phường/Xã.\n• Cần giao hỏa tốc nội thành TP.HCM, bạn nhắn Zalo OA để team hỗ trợ ngay nhé:`
          : `Chính sách giao hàng VSS LABEL:\n• Miễn phí vận chuyển cho đơn từ 300.000đ (dưới 300.000đ phí đồng giá 25.000đ).\n• Nội thành TP.HCM: 1 – 2 ngày làm việc.\n• Các tỉnh thành khác: 3 – 5 ngày làm việc.\n• Hỗ trợ kiểm tra sản phẩm cùng shipper khi nhận hàng.`,
        handoff: alt
      };
    }

    // 8. Returns / Exchanges / Defective items (exclude "quy đổi" / currency)
    if (/đổi trả|đổi hàng|đổi size|đổi màu|trả hàng|lỗi|rách|bẩn|nhầm|hoàn tiền|return|exchange|refund|defect/i.test(t) && !/quy đổi|tiền tệ/.test(t)) {
      const isDefect = /lỗi|rách|bẩn|nhầm|thiếu|defect|broken|wrong/.test(t);
      if (isEn) {
        return {
          text: "Return & Exchange Policy:\n• Size/color exchange within 7 days of delivery (unworn, tags intact).\n• Free 2-way shipping for manufacturing defects or wrong items.",
          handoff: isDefect
        };
      }
      return {
        text: isDefect
          ? `Rất xin lỗi nếu đơn hàng của bạn gặp sự cố!\n• VSS LABEL hỗ trợ đổi mới 100% miễn phí ship 2 chiều với sản phẩm lỗi từ nhà sản xuất hoặc giao nhầm.\n• Bạn quay clip khui hàng / chụp ảnh sản phẩm gửi ngay cho CSKH qua Zalo OA hoặc gọi Hotline để xử lý ưu tiên nhé:`
          : `Chính sách đổi hàng VSS LABEL:\n• Hỗ trợ đổi size / đổi màu trong vòng 7 ngày kể từ khi nhận hàng.\n• Điều kiện: sản phẩm còn nguyên tem mác, chưa qua sử dụng hay giặt ủi.\n• Nếu sản phẩm có lỗi từ VSS, miễn phí hoàn toàn cước đổi trả.`,
        handoff: isDefect
      };
    }

    // 9. Vouchers / Discounts / Birthday (avoid matching standalone "mã" like "mã ATD")
    if (/voucher|mã giảm|mã ưu đãi|mã khuyến|giảm giá|ưu đãi|sinh nhật|khuyến mãi|sale|promo|code|discount/.test(t)) {
      if (isEn) {
        return {
          text: "Available Promo Codes (Members):\n• WELCOME — 30,000đ off\n• VSS10 — 10% off\n• SS26 — 50,000đ off\n• Plus an exclusive birthday gift in your birth month.",
          handoff: false
        };
      }
      return {
        text: `Các mã ưu đãi đang áp dụng tại VSS LABEL:\n• WELCOME — Giảm 30.000đ cho thành viên mới.\n• VSS10 — Giảm 10% giá trị đơn hàng.\n• SS26 — Ưu đãi BST SS26 giảm 50.000đ.\n• Ngoài ra, thành viên có lưu ngày sinh sẽ nhận thêm quà ưu đãi vào tháng sinh nhật!`,
        handoff: false
      };
    }

    // 10. VAT Invoice
    if (/hóa đơn|hoá đơn|vat|gtgt|mst|thuế/.test(t)) {
      return {
        text: `Hỗ trợ xuất Hóa đơn điện tử (VAT):\n• Bạn tích chọn mục "Hóa đơn điện tử" ngay tại trang Thanh toán (hỗ trợ cả Cá nhân & Công ty).\n• Lưu ý: Hóa đơn chỉ xuất 1 lần duy nhất và không thể chỉnh sửa sau khi xác nhận đặt hàng.`,
        handoff: false
      };
    }

    // 11. Orders / Tracking / Cancel / Edit order
    if (/đơn|theo dõi|hủy|huỷ|sửa đơn|đổi địa chỉ/.test(t)) {
      const needHuman = /hủy|huỷ|sửa đơn|đổi địa chỉ|gấp/.test(t);
      if (needHuman) {
        return {
          text: `Để hủy đơn hoặc thay đổi địa chỉ/size cho đơn vừa đặt:\n• Bạn vui lòng cung cấp mã đơn (VD: VSS-261224-xxx) cho nhân viên CSKH xử lý trước khi đơn được đóng gói.\n• Liên hệ nhanh qua 2 kênh bên dưới:`,
          handoff: true
        };
      }
      return {
        text: `Cách kiểm tra đơn hàng nhanh:\n• Cách 1: Gõ thẳng mã đơn (VD: VSS-261224-106) vào khung chat này để mình tra ngay.\n• Cách 2: Bấm "← Quay lại" rồi chọn "Theo dõi đơn hàng" để xem chi tiết hành trình & lịch sử đơn đã nhận.`,
        handoff: false
      };
    }

    // 12. KOC / Wholesale / Careers / Contact / Human handoff
    if (/koc|kol|booking|sỉ|buôn|hợp tác|tuyển dụng|việc làm|nhân viên|zalo|hotline|gọi|tư vấn trực tiếp/.test(t)) {
      if (/tuyển dụng|việc làm|ứng tuyển/.test(t)) {
        return {
          text: `Thông tin Tuyển dụng VSS LABEL:\n• Bạn vào mục "Giới thiệu → Tuyển dụng" trên thanh menu để xem toàn bộ các vị trí đang mở.\n• Gửi CV về email: hrteamvss@gmail.com (cú pháp: UT - [Vị trí] - [Họ tên]).`,
          handoff: false
        };
      }
      if (/koc|kol|booking|hợp tác|sỉ/.test(t)) {
        return {
          text: `Hợp tác KOC / Kinh doanh cùng VSS LABEL:\n• Email liên hệ: collab@vsslabel.com\n• Hoặc nhắn trực tiếp qua Zalo OA / Hotline bên dưới để bộ phận phụ trách kết nối nhanh nhé:`,
          handoff: true
        };
      }
      return {
        text: `Bạn có thể kết nối trực tiếp với nhân viên CSKH VSS LABEL (08:00 – 22:00, Thứ Hai – Thứ Bảy) qua 2 nút bên dưới:`,
        handoff: true
      };
    }

    // 13. Account / Password / DOB
    if (/mật khẩu|đăng nhập|đăng ký|tài khoản|ngày sinh/.test(t)) {
      return {
        text: `Hỗ trợ Tài khoản thành viên:\n• Quên mật khẩu: Bấm biểu tượng Tài khoản → chọn "Quên mật khẩu?" → nhập email để nhận hướng dẫn đặt lại.\n• Ngày sinh: Dùng để nhận ưu đãi sinh nhật và cố định sau khi lưu; nếu nhập nhầm bạn liên hệ CSKH để hỗ trợ kiểm tra nhé.`,
        handoff: false
      };
    }

    // 14. Smart non-repetitive fallback with actionable guidance & human handoff
    if (lastBot.includes("chưa rõ ý") || lastBot.includes("kết nối trực tiếp")) {
      return {
        text: `Để không làm mất thời gian của bạn, mình chuyển ngay sang nhân viên CSKH hỗ trợ trực tiếp câu hỏi "${raw.slice(0, 60)}" nhé:`,
        handoff: true
      };
    }
    if (isEn) {
      return {
        text: `I don't have enough confirmed details on "${raw.slice(0, 55)}" yet so I wouldn't want to guess.\n• Our Customer Care team can check this directly for you right away via Zalo OA or Hotline:`,
        handoff: true
      };
    }
    return {
      text: `Mình chưa có đủ dữ liệu xác thực cho câu hỏi "${raw.slice(0, 55)}" để trả lời chính xác nhất.\n• Bạn kết nối nhanh với nhân viên Chăm sóc khách hàng qua Zalo OA hoặc Hotline bên dưới để được kiểm tra trực tiếp nhé:`,
      handoff: true
    };
  }

  function renderChatHome() {
    chatPanel.classList.remove("chat-expanded");
    chatBody.innerHTML = `
      <div style="color:var(--vss-muted);font-size:12.5px">Xin chào! VSS LABEL có thể hỗ trợ gì cho bạn?</div>
      <button type="button" class="chat-quick" data-chat="bot">💬 Chatbot hỗ trợ trực tuyến</button>
      <button type="button" class="chat-quick" data-chat="ship">Chính sách giao hàng &amp; đổi trả</button>
      <button type="button" class="chat-quick" data-chat="order">Theo dõi đơn hàng</button>
      <a class="btn-primary btn-full" href="tel:0703030331" style="text-align:center;padding:10px">Gọi Hotline 0703 030 331</a>
    `;
    chatBody.querySelectorAll("[data-chat]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.chat === "bot") renderChatbotView();
        if (btn.dataset.chat === "ship") {
          chatPanel.classList.add("hidden");
          document.getElementById("policyQuickBody").innerHTML = `
            <div style="margin-bottom:14px">
              <button type="button" class="ot-back-btn" id="btnPolicyBackCare">← Quay lại VSS LABEL CARE</button>
            </div>
            <h3 style="font-size:14px;text-transform:uppercase;color:var(--vss-wine);margin:0 0 8px">1. Chính sách vận chuyển</h3>
            <div style="font-size:13.5px;line-height:1.7;margin-bottom:18px">${window.VSS_POLICIES.shipping.body}</div>
            <h3 style="font-size:14px;text-transform:uppercase;color:var(--vss-wine);margin:0 0 8px">2. Chính sách đổi trả</h3>
            <div style="font-size:13.5px;line-height:1.7">${window.VSS_POLICIES.returns.body}</div>
          `;
          document.getElementById("btnPolicyBackCare")?.addEventListener("click", () => {
            closeDialog("policyQuickDialog");
            chatPanel.classList.remove("hidden");
          });
          openDialog("policyQuickDialog");
        }
        if (btn.dataset.chat === "order") {
          chatPanel.classList.add("hidden");
          orderTrackCtx = { fromChat: true, tab: "active", detailCode: null };
          renderOrderTrackingModal();
          openDialog("inboxDialog");
        }
      });
    });
  }

  function renderChatbotView() {
    chatPanel.classList.add("chat-expanded");
    const msgs = loadChatHistory();
    chatBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:6px;border-bottom:1px solid var(--vss-border)">
        <button type="button" class="ot-back-btn" id="chatBackHome" style="font-size:12.5px">← Quay lại</button>
        <button type="button" id="chatOpenZaloTop" style="font-size:11.5px;font-weight:600;color:#0068FF">Nhắn Zalo OA ›</button>
      </div>
      <div class="chat-msgs" id="chatMsgsList">
        ${msgs.map(m => {
          const acts = m.handoff
            ? `<div class="chat-bubble-actions"><button type="button" class="chat-act-zalo" data-open-zalo>Nhắn tin Zalo ngay</button><a class="chat-act-hotline" href="tel:0703030331">Hotline 0703 030 331</a></div>`
            : "";
          return `<div class="chat-bubble ${m.role}">${esc((m.text || "").trim())}${acts}</div>`;
        }).join("")}
      </div>
      <div class="chat-sugg-row">
        ${window.VSSI18n?.getLang() === "en"
          ? `<button type="button" class="chat-sugg-chip" data-ask="CM → INCH">CM → INCH</button>
             <button type="button" class="chat-sugg-chip" data-ask="Shipping fee & delivery time?">Shipping Fee</button>
             <button type="button" class="chat-sugg-chip" data-ask="7-day return policy?">7-Day Returns</button>
             <button type="button" class="chat-sugg-chip" data-ask="Available promo codes?">Promo Codes</button>`
          : `<button type="button" class="chat-sugg-chip" data-ask="CM → INCH">CM → INCH</button>
             <button type="button" class="chat-sugg-chip" data-ask="Phí giao hàng & thời gian giao?">Phí giao hàng</button>
             <button type="button" class="chat-sugg-chip" data-ask="Chính sách đổi trả 7 ngày thế nào?">Đổi trả 7 ngày</button>
             <button type="button" class="chat-sugg-chip" data-ask="Có mã giảm giá nào đang dùng được?">Mã giảm giá</button>`}
      </div>
      <form class="chat-input-row" id="chatBotForm">
        <input id="chatBotInput" type="text" autocomplete="off" placeholder="Hỏi mẫu, size, phối đồ, mã đơn..." required>
        <button type="submit">Gửi</button>
      </form>
    `;
    const listEl = document.getElementById("chatMsgsList");
    listEl.scrollTop = listEl.scrollHeight;

    function sendUserMsg(text, keepFocus = false) {
      const clean = (text || "").trim();
      if (!clean) return;
      const cur = loadChatHistory();
      const reply = getBotReply(clean, cur);
      cur.push({ role: "user", text: clean });
      cur.push({ role: "bot", text: reply.text, handoff: Boolean(reply.handoff) });
      saveChatHistory(cur);
      renderChatbotView();
      if (keepFocus) {
        const inp = document.getElementById("chatBotInput");
        try { inp?.focus({ preventScroll: true }); } catch { inp?.focus(); }
      }
    }

    document.getElementById("chatBackHome").addEventListener("click", renderChatHome);
    document.getElementById("chatOpenZaloTop")?.addEventListener("click", () => openDialog("zaloDialog"));
    chatBody.querySelectorAll("[data-open-zalo]").forEach(b => b.addEventListener("click", () => openDialog("zaloDialog")));
    chatBody.querySelectorAll("[data-ask]").forEach(b => b.addEventListener("click", () => sendUserMsg(b.dataset.ask, false)));
    document.getElementById("chatBotForm").addEventListener("submit", e => {
      e.preventDefault();
      sendUserMsg(document.getElementById("chatBotInput").value, true);
    });
  }

  renderChatHome();
  // Draggable floating 3-button stack across entire screen on PC & Mobile
  const fabStack = document.querySelector(".fab-stack");
  const btnChatToggle = document.getElementById("btnChatToggle");
  let fabDrag = { active: false, moved: false, suppressClick: false, startX: 0, startY: 0, origLeft: 0, origTop: 0 };
  function onFabDown(e) {
    const pt = e.touches ? e.touches[0] : e;
    const rect = fabStack.getBoundingClientRect();
    fabDrag = { active: true, moved: false, suppressClick: false, startX: pt.clientX, startY: pt.clientY, origLeft: rect.left, origTop: rect.top };
    fabStack.querySelectorAll(".fab-btn").forEach(b => b.classList.add("is-dragging"));
  }
  function onFabMove(e) {
    if (!fabDrag.active) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - fabDrag.startX;
    const dy = pt.clientY - fabDrag.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) fabDrag.moved = true;
    if (!fabDrag.moved) return;
    if (e.cancelable) e.preventDefault();
    const w = fabStack.offsetWidth;
    const h = fabStack.offsetHeight;
    const nx = Math.max(8, Math.min(window.innerWidth - w - 8, fabDrag.origLeft + dx));
    const ny = Math.max(8, Math.min(window.innerHeight - h - 8, fabDrag.origTop + dy));
    fabStack.style.left = `${nx}px`;
    fabStack.style.top = `${ny}px`;
    fabStack.style.right = "auto";
    fabStack.style.bottom = "auto";
  }
  function onFabUp() {
    if (!fabDrag.active) return;
    fabDrag.active = false;
    if (fabDrag.moved) {
      fabDrag.suppressClick = true;
      setTimeout(() => { fabDrag.suppressClick = false; }, 120);
    }
    fabDrag.moved = false;
    fabStack.querySelectorAll(".fab-btn").forEach(b => b.classList.remove("is-dragging"));
  }
  fabStack.addEventListener("mousedown", onFabDown);
  fabStack.addEventListener("touchstart", onFabDown, { passive: true });
  fabStack.addEventListener("touchmove", onFabMove, { passive: false });
  fabStack.addEventListener("touchend", onFabUp);
  fabStack.addEventListener("touchcancel", onFabUp);
  fabStack.addEventListener("click", e => {
    if (fabDrag.suppressClick) {
      e.preventDefault();
      e.stopImmediatePropagation();
      fabDrag.suppressClick = false;
    }
  }, true);
  window.addEventListener("mousemove", onFabMove);
  window.addEventListener("mouseup", onFabUp);
  btnChatToggle.addEventListener("click", () => {
    chatPanel.classList.toggle("hidden");
  });
  document.getElementById("btnChatClose").addEventListener("click", () => chatPanel.classList.add("hidden"));

  // Center SS logo stays HIDDEN while sticky VSS® LABEL wordmark is centered on Hero;
  // it smoothly animates in right as the big wordmark drifts upward toward the topbar (PC & Mobile)!
  const btnTop = document.getElementById("btnScrollTop");
  function onScrollEffects() {
    const isHome = !location.hash || location.hash === "#/" || location.hash === "#";
    const heroStack = document.getElementById("heroStack");
    const hdrBottom = document.getElementById("siteHeader").getBoundingClientRect().bottom;
    const wm = heroStack?.querySelector(".hero-wordmark");
    const wordmarkRising = !isHome || (wm ? wm.getBoundingClientRect().top <= hdrBottom + 28 : (heroStack && heroStack.getBoundingClientRect().bottom <= hdrBottom + 40));
    headerLogo.classList.toggle("logo-visible", wordmarkRising);
    headerLogo.classList.toggle("logo-deferred", !wordmarkRising);
    btnTop.classList.toggle("fab-hidden", window.scrollY < 420);
  }
  window.addEventListener("scroll", onScrollEffects, { passive: true });
  btnTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Router with Home scroll preservation & instant top jump on subpages
  let savedHomeScrollY = 0;
  let lastRouteHash = location.hash || "#/";
  let forceHomeTop = false;
  headerLogo?.addEventListener("click", e => {
    savedHomeScrollY = 0;
    forceHomeTop = true;
    const isHome = !location.hash || location.hash === "#/" || location.hash === "#";
    if (isHome) {
      e.preventDefault();
      renderHome();
      window.scrollTo({ top: 0, behavior: "instant" });
      applyLangToDom();
      onScrollEffects();
      forceHomeTop = false;
    }
  });
  function route() {
    if (!forceHomeTop && (!lastRouteHash || lastRouteHash === "#/" || lastRouteHash === "#")) {
      savedHomeScrollY = window.scrollY;
    }
    const raw = (location.hash || "#/").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    lastRouteHash = location.hash || "#/";
    if (!parts.length) {
      renderHome();
      const targetY = forceHomeTop ? 0 : savedHomeScrollY;
      forceHomeTop = false;
      window.scrollTo({ top: targetY, behavior: "instant" });
      requestAnimationFrame(() => window.scrollTo({ top: targetY, behavior: "instant" }));
    } else {
      forceHomeTop = false;
      if (parts[0] === "shop") renderShop(parts[1] || "all");
      else if (parts[0] === "product") {
        if (parts[1]) {
          const rec = readStore("vss_recently_viewed", []).filter(s => s !== parts[1]);
          rec.unshift(parts[1]);
          writeStore("vss_recently_viewed", rec.slice(0, 8));
        }
        renderPDP(parts[1]);
      }
      else if (parts[0] === "wishlist") renderWishlist();
      else if (parts[0] === "cart") renderFullCart();
      else if (parts[0] === "checkout") { renderCheckout(); bindVssDropdowns(app); }
      else if (parts[0] === "about") renderAbout();
      else if (parts[0] === "contact") renderContact();
      else if (parts[0] === "careers") renderCareers();
      else if (parts[0] === "policy") renderPolicy(parts[1] || "shipping");
      else renderHome();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    applyLangToDom();
    onScrollEffects();
  }
  window.addEventListener("hashchange", route);

  // Smart phone links: direct call on smartphones, copy number on PC / Laptop / iPad
  document.addEventListener("click", e => {
    const link = e.target.closest('a[href^="tel:"]');
    if (!link) return;
    const ua = navigator.userAgent || "";
    const isPhone = /iPhone|Android.*Mobile|Windows Phone/i.test(ua);
    if (!isPhone) {
      e.preventDefault();
      const num = (link.dataset.phone || link.getAttribute("href").replace(/^tel:/, "")).trim();
      navigator.clipboard?.writeText(num).catch(() => {});
      toast(`Đã sao chép SĐT: ${CFG.hotline}`);
    }
  });

  // Mobile Slide-in Submenu Panels
  const mnavDialog = document.getElementById("mobileNavDialog");
  if (mnavDialog) {
    const mainPanel = mnavDialog.querySelector(".mnav-panel:not(.mnav-subpanel)");
    const subPanels = mnavDialog.querySelectorAll(".mnav-subpanel");
    const showMainMnav = () => {
      mainPanel?.classList.remove("hidden");
      subPanels.forEach(p => p.classList.add("hidden"));
    };
    mnavDialog.querySelectorAll("[data-mnav-open]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.mnavOpen;
        mainPanel?.classList.add("hidden");
        subPanels.forEach(p => p.classList.toggle("hidden", p.dataset.mnavPanel !== target));
      });
    });
    mnavDialog.querySelectorAll("[data-mnav-back]").forEach(btn => {
      btn.addEventListener("click", showMainMnav);
    });
    mnavDialog.addEventListener("close", showMainMnav);
  }

  document.addEventListener("click", e => {
    if (!e.target.closest(".card-media")) {
      document.querySelectorAll(".card-media.quick-size-open").forEach(m => m.classList.remove("quick-size-open"));
    }
    if (!e.target.closest("[data-cart-dd]")) {
      document.querySelectorAll(".cart-dd-menu").forEach(m => m.classList.add("hidden"));
      document.querySelectorAll(".cart-dd.open").forEach(d => d.classList.remove("open"));
    }
    if (!e.target.closest("[data-vss-dd]")) {
      document.querySelectorAll(".vss-dd-menu").forEach(m => m.classList.add("hidden"));
      document.querySelectorAll(".vss-dd.open").forEach(d => d.classList.remove("open"));
    }
  });
  window.addEventListener("scroll", () => {
    document.querySelectorAll(".card-media.quick-size-open").forEach(m => m.classList.remove("quick-size-open"));
  }, { passive: true });

  updateCounters();
  route();
})();
