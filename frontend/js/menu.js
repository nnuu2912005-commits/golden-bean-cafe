/**
 * Menu page — fetches products live from GET /api/menu and renders them,
 * with category filtering via the ?category= query parameter.
 */
import { getMenu } from "./api.js";

const gridEl = document.getElementById("menu-grid");
const chipsEl = document.getElementById("category-chips");
const statusEl = document.getElementById("menu-status");

let activeCategory = null; // slug (falsy = all)

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[ch],
  );

const formatPrice = (value) => `$${Number(value).toFixed(2)}`;

function showStatus(message) {
  statusEl.textContent = message;
  statusEl.hidden = false;
}

function hideStatus() {
  statusEl.hidden = true;
}

function renderProducts(products) {
  if (products.length === 0) {
    showStatus("Nothing to show here yet — check back soon!");
    gridEl.innerHTML = "";
    return;
  }

  gridEl.innerHTML = products
    .map(
      (product) => `
      <article class="menu-card">
        <div class="menu-card-thumb ${product.isAvailable ? "" : "out"}">
          ${
            product.imageUrl
              ? `<img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" loading="lazy" />`
              : '<span class="menu-emoji" aria-hidden="true">☕</span>'
          }
          ${product.isAvailable ? "" : '<span class="badge">Unavailable</span>'}
        </div>
        <div class="menu-card-body">
          <div class="menu-card-head">
            <h3>${escapeHtml(product.name)}</h3>
            <span class="menu-price">${formatPrice(product.price)}</span>
          </div>
          ${product.category ? `<span class="menu-cat">${escapeHtml(product.category.name)}</span>` : ""}
          <p>${escapeHtml(product.description)}</p>
        </div>
      </article>`,
    )
    .join("");
}

function renderChips(categories) {
  const allChip = `<button class="chip ${activeCategory ? "" : "active"}" data-category="" role="tab" aria-selected="${activeCategory ? "false" : "true"}">All</button>`;
  const categoryChips = categories
    .map(
      (category) => `
      <button class="chip ${activeCategory === category.slug ? "active" : ""}" data-category="${escapeHtml(category.slug)}" role="tab" aria-selected="${activeCategory === category.slug ? "true" : "false"}">
        ${escapeHtml(category.name)}
      </button>`,
    )
    .join("");

  chipsEl.innerHTML = allChip + categoryChips;

  chipsEl.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCategory = chip.dataset.category;
      loadMenu();
    });
  });
}

async function loadMenu() {
  showStatus("Loading menu…");
  try {
    const { data } = await getMenu({ category: activeCategory || undefined });
    const categories = [
      ...new Map(
        data.map((p) => [p.category.slug, p.category]).filter(([, c]) => c),
      ).values(),
    ];
    renderChips(categories);
    renderProducts(data);
    hideStatus();
  } catch (error) {
    showStatus(`Couldn't load the menu: ${error.message}`);
    gridEl.innerHTML = "";
  }
}

loadMenu();
