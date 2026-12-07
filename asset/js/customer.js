/* =====================================================
   2NAM BAKERY - WEBSITE PELANGGAN (SUPABASE)
   ===================================================== */
import { supabase } from "../js/supabase-config";

// ==========================================
// 1. KONFIGURASI
// ==========================================

const CART_KEY = "2nam_demo_cart_v1";
const WHATSAPP_NUMBER = "6281361413447";
const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700";

// ==========================================
// 2. STATE UTAMA
// ==========================================

let products = [];
let categories = [];
let cart = [];
let activeCategory = "Semua";

try {
  cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
} catch {
  cart = [];
}

// ==========================================
// 3. HELPER FORMAT & KEAMANAN
// ==========================================

const money = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount || 0);
};

function formatWhatsAppRupiah(amount) {
  return "Rp " + Number(amount || 0).toLocaleString("id-ID");
}

const safe = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
};

function notify(message) {
  const toast = document.getElementById("shopToast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

// ==========================================
// 4. AMBIL DATA DARI SUPABASE
// ==========================================

async function loadCatalogData() {
  const [catRes, prodRes] = await Promise.all([
    supabase.from("categories").select("name").order("id", { ascending: true }),
    supabase.from("products").select("*").order("created_at", { ascending: false })
  ]);

  if (catRes.error) {
    console.error("Gagal memuat kategori:", catRes.error.message);
  } else {
    categories = catRes.data.map((item) => item.name);
  }

  if (prodRes.error) {
    console.error("Gagal memuat produk:", prodRes.error.message);
    notify("Gagal memuat katalog dari server");
  } else {
    products = prodRes.data || [];
  }

  render();
}

// ==========================================
// 5. RENDER KATALOG & KERANJANG
// ==========================================

function render() {
  const searchInput = document.getElementById("customerSearch");
  const searchValue = searchInput.value.toLowerCase();

  const categoryList = ["Semua", ...categories].filter(
    (value, index, array) => array.indexOf(value) === index
  );

  if (!categoryList.includes(activeCategory)) {
    activeCategory = "Semua";
  }

  document.getElementById("categoryTabs").innerHTML = categoryList
    .map(
      (category) => `
      <button
        class="${activeCategory === category ? "active" : ""}"
        data-cat="${safe(category)}"
      >
        ${safe(category)}
      </button>
    `
    )
    .join("");

  const filteredProducts = products.filter((product) => {
    return (
      (activeCategory === "Semua" || product.category === activeCategory) &&
      product.name.toLowerCase().includes(searchValue)
    );
  });

  document.getElementById("shopProducts").innerHTML = filteredProducts
    .map(
      (product) => `
      <article class="shop-card">
        <img
          src="${safe(product.image || PLACEHOLDER_IMAGE)}"
          alt="${safe(product.name)}"
          onerror="this.src='${PLACEHOLDER_IMAGE}'"
        >
        <div class="shop-card-info">
          <h3>${safe(product.name)}</h3>
          <p>${safe(product.description || "Produk pilihan 2Nam Bakery.")}</p>
          <div class="shop-price">${money(product.price)}</div>
          <button class="add-cart" data-add="${safe(product.id)}">
            ＋ Tambah ke Keranjang
          </button>
        </div>
      </article>
    `
    )
    .join("");

  document.getElementById("shopEmpty").hidden = filteredProducts.length > 0;
  renderCartCount();
}

function renderCartCount() {
  const totalItems = cart.reduce((total, item) => total + Number(item.qty), 0);
  document.getElementById("cartCount").textContent = totalItems;
}

function renderCart() {
  // Bersihkan item keranjang jika produk sudah dihapus oleh admin
  cart = cart.filter((item) =>
    products.some((product) => String(product.id) === String(item.id))
  );

  const cartElement = document.getElementById("cartItems");

  if (cart.length > 0) {
    cartElement.innerHTML = cart
      .map((item) => {
        const product = products.find(
          (p) => String(p.id) === String(item.id)
        );
        return `
        <div class="cart-row">
          <div>
            <b>${safe(product.name)}</b>
            <small>${money(product.price)} × ${item.qty}</small>
          </div>
          <div class="qty-controls">
            <button data-minus="${safe(item.id)}">−</button>
            <b>${item.qty}</b>
            <button data-plus="${safe(item.id)}">+</button>
          </div>
        </div>
      `;
      })
      .join("");
  } else {
    cartElement.innerHTML = `
      <p style="color:#8e8177;font-size:12px">
        Keranjang masih kosong.
      </p>
    `;
  }

  const total = cart.reduce((sum, item) => {
    const product = products.find((p) => String(p.id) === String(item.id));
    return sum + (product ? Number(product.price) * Number(item.qty) : 0);
  }, 0);

  document.getElementById("cartTotal").textContent = money(total);
  renderCartCount();
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ==========================================
// 6. EVENT LISTENER INTERAKSI
// ==========================================

document.addEventListener("click", (event) => {
  const categoryButton = event.target.closest("[data-cat]");
  if (categoryButton) {
    activeCategory = categoryButton.dataset.cat;
    render();
  }

  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const productId = String(addButton.dataset.add);
    const existingItem = cart.find((item) => String(item.id) === productId);

    if (existingItem) {
      existingItem.qty++;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCartCount();
    notify("Produk ditambahkan ke keranjang");
  }

  const plusButton = event.target.closest("[data-plus]");
  if (plusButton) {
    const item = cart.find(
      (i) => String(i.id) === String(plusButton.dataset.plus)
    );
    if (item) {
      item.qty++;
      renderCart();
    }
  }

  const minusButton = event.target.closest("[data-minus]");
  if (minusButton) {
    const item = cart.find(
      (i) => String(i.id) === String(minusButton.dataset.minus)
    );
    if (item) {
      item.qty--;
      if (item.qty <= 0) {
        cart = cart.filter((value) => value !== item);
      }
      renderCart();
    }
  }
});

document.getElementById("customerSearch").addEventListener("input", render);

document.getElementById("openCart").addEventListener("click", () => {
  renderCart();
  document.getElementById("cartDialog").showModal();
});

document.getElementById("closeCart").addEventListener("click", () => {
  document.getElementById("cartDialog").close();
});

// ==========================================
// 7. PEMESANAN WHATSAPP
// ==========================================

document.getElementById("sendWhatsApp").addEventListener("click", () => {
  if (!cart.length) {
    notify("Keranjang masih kosong");
    return;
  }

  const orderLines = cart
    .map((item) => {
      const product = products.find((p) => String(p.id) === String(item.id));
      if (!product) return null;
      const subtotal = Number(product.price) * Number(item.qty);
      return `- ${product.name} x${item.qty} — ${formatWhatsAppRupiah(subtotal)}`;
    })
    .filter(Boolean);

  const total = cart.reduce((sum, item) => {
    const product = products.find((p) => String(p.id) === String(item.id));
    return sum + (product ? Number(product.price) * Number(item.qty) : 0);
  }, 0);

  const message = [
    "Halo 2Nam Bakery! Saya ingin memesan:",
    "",
    ...orderLines,
    "",
    `Total: ${formatWhatsAppRupiah(total)}`,
    "",
    "Mohon konfirmasi pesanan saya. Terima kasih!"
  ].join("\n");

  const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappURL, "_blank");
});

// ==========================================
// 8. SINKRONISASI REALTIME SUPABASE
// ==========================================

supabase
  .channel("public-catalog-changes")
  .on("postgres_changes", { event: "*", schema: "public", table: "products" }, loadCatalogData)
  .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, loadCatalogData)
  .subscribe();

// Jalankan aplikasi
loadCatalogData();