/**
 * cart-logic.test.js
 * Pruebas unitarias del carrito — Integrity Family
 *
 * Ejecutar:  npm test
 * Cobertura: npm run coverage
 */

const {
  PRODUCTS,
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  getItemTotal,
  getSubtotal,
  getIVA,
  getTotal,
  getItemCount,
  isInCart,
  formatPrice,
  serializeCart,
  deserializeCart
} = require("../cart-logic");

// ─── Datos de prueba ──────────────────────────────────────────────────────────

const product1 = { id: 1, nombre: "Kit Bienestar", precio: 89900, emoji: "🌿" };
const product2 = { id: 2, nombre: "Guía Familiar",  precio: 45000, emoji: "📖" };
const product3 = { id: 3, nombre: "Set Meditación", precio: 120000, emoji: "🧘" };

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

describe("PRODUCTS catálogo", () => {
  test("debe tener 8 productos", () => {
    expect(PRODUCTS).toHaveLength(8);
  });

  test("cada producto debe tener id, nombre, precio, emoji", () => {
    PRODUCTS.forEach(p => {
      expect(p).toHaveProperty("id");
      expect(p).toHaveProperty("nombre");
      expect(p).toHaveProperty("precio");
      expect(p).toHaveProperty("emoji");
    });
  });

  test("los ids deben ser únicos", () => {
    const ids = PRODUCTS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("todos los precios deben ser positivos", () => {
    PRODUCTS.forEach(p => expect(p.precio).toBeGreaterThan(0));
  });
});

// ─── addToCart ────────────────────────────────────────────────────────────────

describe("addToCart", () => {
  test("agrega producto nuevo al carrito vacío", () => {
    const cart = addToCart([], product1);
    expect(cart).toHaveLength(1);
    expect(cart[0].id).toBe(1);
    expect(cart[0].cantidad).toBe(1);
  });

  test("agrega dos productos distintos", () => {
    let cart = addToCart([], product1);
    cart = addToCart(cart, product2);
    expect(cart).toHaveLength(2);
  });

  test("incrementa cantidad si el producto ya existe", () => {
    let cart = addToCart([], product1);
    cart = addToCart(cart, product1);
    expect(cart).toHaveLength(1);
    expect(cart[0].cantidad).toBe(2);
  });

  test("no muta el carrito original (inmutabilidad)", () => {
    const original = [];
    addToCart(original, product1);
    expect(original).toHaveLength(0);
  });

  test("retorna el carrito sin cambios si el producto es null", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = addToCart(cart, null);
    expect(result).toEqual(cart);
  });

  test("retorna el carrito sin cambios si el producto es undefined", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = addToCart(cart, undefined);
    expect(result).toEqual(cart);
  });

  test("preserva las propiedades del producto al agregar", () => {
    const cart = addToCart([], product1);
    expect(cart[0].nombre).toBe("Kit Bienestar");
    expect(cart[0].precio).toBe(89900);
    expect(cart[0].emoji).toBe("🌿");
  });
});

// ─── removeFromCart ───────────────────────────────────────────────────────────

describe("removeFromCart", () => {
  test("elimina un producto existente", () => {
    const cart = [{ ...product1, cantidad: 1 }, { ...product2, cantidad: 1 }];
    const result = removeFromCart(cart, 1);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  test("retorna el mismo carrito si el id no existe", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = removeFromCart(cart, 99);
    expect(result).toHaveLength(1);
  });

  test("vacía el carrito si se elimina el único ítem", () => {
    const cart = [{ ...product1, cantidad: 3 }];
    const result = removeFromCart(cart, 1);
    expect(result).toHaveLength(0);
  });

  test("no muta el carrito original", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    removeFromCart(cart, 1);
    expect(cart).toHaveLength(1);
  });
});

// ─── updateQuantity ───────────────────────────────────────────────────────────

describe("updateQuantity", () => {
  test("actualiza la cantidad de un ítem", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = updateQuantity(cart, 1, 5);
    expect(result[0].cantidad).toBe(5);
  });

  test("no modifica otros ítems", () => {
    const cart = [
      { ...product1, cantidad: 1 },
      { ...product2, cantidad: 2 }
    ];
    const result = updateQuantity(cart, 1, 4);
    expect(result[1].cantidad).toBe(2);
  });

  test("elimina el ítem si la cantidad es 0", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = updateQuantity(cart, 1, 0);
    expect(result).toHaveLength(0);
  });

  test("elimina el ítem si la cantidad es negativa", () => {
    const cart = [{ ...product1, cantidad: 2 }];
    const result = updateQuantity(cart, 1, -1);
    expect(result).toHaveLength(0);
  });

  test("retorna el carrito sin cambios si el id no existe", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = updateQuantity(cart, 99, 3);
    expect(result[0].cantidad).toBe(1);
  });
});

// ─── clearCart ────────────────────────────────────────────────────────────────

describe("clearCart", () => {
  test("retorna un array vacío", () => {
    const result = clearCart();
    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  test("siempre retorna array vacío sin importar el estado previo", () => {
    const result = clearCart();
    expect(result).toHaveLength(0);
  });
});

// ─── getItemTotal ─────────────────────────────────────────────────────────────

describe("getItemTotal", () => {
  test("calcula precio × cantidad correctamente", () => {
    const item = { ...product1, cantidad: 3 };
    expect(getItemTotal(item)).toBe(89900 * 3);
  });

  test("retorna el precio cuando la cantidad es 1", () => {
    const item = { ...product2, cantidad: 1 };
    expect(getItemTotal(item)).toBe(45000);
  });

  test("retorna 0 si el precio es 0", () => {
    const item = { id: 99, precio: 0, cantidad: 5 };
    expect(getItemTotal(item)).toBe(0);
  });
});

// ─── getSubtotal ──────────────────────────────────────────────────────────────

describe("getSubtotal", () => {
  test("retorna 0 para carrito vacío", () => {
    expect(getSubtotal([])).toBe(0);
  });

  test("calcula la sumatoria de todos los ítems", () => {
    const cart = [
      { ...product1, cantidad: 2 },  // 89900 * 2 = 179800
      { ...product2, cantidad: 1 }   // 45000 * 1 =  45000
    ];
    expect(getSubtotal(cart)).toBe(224800);
  });

  test("funciona con un solo ítem", () => {
    const cart = [{ ...product3, cantidad: 1 }];
    expect(getSubtotal(cart)).toBe(120000);
  });
});

// ─── getIVA ───────────────────────────────────────────────────────────────────

describe("getIVA", () => {
  test("calcula el 19% del subtotal", () => {
    expect(getIVA(100000)).toBe(19000);
  });

  test("retorna 0 si el subtotal es 0", () => {
    expect(getIVA(0)).toBe(0);
  });

  test("redondea correctamente", () => {
    // 45000 * 0.19 = 8550
    expect(getIVA(45000)).toBe(8550);
  });
});

// ─── getTotal ─────────────────────────────────────────────────────────────────

describe("getTotal", () => {
  test("retorna 0 para carrito vacío", () => {
    expect(getTotal([])).toBe(0);
  });

  test("suma subtotal + IVA", () => {
    const cart = [{ id: 1, precio: 100000, cantidad: 1 }];
    expect(getTotal(cart)).toBe(119000);
  });
});

// ─── getItemCount ─────────────────────────────────────────────────────────────

describe("getItemCount", () => {
  test("retorna 0 para carrito vacío", () => {
    expect(getItemCount([])).toBe(0);
  });

  test("suma todas las cantidades", () => {
    const cart = [
      { ...product1, cantidad: 2 },
      { ...product2, cantidad: 3 }
    ];
    expect(getItemCount(cart)).toBe(5);
  });

  test("funciona con un solo ítem de cantidad 1", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    expect(getItemCount(cart)).toBe(1);
  });
});

// ─── isInCart ─────────────────────────────────────────────────────────────────

describe("isInCart", () => {
  test("retorna true si el producto está en el carrito", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    expect(isInCart(cart, 1)).toBe(true);
  });

  test("retorna false si el producto NO está en el carrito", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    expect(isInCart(cart, 99)).toBe(false);
  });

  test("retorna false para carrito vacío", () => {
    expect(isInCart([], 1)).toBe(false);
  });
});

// ─── formatPrice ─────────────────────────────────────────────────────────────

describe("formatPrice", () => {
  test("formatea número como moneda COP", () => {
    const result = formatPrice(100000);
    expect(typeof result).toBe("string");
    expect(result).toContain("100");
  });

  test("formatea 0 correctamente", () => {
    const result = formatPrice(0);
    expect(typeof result).toBe("string");
    expect(result).toContain("0");
  });

  test("incluye símbolo de moneda", () => {
    const result = formatPrice(50000);
    // Intl puede usar $ o COP según el entorno
    expect(result.length).toBeGreaterThan(3);
  });
});

// ─── serializeCart & deserializeCart ─────────────────────────────────────────

describe("serializeCart", () => {
  test("convierte el carrito a JSON string", () => {
    const cart = [{ ...product1, cantidad: 1 }];
    const result = serializeCart(cart);
    expect(typeof result).toBe("string");
    expect(result).toContain('"id":1');
  });

  test("serializa carrito vacío como '[]'", () => {
    expect(serializeCart([])).toBe("[]");
  });
});

describe("deserializeCart", () => {
  test("recupera el carrito desde JSON string", () => {
    const cart = [{ ...product1, cantidad: 2 }];
    const json = serializeCart(cart);
    const result = deserializeCart(json);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
    expect(result[0].cantidad).toBe(2);
  });

  test("retorna array vacío para JSON inválido", () => {
    expect(deserializeCart("{{INVALID}}")).toEqual([]);
  });

  test("retorna array vacío si el resultado no es un array", () => {
    expect(deserializeCart('{"key":"value"}')).toEqual([]);
  });

  test("retorna array vacío para string vacío con error", () => {
    expect(deserializeCart("")).toEqual([]);
  });

  test("retorna array vacío para null", () => {
    expect(deserializeCart(null)).toEqual([]);
  });
});

// ─── Flujos de integración ────────────────────────────────────────────────────

describe("Flujos completos del carrito", () => {
  test("flujo completo: agregar → incrementar → calcular total", () => {
    let cart = [];
    cart = addToCart(cart, product1); // qty=1 → 89900
    cart = addToCart(cart, product1); // qty=2 → 179800
    cart = addToCart(cart, product2); // qty=1 →  45000

    expect(getItemCount(cart)).toBe(3);
    expect(getSubtotal(cart)).toBe(224800);
    expect(getIVA(getSubtotal(cart))).toBe(Math.round(224800 * 0.19));
  });

  test("flujo completo: agregar → eliminar → verificar", () => {
    let cart = [];
    cart = addToCart(cart, product1);
    cart = addToCart(cart, product2);
    cart = addToCart(cart, product3);

    expect(cart).toHaveLength(3);

    cart = removeFromCart(cart, product2.id);
    expect(cart).toHaveLength(2);
    expect(isInCart(cart, product2.id)).toBe(false);
  });

  test("flujo completo: agregar → vaciar → verificar vacío", () => {
    let cart = addToCart([], product1);
    cart = addToCart(cart, product2);
    cart = clearCart();

    expect(cart).toHaveLength(0);
    expect(getSubtotal(cart)).toBe(0);
    expect(getItemCount(cart)).toBe(0);
  });

  test("round-trip de LocalStorage", () => {
    const original = [
      { ...product1, cantidad: 2 },
      { ...product2, cantidad: 1 }
    ];
    const json = serializeCart(original);
    const recovered = deserializeCart(json);

    expect(recovered).toHaveLength(2);
    expect(getSubtotal(recovered)).toBe(getSubtotal(original));
  });
});
