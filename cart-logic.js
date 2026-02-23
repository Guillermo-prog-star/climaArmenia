/**
 * cart-logic.js
 * Lógica de negocio del carrito - funciones puras sin efectos secundarios.
 * Integrity Family · Tienda de Bienestar Familiar
 */

// ─── Catálogo de productos ────────────────────────────────────────────────────

const PRODUCTS = [
  {
    id: 1,
    nombre: "Kit Bienestar Familiar",
    precio: 89900,
    categoria: "Salud",
    descripcion: "Vitaminas esenciales para toda la familia",
    emoji: "🌿",
    badge: "Popular"
  },
  {
    id: 2,
    nombre: "Guía de Comunicación Familiar",
    precio: 45000,
    categoria: "Educación",
    descripcion: "Manual para fortalecer los lazos familiares",
    emoji: "📖",
    badge: "Nuevo"
  },
  {
    id: 3,
    nombre: "Set de Meditación Familiar",
    precio: 120000,
    categoria: "Mindfulness",
    descripcion: "Almohadillas y guías de meditación para 4 personas",
    emoji: "🧘",
    badge: null
  },
  {
    id: 4,
    nombre: "Juego de Mesa Emocional",
    precio: 65000,
    categoria: "Juegos",
    descripcion: "Dinámica familiar para desarrollar la inteligencia emocional",
    emoji: "🎲",
    badge: "Oferta"
  },
  {
    id: 5,
    nombre: "Diario de Hábitos Familiar",
    precio: 38000,
    categoria: "Organización",
    descripcion: "Registro de metas y hábitos para 4 semanas",
    emoji: "📓",
    badge: null
  },
  {
    id: 6,
    nombre: "Taller Virtual Bienestar",
    precio: 150000,
    categoria: "Cursos",
    descripcion: "Acceso 3 meses a talleres online de bienestar familiar",
    emoji: "💻",
    badge: "Premium"
  },
  {
    id: 7,
    nombre: "Caja de Actividades Outdoor",
    precio: 95000,
    categoria: "Actividad",
    descripcion: "12 actividades al aire libre para toda la familia",
    emoji: "🌄",
    badge: null
  },
  {
    id: 8,
    nombre: "Pack Aromaterapia Familiar",
    precio: 72000,
    categoria: "Bienestar",
    descripcion: "Aceites esenciales y difusor para el hogar",
    emoji: "🕯️",
    badge: "Oferta"
  }
];

// ─── Funciones puras del carrito ──────────────────────────────────────────────

/**
 * Agrega un producto al carrito.
 * Si ya existe, incrementa la cantidad.
 * @param {Array} cart - Estado actual del carrito
 * @param {Object} product - Producto a agregar
 * @returns {Array} Nuevo estado del carrito
 */
const addToCart = (cart, product) => {
  if (!product || product.id === undefined) return cart;
  const exists = cart.find(item => item.id === product.id);
  if (exists) {
    return cart.map(item =>
      item.id === product.id
        ? { ...item, cantidad: item.cantidad + 1 }
        : item
    );
  }
  return [...cart, { ...product, cantidad: 1 }];
};

/**
 * Elimina completamente un producto del carrito.
 * @param {Array} cart
 * @param {number} productId
 * @returns {Array}
 */
const removeFromCart = (cart, productId) =>
  cart.filter(item => item.id !== productId);

/**
 * Actualiza la cantidad de un ítem (mínimo 1).
 * @param {Array} cart
 * @param {number} productId
 * @param {number} cantidad
 * @returns {Array}
 */
const updateQuantity = (cart, productId, cantidad) => {
  if (cantidad < 1) return removeFromCart(cart, productId);
  return cart.map(item =>
    item.id === productId ? { ...item, cantidad } : item
  );
};

/**
 * Vacía el carrito.
 * @returns {Array}
 */
const clearCart = () => [];

/**
 * Calcula el total por ítem.
 * @param {Object} item
 * @returns {number}
 */
const getItemTotal = item => item.precio * item.cantidad;

/**
 * Calcula el subtotal del carrito.
 * @param {Array} cart
 * @returns {number}
 */
const getSubtotal = cart =>
  cart.reduce((acc, item) => acc + getItemTotal(item), 0);

/**
 * Calcula el IVA (19%).
 * @param {number} subtotal
 * @returns {number}
 */
const getIVA = subtotal => Math.round(subtotal * 0.19);

/**
 * Calcula el total final (subtotal + IVA).
 * @param {Array} cart
 * @returns {number}
 */
const getTotal = cart => {
  const subtotal = getSubtotal(cart);
  return subtotal + getIVA(subtotal);
};

/**
 * Cuenta el total de ítems en el carrito.
 * @param {Array} cart
 * @returns {number}
 */
const getItemCount = cart =>
  cart.reduce((acc, item) => acc + item.cantidad, 0);

/**
 * Verifica si un producto está en el carrito.
 * @param {Array} cart
 * @param {number} productId
 * @returns {boolean}
 */
const isInCart = (cart, productId) =>
  cart.some(item => item.id === productId);

/**
 * Formatea un número como precio en pesos colombianos.
 * @param {number} value
 * @returns {string}
 */
const formatPrice = value =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0
  }).format(value);

/**
 * Serializa el carrito para guardarlo en LocalStorage.
 * @param {Array} cart
 * @returns {string}
 */
const serializeCart = cart => JSON.stringify(cart);

/**
 * Deserializa el carrito desde LocalStorage.
 * @param {string} raw
 * @returns {Array}
 */
const deserializeCart = raw => {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// ─── Exports (para Node / Jest) ───────────────────────────────────────────────

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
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
  };
}
