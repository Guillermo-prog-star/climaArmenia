/**
 * dom.test.js
 * Pruebas con jsdom — Integrity Family
 *
 * Demuestra el uso de jsdom para simular el DOM del navegador
 * dentro del entorno de pruebas Node.js.
 */

const { JSDOM } = require("jsdom");
const {
  addToCart,
  removeFromCart,
  getSubtotal,
  getItemCount,
  formatPrice,
  isInCart
} = require("../cart-logic");

// ─── ¿Qué es jsdom? ────────────────────────────────────────────────────────
//
// jsdom es una implementación en JavaScript puro del estándar DOM/HTML del W3C.
// Permite simular el entorno del navegador (document, window, localStorage)
// dentro de Node.js, lo que es esencial para probar código que interactúa
// con el DOM sin abrir un navegador real.
//
// Casos de uso principales:
//   - Probar manipulaciones de document (querySelector, innerHTML, etc.)
//   - Simular localStorage y sessionStorage
//   - Probar eventos del DOM
//   - Renderizar componentes HTML en tests
// ──────────────────────────────────────────────────────────────────────────────

// ─── Configurar jsdom con localStorage simulado ───────────────────────────────

const createDOM = (html = "<!DOCTYPE html><html><body></body></html>") => {
  const dom = new JSDOM(html, {
    url: "http://localhost",         // necesario para localStorage
    runScripts: "dangerously",       // permite ejecutar scripts inline
    resources: "usable"
  });
  return dom;
};

// ─── Tests DOM — Renderizado de productos ─────────────────────────────────────

describe("jsdom — Simulación de DOM", () => {
  test("jsdom crea un document válido", () => {
    const { window } = createDOM();
    expect(window.document).toBeDefined();
    expect(window.document.body).toBeDefined();
  });

  test("se puede crear y agregar un elemento al DOM", () => {
    const { window } = createDOM();
    const { document } = window;

    const div = document.createElement("div");
    div.id = "cart-container";
    div.innerHTML = "<p>Carrito vacío</p>";
    document.body.appendChild(div);

    expect(document.getElementById("cart-container")).not.toBeNull();
    expect(document.querySelector("p").textContent).toBe("Carrito vacío");
  });

  test("renderiza correctamente el nombre y precio de un producto en HTML", () => {
    const { window } = createDOM();
    const { document } = window;

    const product = { id: 1, nombre: "Kit Bienestar Familiar", precio: 89900, emoji: "🌿" };

    // Simular renderizado de una card
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <span class="product-emoji">${product.emoji}</span>
      <h3 class="product-name">${product.nombre}</h3>
      <span class="product-price">${formatPrice(product.precio)}</span>
      <button class="btn-add" data-id="${product.id}">+ Agregar</button>
    `;
    document.body.appendChild(card);

    expect(document.querySelector(".product-name").textContent).toBe("Kit Bienestar Familiar");
    expect(document.querySelector(".btn-add").dataset.id).toBe("1");
    expect(document.querySelector(".product-emoji").textContent).toBe("🌿");
  });

  test("renderiza el subtotal del carrito en el DOM", () => {
    const { window } = createDOM();
    const { document } = window;

    let cart = [];
    cart = addToCart(cart, { id: 1, nombre: "Kit Bienestar", precio: 89900, emoji: "🌿" });
    cart = addToCart(cart, { id: 2, nombre: "Guía Familiar",  precio: 45000, emoji: "📖" });

    const subtotalEl = document.createElement("span");
    subtotalEl.id = "subtotal-value";
    subtotalEl.textContent = formatPrice(getSubtotal(cart));
    document.body.appendChild(subtotalEl);

    const el = document.getElementById("subtotal-value");
    expect(el).not.toBeNull();
    // El subtotal debe ser 89900 + 45000 = 134900
    expect(el.textContent).toContain("134");
  });

  test("simula LocalStorage con jsdom", () => {
    const { window } = createDOM();
    const { localStorage } = window;

    // Guardar carrito en localStorage simulado
    const cart = [{ id: 1, nombre: "Kit Bienestar", precio: 89900, emoji: "🌿", cantidad: 2 }];
    localStorage.setItem("integrity_family_cart", JSON.stringify(cart));

    const raw = localStorage.getItem("integrity_family_cart");
    expect(raw).not.toBeNull();

    const recovered = JSON.parse(raw);
    expect(recovered).toHaveLength(1);
    expect(recovered[0].cantidad).toBe(2);
  });

  test("jsdom simula eliminación de ítem y actualización del DOM", () => {
    const { window } = createDOM();
    const { document } = window;

    let cart = [
      { id: 1, nombre: "Kit Bienestar", precio: 89900, emoji: "🌿", cantidad: 1 },
      { id: 2, nombre: "Guía Familiar",  precio: 45000, emoji: "📖", cantidad: 1 }
    ];

    // Renderizar lista
    const ul = document.createElement("ul");
    ul.id = "cart-list";
    cart.forEach(item => {
      const li = document.createElement("li");
      li.dataset.id = item.id;
      li.textContent = item.nombre;
      ul.appendChild(li);
    });
    document.body.appendChild(ul);

    expect(document.querySelectorAll("li")).toHaveLength(2);

    // Simular eliminación
    cart = removeFromCart(cart, 1);
    const toRemove = document.querySelector('[data-id="1"]');
    toRemove.remove();

    expect(document.querySelectorAll("li")).toHaveLength(1);
    expect(isInCart(cart, 1)).toBe(false);
  });

  test("contador de badge se actualiza según el carrito", () => {
    const { window } = createDOM();
    const { document } = window;

    let cart = [];
    cart = addToCart(cart, { id: 1, precio: 89900, emoji: "🌿" });
    cart = addToCart(cart, { id: 1, precio: 89900, emoji: "🌿" }); // cantidad=2
    cart = addToCart(cart, { id: 2, precio: 45000, emoji: "📖" }); // cantidad=1

    const badge = document.createElement("span");
    badge.id = "cart-badge";
    badge.textContent = getItemCount(cart);
    document.body.appendChild(badge);

    expect(document.getElementById("cart-badge").textContent).toBe("3");
  });
});
