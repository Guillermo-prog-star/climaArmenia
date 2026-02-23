# 🌿 Integrity Family — Tienda de Bienestar Familiar

> Proyecto SENA · Análisis y Desarrollo de Sistemas de Información (ADSO) · 2025  
> Instructor: Germán Alberto Angarita Henao

Simulación de un carrito de compras para la plataforma **Integrity Family**, desarrollada con HTML, CSS y JavaScript puro, aplicando **programación funcional** y pruebas unitarias con cobertura de código.

---

## 📸 Funcionalidades Implementadas

- ✅ Catálogo de 8 productos en cards con emoji, categoría y descripción
- ✅ Agregar productos al carrito (botón con estado visual)
- ✅ Si se agrega el mismo producto → incrementa cantidad
- ✅ Aumentar / disminuir cantidad desde el carrito (+/-)
- ✅ Eliminar producto del carrito
- ✅ Vaciar carrito completo
- ✅ Subtotal, IVA (19%) y Total en tiempo real
- ✅ Persistencia con **LocalStorage** (se restaura al recargar)
- ✅ Interfaz responsive (desktop y móvil)
- ✅ Drawer deslizante del carrito
- ✅ Filtro de productos por categoría
- ✅ Badge con contador de ítems
- ✅ Programación funcional (funciones puras, `map`, `filter`, `reduce`)

---

## 🚀 Cómo ejecutar el proyecto

### Opción 1 — VS Code Live Server (recomendado)
1. Abre la carpeta en VS Code.
2. Instala la extensión **Live Server** (si no la tienes).
3. Haz clic derecho sobre `index.html` → **"Open with Live Server"**.

### Opción 2 — Abrir directamente en el navegador
```bash
# Simplemente abre el archivo index.html en cualquier navegador
# (doble clic sobre el archivo o arrastrar al navegador)
```

### Opción 3 — Servidor HTTP local con Node
```bash
npx serve .
# Luego abre http://localhost:3000
```

---

## 🧪 Cómo correr las pruebas

### Requisitos previos
- **Node.js** ≥ 18
- **npm** ≥ 9

### Instalar dependencias
```bash
npm install
```

### Ejecutar todas las pruebas
```bash
npm test
```

### Ejecutar con modo watch (desarrollo)
```bash
npm run test:watch
```

### Generar reporte de cobertura
```bash
npm run coverage
```

El reporte HTML se genera en `coverage/lcov-report/index.html`. Ábrelo en el navegador para ver la cobertura detallada línea por línea.

---

## 📁 Estructura del proyecto

```
integrity-family-shop/
├── index.html              # Estructura HTML principal
├── css/
│   └── styles.css          # Estilos — tema "Warm Organic"
├── js/
│   ├── cart-logic.js       # Lógica pura del carrito (funciones puras)
│   ├── app.js              # Manipulación del DOM e interacción
│   └── tests/
│       ├── cart-logic.test.js  # Pruebas unitarias de la lógica
│       └── dom.test.js         # Pruebas con jsdom
├── coverage/               # Reporte de cobertura (generado)
├── package.json
└── README.md
```

---

## 🧩 Separación de responsabilidades

| Archivo | Responsabilidad |
|---|---|
| `cart-logic.js` | Lógica pura: funciones sin efectos secundarios, sin DOM, exportable |
| `app.js` | Capa de UI: manipulación del DOM, eventos, localStorage |
| `styles.css` | Presentación visual |
| `tests/` | Pruebas automatizadas |

---

## 🧠 jsdom — ¿Qué es y para qué sirve?

**jsdom** es una implementación en JavaScript puro del estándar **DOM/HTML del W3C**. Su propósito es simular el entorno de un navegador web dentro de **Node.js**, donde el objeto `document`, `window`, `localStorage`, etc. no existen de manera nativa.

### ¿Por qué se necesita?

Cuando escribimos código JavaScript para el navegador (manipulación del DOM, eventos, localStorage) y queremos probarlo con Jest, el problema es que **Node.js no tiene DOM**. jsdom resuelve esto creando un entorno DOM virtual.

### Casos de uso en este proyecto

```js
const { JSDOM } = require("jsdom");

const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", {
  url: "http://localhost"  // necesario para localStorage
});

const { document, localStorage } = dom.window;

// Ahora podemos usar document.createElement, querySelector,
// localStorage.setItem, etc. igual que en el navegador
```

### Lo que jsdom permite probar:
- Renderizado de HTML dinámico
- Actualización del DOM (agregar/quitar elementos)
- Lectura y escritura de `localStorage`
- Eventos del DOM (click, input, etc.)
- Cualquier operación que dependa del entorno del navegador

---

## 📊 Cobertura objetivo

| Métrica | Umbral mínimo | Objetivo ideal |
|---|---|---|
| Functions | 90% | 100% |
| Lines | 90% | 95%+ |
| Statements | 90% | 95%+ |
| Branches | 80% | 90%+ |

---

## 🔬 ¿Qué significa cada tipo de cobertura?

### Functions
Porcentaje de **funciones definidas** que fueron llamadas al menos una vez durante los tests. Si `addToCart` nunca se llama en las pruebas, no está cubierta.

### Lines
Porcentaje de **líneas de código ejecutadas**. Una línea sin ejecutar puede indicar un camino de código no probado (ej: un `else` que nunca se alcanza).

### Statements
Similar a Lines pero a nivel de **sentencias individuales**. En una sola línea puede haber múltiples sentencias; esta métrica las cuenta por separado.

### Branches
Porcentaje de **ramas de decisión** cubiertas. Por cada `if/else`, operador ternario o `&&`, se generan dos ramas. Esta métrica verifica que se probaron tanto el camino verdadero como el falso.

---

## 💭 Reflexión — Partes más difíciles de cubrir

1. **Branches en `deserializeCart`**: El bloque `catch` solo se activa con JSON inválido; hubo que crear casos de prueba específicos para cadenas malformadas y valores `null`.

2. **Validaciones de `addToCart` con `null/undefined`**: Requirió pensar en casos extremos que no son evidentes durante el desarrollo normal.

3. **Lógica del DOM en `app.js`**: Las funciones que mezclan lógica con manipulación de DOM son más difíciles de probar porque necesitan jsdom. La separación en `cart-logic.js` fue clave para alcanzar alta cobertura en la lógica pura.

4. **Pruebas de integración de flujos completos**: Asegurar que la secuencia agregar → modificar → calcular produce resultados consistentes requirió diseñar los datos de prueba con cuidado.

---

## 🛠️ Herramientas utilizadas

| Herramienta | Uso |
|---|---|
| **Jest** | Framework de pruebas unitarias |
| **jsdom** | Simulación del DOM en Node.js |
| **V8 Coverage** | Motor de cobertura integrado en Jest |
| **lcov** | Formato de reporte de cobertura |
| **HTML Reporter** | Reporte visual en el navegador |

---

*Integrity Family · SENA ADSO 2025*
