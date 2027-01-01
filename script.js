const products = [
  {
    id: "soreva-aren",
    name: "Soreva Aren Latte",
    category: ["signature", "espresso"],
    price: 28000,
    description: "Espresso, susu segar, dan manisnya gula aren.",
    tag: "FAVORIT",
    image: "images/soreva-aren-latte.png",
    symbol: "☕"
  },
  {
    id: "caramel-cloud",
    name: "Caramel Cloud",
    category: ["signature", "espresso"],
    price: 32000,
    description: "Karamel lembut dengan espresso double shot.",
    tag: "BEST SELLER",
    image: "images/caramel-cloud.png",
    symbol: "☕"
  },
  {
    id: "matcha-soreva",
    name: "Matcha Soreva",
    category: ["non-kopi"],
    price: 30000,
    description: "Matcha premium yang creamy dan menenangkan.",
    tag: "NON-KOPI",
    image: "images/matcha-soreva.png",
    symbol: "🍵"
  },
  {
    id: "choco-hazelnut",
    name: "Choco Hazelnut",
    category: ["non-kopi"],
    price: 31000,
    description: "Cokelat kaya rasa dengan sentuhan hazelnut.",
    tag: "COMFORT CUP",
    image: "images/choco-hazelnut.png",
    symbol: "☕"
  }
];

const rupiah = (amount) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(amount);

const cart = new Map();
const menuGrid = document.querySelector("#menu-grid");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSummary = document.querySelector("#cart-summary");
const cartSubtotal = document.querySelector("#cart-subtotal");
const checkoutTotal = document.querySelector("#checkout-total");
const overlay = document.querySelector("#overlay");
const cartDrawer = document.querySelector("#cart-drawer");
const checkoutDialog = document.querySelector("#checkout-dialog");
const memberDialog = document.querySelector("#member-dialog");
const toast = document.querySelector("#toast");
let toastTimeout;

function renderMenu(filter = "semua") {
  const visibleProducts = filter === "semua"
    ? products
    : products.filter((product) => product.category.includes(filter));
menuGrid.innerHTML = visibleProducts.map((product, index) => `
  <article class="menu-card" style="animation-delay: ${index * 65}ms">
    <div class="product-visual">
      <span class="product-tag">${product.tag}</span>
      <img
        class="product-photo"
        src="${product.image}"
        alt="Foto ${product.name}"
        loading="lazy"
      >
    </div>

    <div class="product-info">
      <div class="product-title-row">
        <h3 class="product-title">${product.name}</h3>
        <span class="product-price">${rupiah(product.price)}</span>
      </div>

      <p class="product-description">${product.description}</p>

      <button class="add-to-cart" type="button"
        data-add="${product.id}">
        Tambah ke pesanan <span>+</span>
      </button>
    </div>
  </article>
`).join("");

function getCartQuantity() {
  return [...cart.values()].reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
  return [...cart.values()].reduce((total, item) => total + item.product.price * item.quantity, 0);
}

function renderCart() {
  const quantity = getCartQuantity();
  const total = getCartTotal();
  cartCount.textContent = quantity;
  cartCount.setAttribute("aria-label", `${quantity} item`);
  cartEmpty.hidden = quantity > 0;
  cartSummary.hidden = quantity === 0;
  cartItems.innerHTML = [...cart.values()].map(({ product, quantity: itemQuantity }) => `
    <article class="cart-row">
      <span class="cart-thumb" aria-hidden="true">${product.symbol}</span>
      <div><h3>${product.name}</h3><p>${rupiah(product.price)} / gelas</p><div class="quantity-control">
        <button type="button" data-quantity="-1" data-id="${product.id}" aria-label="Kurangi ${product.name}">−</button>
        <span>${itemQuantity}</span>
        <button type="button" data-quantity="1" data-id="${product.id}" aria-label="Tambah ${product.name}">+</button>
      </div></div>
      <span class="cart-line-price">${rupiah(product.price * itemQuantity)}</span>
    </article>
  `).join("");
  cartSubtotal.textContent = rupiah(total);
  checkoutTotal.textContent = rupiah(total);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function openCart() {
  overlay.hidden = false;
  cartDrawer.classList.add("open");
  cartDrawer.inert = false;
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("panel-open");
  document.querySelector("#open-cart").setAttribute("aria-expanded", "true");
}

function closeCart() {
  if (cartDrawer.contains(document.activeElement)) {
    document.querySelector("#open-cart").focus();
  }
  cartDrawer.classList.remove("open");
  cartDrawer.inert = true;
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("panel-open");
  document.querySelector("#open-cart").setAttribute("aria-expanded", "false");
  if (!checkoutDialog.open && !memberDialog.open) overlay.hidden = true;
}

function openDialog(dialog) {
  closeCart();
  overlay.hidden = true;
  dialog.showModal();
}

function closeDialog(dialog) {
  dialog.close();
  if (!cartDrawer.classList.contains("open")) overlay.hidden = true;
}

menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.add);
  if (!product) return;
  const current = cart.get(product.id);
  cart.set(product.id, { product, quantity: (current?.quantity || 0) + 1 });
  renderCart();
  showToast(`${product.name} ditambahkan ke pesanan.`);
});

document.querySelector(".menu-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  document.querySelectorAll(".filter-button").forEach((filter) => {
    const active = filter === button;
    filter.classList.toggle("active", active);
    filter.setAttribute("aria-pressed", String(active));
  });
  renderMenu(button.dataset.filter);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const item = cart.get(button.dataset.id);
  if (!item) return;
  const quantity = item.quantity + Number(button.dataset.quantity);
  if (quantity <= 0) cart.delete(button.dataset.id);
  else cart.set(button.dataset.id, { ...item, quantity });
  renderCart();
});

document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelectorAll(".close-panel").forEach((button) => button.addEventListener("click", closeCart));
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  if (cart.size === 0) return;
  openDialog(checkoutDialog);
});

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => closeDialog(button.closest("dialog")));
});

[checkoutDialog, memberDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
  dialog.addEventListener("close", () => {
    if (!cartDrawer.classList.contains("open")) overlay.hidden = true;
  });
});

document.querySelector("#open-member").addEventListener("click", () => openDialog(memberDialog));
document.querySelector("#join-member").addEventListener("click", () => openDialog(memberDialog));

document.querySelector("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity() || cart.size === 0) return;
  const name = new FormData(event.currentTarget).get("name").trim();
  const payment = new FormData(event.currentTarget).get("payment");
  const orderNumber = String(Date.now()).slice(-6);
  cart.clear();
  renderCart();
  event.currentTarget.reset();
  closeDialog(checkoutDialog);
  showToast(`Pesanan #${orderNumber} atas nama ${name} berhasil dibuat. Metode: ${payment}.`);
});

document.querySelector("#member-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const formData = new FormData(event.currentTarget);
  try {
    localStorage.setItem("kopi-senja-member", JSON.stringify({
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      joinedAt: new Date().toISOString()
    }));
  } catch (error) {
    showToast("Penyimpanan browser tidak tersedia. Coba lagi dengan browser yang mendukung.");
    return;
  }
  const name = formData.get("name").trim();
  event.currentTarget.reset();
  closeDialog(memberDialog);
  showToast(`Selamat bergabung, ${name}! Kamu sekarang Soreva Member.`);
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  event.currentTarget.reset();
  showToast("Terima kasih! Kamu akan mendapat kabar baik dari Soreva Coffee.");
});

const menuToggle = document.querySelector("#menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = document.querySelector(".main-nav").classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Tutup navigasi" : "Buka navigasi");
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".main-nav").classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka navigasi");
  });
});

renderMenu();
renderCart();
