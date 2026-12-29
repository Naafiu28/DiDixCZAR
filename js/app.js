(() => {
  const STORAGE_KEY = "didixczar_store_v1";
  const CART_KEY = "didixczar_cart_v1";

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const $ = (s) => document.querySelector(s);

  let state = loadState();
  let cart = loadCart();
  let activeCategory = "ALL";
  let searchQuery = "";
  let sortMode = "featured";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return clone(window.DIDIXCZAR_DEFAULTS);
  }
  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (_) { return []; }
  }
  function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

  const fmt = (n) => `${state.cash.currency}${Number(n || 0).toLocaleString()}`;

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(window.__toastT);
    window.__toastT = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderResources() {
    const r = state.resources;
    document.title = `${r.storeName} — Modern Lifestyle Store`;
    $("#storeNameText").textContent = r.storeName;
    $("#footerStoreName").textContent = r.storeName;
    $("#announcementBar").textContent = r.announcement;
    $("#heroBadge").textContent = r.heroBadge;
    $("#heroTitle").textContent = r.heroTitle;
    $("#heroSubtitle").textContent = r.heroSubtitle;
    $("#heroImage").src = r.heroImage || window.DIDIXCZAR_DEFAULTS.resources.heroImage;
    $("#trustDhaka").textContent = fmt(state.cash.dhakaFee);
    $("#trustNation").textContent = fmt(state.cash.outsideFee);
    $("#supportLine").textContent = r.supportContact;
    $("#footerContact").textContent = r.supportContact;
    $("#footerTagline").textContent = "Nationwide Cash on Delivery • Editable Storefront";
    $("#footerYear").textContent = `© ${new Date().getFullYear()} ${r.storeName}`;
  }

  function renderCategories() {
    const bar = $("#categoryBar");
    const cats = ["ALL", ...state.categories];
    bar.innerHTML = cats.map((c) => `
      <button type="button" class="cat-pill ${c === activeCategory ? "active" : ""}" data-cat="${escapeHtml(c)}">
        ${c === "ALL" ? "All Products" : escapeHtml(c)}
      </button>
    `).join("");
    bar.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderCategories();
        renderProducts();
      });
    });

    $("#cmsCategorySelect").innerHTML = state.categories
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");
  }

  function renderProducts() {
    let list = [...state.products];
    if (activeCategory !== "ALL") list = list.filter((p) => p.category === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
    }
    if (sortMode === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortMode === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sortMode === "name") list.sort((a, b) => a.name.localeCompare(b.name));

    const grid = $("#productGrid");
    if (!list.length) {
      grid.innerHTML = `<p class="muted">No products match your filter. Try clearing search or add items in Manage Store.</p>`;
      return;
    }

    grid.innerHTML = list.map((p) => `
      <article class="prod-card">
        <div class="prod-img-wrap">
          <img src="${escapeHtml(p.image || window.DIDIXCZAR_DEFAULTS.resources.heroImage)}" alt="${escapeHtml(p.name)}" />
          ${p.badge ? `<span class="prod-badge">${escapeHtml(p.badge)}</span>` : ""}
        </div>
        <div class="prod-body">
          <span class="prod-cat">${escapeHtml(p.category)}</span>
          <h3 class="prod-title">${escapeHtml(p.name)}</h3>
          <p class="prod-desc">${escapeHtml(p.description || "")}</p>
          <div class="price-row">
            <span class="price">${fmt(p.price)}</span>
            ${p.oldPrice && Number(p.oldPrice) > Number(p.price) ? `<span class="old-price">${fmt(p.oldPrice)}</span>` : ""}
          </div>
          <button type="button" class="btn-primary full" data-add="${escapeHtml(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>
            ${p.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => addToCart(btn.dataset.add));
    });
  }

  function addToCart(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    const existing = cart.find((c) => c.id === productId);
    if (existing) existing.qty += 1;
    else cart.push({ id: productId, qty: 1 });
    saveCart();
    renderCart();
    toast(`Added ${prod.name} to cart`);
  }

  function renderCart() {
    const totalQty = cart.reduce((acc, c) => acc + c.qty, 0);
    $("#cartCount").textContent = String(totalQty);

    $("#deliveryZone").innerHTML = `
      <option value="dhaka">Inside Dhaka (${fmt(state.cash.dhakaFee)})</option>
      <option value="outside">Outside Dhaka (${fmt(state.cash.outsideFee)})</option>
    `;
    $("#paymentMethod").innerHTML = state.cash.paymentMethods
      .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
      .join("");

    const wrap = $("#cartItems");
    if (!cart.length) {
      wrap.innerHTML = `<p class="muted">Your cart is empty.</p>`;
    } else {
      wrap.innerHTML = cart.map((line) => {
        const p = state.products.find((x) => x.id === line.id);
        if (!p) return "";
        return `
          <div class="cart-item">
            <div>
              <strong>${escapeHtml(p.name)}</strong>
              <div class="muted">${fmt(p.price)} each</div>
            </div>
            <div class="qty-row">
              <button type="button" data-dec="${escapeHtml(p.id)}">−</button>
              <span>${line.qty}</span>
              <button type="button" data-inc="${escapeHtml(p.id)}">+</button>
            </div>
          </div>`;
      }).join("");
      wrap.querySelectorAll("[data-dec]").forEach((b) => b.onclick = () => {
        const line = cart.find((c) => c.id === b.dataset.dec);
        if (!line) return;
        line.qty -= 1;
        if (line.qty <= 0) cart = cart.filter((c) => c.id !== line.id);
        saveCart(); renderCart();
      });
      wrap.querySelectorAll("[data-inc]").forEach((b) => b.onclick = () => {
        const line = cart.find((c) => c.id === b.dataset.inc);
        if (line) { line.qty += 1; saveCart(); renderCart(); }
      });
    }
    updateTotals();
  }

  function updateTotals() {
    const subtotal = cart.reduce((sum, line) => {
      const p = state.products.find((x) => x.id === line.id);
      return sum + (p ? p.price * line.qty : 0);
    }, 0);
    const zone = $("#deliveryZone").value || "dhaka";
    const baseFee = zone === "outside" ? Number(state.cash.outsideFee) : Number(state.cash.dhakaFee);
    const freeThreshold = Number(state.cash.freeShipThreshold || 0);
    const shipping = subtotal === 0 || (freeThreshold > 0 && subtotal >= freeThreshold) ? 0 : baseFee;
    $("#cartSubtotal").textContent = fmt(subtotal);
    $("#cartShipping").textContent = shipping === 0 ? "FREE" : fmt(shipping);
    $("#cartTotal").textContent = fmt(subtotal + shipping);
  }

  function renderAdminLists() {
    $("#cmsProductList").innerHTML = state.products.map((p) => `
      <div class="cms-item">
        <div><strong>${escapeHtml(p.name)}</strong><div class="muted">${escapeHtml(p.category)} • ${fmt(p.price)} • Stock ${p.stock}</div></div>
        <div class="btn-row">
          <button type="button" class="btn-outline" data-edit="${escapeHtml(p.id)}">Edit</button>
          <button type="button" class="btn-danger" data-del="${escapeHtml(p.id)}">Delete</button>
        </div>
      </div>
    `).join("");

    $("#cmsProductList").querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => {
      const p = state.products.find((x) => x.id === b.dataset.edit);
      if (!p) return;
      const f = $("#productForm");
      f.id.value = p.id;
      f.name.value = p.name;
      f.category.value = p.category;
      f.price.value = p.price;
      f.oldPrice.value = p.oldPrice || "";
      f.stock.value = p.stock;
      f.badge.value = p.badge || "";
      f.image.value = p.image || "";
      f.description.value = p.description || "";
    });
    $("#cmsProductList").querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
      state.products = state.products.filter((x) => x.id !== b.dataset.del);
      saveState(); renderAll(); toast("Product deleted");
    });

    $("#cmsCategoryList").innerHTML = state.categories.map((c) => `
      <div class="cms-item">
        <strong>${escapeHtml(c)}</strong>
        <button type="button" class="btn-danger" data-delcat="${escapeHtml(c)}">Remove</button>
      </div>
    `).join("");
    $("#cmsCategoryList").querySelectorAll("[data-delcat]").forEach((b) => b.onclick = () => {
      state.categories = state.categories.filter((x) => x !== b.dataset.delcat);
      if (activeCategory === b.dataset.delcat) activeCategory = "ALL";
      saveState(); renderAll(); toast("Product type removed");
    });

    const cf = $("#cashForm");
    cf.currency.value = state.cash.currency;
    cf.dhakaFee.value = state.cash.dhakaFee;
    cf.outsideFee.value = state.cash.outsideFee;
    cf.freeShipThreshold.value = state.cash.freeShipThreshold;
    cf.paymentMethods.value = state.cash.paymentMethods.join(", ");

    const rf = $("#resourcesForm");
    rf.storeName.value = state.resources.storeName;
    rf.announcement.value = state.resources.announcement;
    rf.heroBadge.value = state.resources.heroBadge;
    rf.heroTitle.value = state.resources.heroTitle;
    rf.heroSubtitle.value = state.resources.heroSubtitle;
    rf.heroImage.value = state.resources.heroImage.startsWith("data:") ? "" : state.resources.heroImage;
    rf.supportContact.value = state.resources.supportContact;
  }

  function renderAll() {
    renderResources();
    renderCategories();
    renderProducts();
    renderCart();
    renderAdminLists();
  }

  function openDrawer(id) {
    $("#backdrop").hidden = false;
    $(`#${id}`).hidden = false;
  }
  function closeDrawers() {
    $("#backdrop").hidden = true;
    document.querySelectorAll(".drawer").forEach((d) => { d.hidden = true; });
  }

  $("#cartBtn").onclick = () => { renderCart(); openDrawer("cartDrawer"); };
  $("#adminBtn").onclick = () => { renderAdminLists(); openDrawer("adminDrawer"); };
  $("#heroManageBtn").onclick = () => { renderAdminLists(); openDrawer("adminDrawer"); };
  $("#backdrop").onclick = closeDrawers;
  document.querySelectorAll("[data-close]").forEach((b) => b.onclick = closeDrawers);

  $("#searchInput").addEventListener("input", (e) => { searchQuery = e.target.value; renderProducts(); });
  $("#sortSelect").addEventListener("change", (e) => { sortMode = e.target.value; renderProducts(); });
  $("#deliveryZone").addEventListener("change", updateTotals);

  $("#checkoutForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cart.length) { toast("Add at least one item to place an order."); return; }
    const fd = new FormData(e.target);
    const code = "DC-" + Math.floor(100000 + Math.random() * 900000);
    const box = $("#orderConfirm");
    box.hidden = false;
    box.textContent = `Order ${code} confirmed for ${fd.get("customerName")} (${$("#paymentMethod").value}) — Total ${$("#cartTotal").textContent}. Demo mode: no real charge made.`;
    cart = [];
    saveCart();
    e.target.reset();
    renderCart();
    toast(`Order ${code} placed!`);
  });

  document.querySelectorAll(".admin-tab").forEach((t) => {
    t.onclick = () => {
      document.querySelectorAll(".admin-tab").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      $(`#atab-${t.dataset.atab}`).classList.add("active");
    };
  });

  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const item = {
      id: f.id.value || `p-${Date.now()}`,
      name: f.name.value.trim(),
      category: f.category.value,
      price: Number(f.price.value),
      oldPrice: f.oldPrice.value ? Number(f.oldPrice.value) : 0,
      stock: Number(f.stock.value),
      badge: f.badge.value.trim(),
      image: f.image.value.trim() || window.DIDIXCZAR_DEFAULTS.products[0].image,
      description: f.description.value.trim(),
    };
    const idx = state.products.findIndex((x) => x.id === item.id);
    if (idx >= 0) state.products[idx] = item;
    else state.products.unshift(item);
    saveState(); f.reset(); f.id.value = ""; renderAll(); toast("Product saved");
  });
  $("#resetProdFormBtn").onclick = () => { $("#productForm").reset(); $("#productForm").id.value = ""; };

  $("#categoryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = e.target.catName.value.trim();
    if (name && !state.categories.includes(name)) {
      state.categories.push(name);
      saveState(); renderAll(); toast(`Added type: ${name}`);
    }
    e.target.reset();
  });

  $("#cashForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    state.cash = {
      currency: f.currency.value.trim() || "৳",
      dhakaFee: Number(f.dhakaFee.value),
      outsideFee: Number(f.outsideFee.value),
      freeShipThreshold: Number(f.freeShipThreshold.value),
      paymentMethods: f.paymentMethods.value.split(",").map((s) => s.trim()).filter(Boolean),
    };
    saveState(); renderAll(); toast("Cash & delivery settings updated");
  });

  $("#resourcesForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    state.resources = {
      storeName: f.storeName.value.trim(),
      announcement: f.announcement.value.trim(),
      heroBadge: f.heroBadge.value.trim(),
      heroTitle: f.heroTitle.value.trim(),
      heroSubtitle: f.heroSubtitle.value.trim(),
      heroImage: f.heroImage.value.trim() || window.DIDIXCZAR_DEFAULTS.resources.heroImage,
      supportContact: f.supportContact.value.trim(),
    };
    saveState(); renderAll(); toast("Store resources updated");
  });

  $("#exportJsonBtn").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "didixczar-store-backup.json";
    a.click();
  };
  $("#importJsonInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.products && parsed.categories && parsed.cash && parsed.resources) {
        state = parsed;
        saveState(); renderAll(); toast("Store backup imported!");
      }
    } catch (_) { toast("Invalid JSON file"); }
  });
  $("#factoryResetBtn").onclick = () => {
    state = clone(window.DIDIXCZAR_DEFAULTS);
    cart = [];
    saveState(); saveCart(); renderAll(); toast("Store reset to defaults");
  };

  renderAll();
})();
