/**
 * app.js
 * Capa de presentación e interacción con el DOM.
 * Integrity Family · Tienda de Bienestar Familiar
 *
 * Separación clara:
 *   - cart-logic.js  → lógica pura (sin DOM)
 *   - app.js         → manipulación del DOM
 */

// ─── Estado global ────────────────────────────────────────────────────────────

let cartState = [];

// ─── LocalStorage ─────────────────────────────────────────────────────────────

const STORAGE_KEY = "integrity_family_cart";

const saveCart = () =>
  localStorage.setItem(STORAGE_KEY, serializeCart(cartState));

const loadCart = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  cartState = raw ? deserializeCart(raw) : [];
};

// ─── Renderizar catálogo ──────────────────────────────────────────────────────

const renderProducts = () => {
  const grid = document.getElementById("products-grid");
  grid.innerHTML = "";

  PRODUCTS.forEach((p, i) => {
    const inCart = isInCart(cartState, p.id);
    const card = document.createElement("article");
    card.className = "product-card";
    card.style.animationDelay = `${i * 60}ms`;
    card.innerHTML = `
      ${p.badge ? `<span class="badge badge--${p.badge.toLowerCase()}">${p.badge}</span>` : ""}
      <div class="product-emoji" aria-hidden="true">${p.emoji}</div>
      <span class="product-category">${p.categoria}</span>
      <h3 class="product-name">${p.nombre}</h3>
      <p class="product-desc">${p.descripcion}</p>
      <div class="product-footer">
        <span class="product-price">${formatPrice(p.precio)}</span>
        <button
          class="btn-add ${inCart ? "btn-add--active" : ""}"
          data-id="${p.id}"
          aria-label="Agregar ${p.nombre} al carrito"
          ${inCart ? 'aria-pressed="true"' : 'aria-pressed="false"'}
        >
          ${inCart ? "✓ Agregado" : "+ Agregar"}
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
};

// ─── Renderizar carrito ───────────────────────────────────────────────────────

const renderCart = () => {
  const list = document.getElementById("cart-list");
  const emptyMsg = document.getElementById("cart-empty");
  const summary = document.getElementById("cart-summary");
  const badge = document.getElementById("cart-badge");
  const count = getItemCount(cartState);

  // Badge
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";

  if (cartState.length === 0) {
    emptyMsg.style.display = "block";
    list.style.display = "none";
    summary.style.display = "none";
    return;
  }

  emptyMsg.style.display = "none";
  list.style.display = "block";
  summary.style.display = "block";

  list.innerHTML = "";
  cartState.forEach(item => {
    const row = document.createElement("li");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item__info">
        <span class="cart-item__emoji">${item.emoji}</span>
        <div>
          <p class="cart-item__name">${item.nombre}</p>
          <p class="cart-item__unit">${formatPrice(item.precio)} / ud.</p>
        </div>
      </div>
      <div class="cart-item__controls">
        <button class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
        <span class="qty-value" aria-live="polite">${item.cantidad}</span>
        <button class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
      </div>
      <div class="cart-item__right">
        <p class="cart-item__total">${formatPrice(getItemTotal(item))}</p>
        <button class="btn-remove" data-id="${item.id}" aria-label="Eliminar ${item.nombre}">✕</button>
      </div>
    `;
    list.appendChild(row);
  });

  // Summary
  const subtotal = getSubtotal(cartState);
  const iva = getIVA(subtotal);
  const total = subtotal + iva;

  document.getElementById("subtotal-value").textContent = formatPrice(subtotal);
  document.getElementById("iva-value").textContent = formatPrice(iva);
  document.getElementById("total-value").textContent = formatPrice(total);
};

// ─── Actualizar todo ──────────────────────────────────────────────────────────

const updateUI = () => {
  saveCart();
  renderProducts();
  renderCart();
};

// ─── Event Listeners ──────────────────────────────────────────────────────────

const setupEvents = () => {
  // Agregar producto
  document.getElementById("products-grid").addEventListener("click", e => {
    const btn = e.target.closest(".btn-add");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const product = PRODUCTS.find(p => p.id === id);
    if (product) {
      cartState = addToCart(cartState, product);
      btn.classList.add("btn-add--pulse");
      setTimeout(() => btn.classList.remove("btn-add--pulse"), 400);
      updateUI();
    }
  });

  // Acciones dentro del carrito (delegación)
  document.getElementById("cart-list").addEventListener("click", e => {
    const btn = e.target.closest("[data-id]");
    if (!btn) return;
    const id = Number(btn.dataset.id);

    if (btn.classList.contains("btn-remove")) {
      cartState = removeFromCart(cartState, id);
    } else if (btn.dataset.action === "increase") {
      const item = cartState.find(i => i.id === id);
      if (item) cartState = updateQuantity(cartState, id, item.cantidad + 1);
    } else if (btn.dataset.action === "decrease") {
      const item = cartState.find(i => i.id === id);
      if (item) cartState = updateQuantity(cartState, id, item.cantidad - 1);
    }
    updateUI();
  });

  // Vaciar carrito
  document.getElementById("btn-clear-cart").addEventListener("click", () => {
    cartState = clearCart();
    updateUI();
  });

  // Abrir / cerrar drawer carrito
  document.getElementById("btn-open-cart").addEventListener("click", () => {
    document.getElementById("cart-drawer").classList.add("cart-drawer--open");
    document.getElementById("cart-overlay").classList.add("active");
  });

  const closeDrawer = () => {
    document.getElementById("cart-drawer").classList.remove("cart-drawer--open");
    document.getElementById("cart-overlay").classList.remove("active");
  };

  document.getElementById("btn-close-cart").addEventListener("click", closeDrawer);
  document.getElementById("cart-overlay").addEventListener("click", closeDrawer);

  // Filtro de categorías
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.category;
      document.querySelectorAll(".product-card").forEach(card => {
        const catEl = card.querySelector(".product-category");
        card.style.display =
          cat === "all" || catEl.textContent === cat ? "flex" : "none";
      });
    });
  });
};

// ─── Init ─────────────────────────────────────────────────────────────────────

const init = () => {
  loadCart();
  renderProducts();
  renderCart();
  setupEvents();
};

document.addEventListener("DOMContentLoaded", init);
