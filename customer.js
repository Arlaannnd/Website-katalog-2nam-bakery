
/* =====================================================
   2NAM BAKERY - WEBSITE PELANGGAN
   Fitur:
   1. Membaca produk dari localStorage admin.
   2. Menampilkan katalog dan kategori.
   3. Pencarian produk.
   4. Keranjang belanja.
   5. Pemesanan melalui WhatsApp.
   ===================================================== */

// ==========================================
// 1. KONFIGURASI
// ==========================================

const PRODUCT_KEY = "2nam_demo_products_v1";
const CATEGORY_KEY = "2nam_demo_categories_v1";
const CART_KEY = "2nam_demo_cart_v1";

// Nomor WhatsApp toko, gunakan format 62 tanpa tanda +
const WHATSAPP_NUMBER = "6281361413447";

// ==========================================
// 2. DATA PRODUK CADANGAN
// ==========================================

const fallbackProducts = [
  {
    id: "p1",
    name: "Roti Cokelat",
    price: 10000,
    category: "Roti",
    description: "Roti lembut dengan isian cokelat.",
    image: "https://images.unsplash.com/photo-1608198093002-ad4e005484df?w=700"
  },
  {
    id: "p2",
    name: "Croissant Butter",
    price: 15000,
    category: "Pastry",
    description: "Pastry renyah dengan aroma butter.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700"
  },
  {
    id: "p3",
    name: "Strawberry Cake",
    price: 25000,
    category: "Kue",
    description: "Cake lembut dengan krim stroberi.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700"
  }
];

// ==========================================
// 3. FUNGSI PENYIMPANAN DATA
// ==========================================

const get = (key, defaultValue) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || defaultValue;
  } catch (error) {
    return defaultValue;
  }
};

// ==========================================
// 4. VARIABEL UTAMA
// ==========================================

let products = get(PRODUCT_KEY, fallbackProducts);

let categories = get(
  CATEGORY_KEY,
  ["Semua", "Roti", "Pastry", "Kue", "Donat"]
);

let cart = get(CART_KEY, []);

let activeCategory = "Semua";

// ==========================================
// 5. FORMAT HARGA
// ==========================================

// Format harga untuk tampilan website.
const money = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount || 0);
};

// Format khusus WhatsApp.
// Contoh hasil: Rp 15.000
function formatWhatsAppRupiah(amount) {
  return "Rp " + Number(amount || 0).toLocaleString("id-ID");
}

// ==========================================
// 6. MENGAMANKAN TEKS HTML
// ==========================================

const safe = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
};

// ==========================================
// 7. NOTIFIKASI
// ==========================================

function notify(message) {
  const toast = document.getElementById("shopToast");

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

// ==========================================
// 8. MENAMPILKAN KATALOG PRODUK
// ==========================================

function render() {
  products = get(PRODUCT_KEY, fallbackProducts);

  categories = get(
    CATEGORY_KEY,
    ["Semua", "Roti", "Pastry", "Kue", "Donat"]
  );

  const searchInput = document.getElementById("customerSearch");

  const searchValue = searchInput.value.toLowerCase();

  // Menampilkan tombol kategori.
  const categoryList = ["Semua", ...categories].filter(
    (value, index, array) => array.indexOf(value) === index
  );

  document.getElementById("categoryTabs").innerHTML =
    categoryList.map(category => `
      <button
        class="${activeCategory === category ? "active" : ""}"
        data-cat="${safe(category)}"
      >
        ${safe(category)}
      </button>
    `).join("");

  // Filter produk berdasarkan kategori dan pencarian.
  const filteredProducts = products.filter(product => {
    return (
      (activeCategory === "Semua" ||
        product.category === activeCategory) &&
      product.name.toLowerCase().includes(searchValue)
    );
  });

  // Menampilkan kartu produk.
  document.getElementById("shopProducts").innerHTML =
    filteredProducts.map(product => `
      <article class="shop-card">

        <img
          src="${safe(product.image)}"
          alt="${safe(product.name)}"
          onerror="this.style.visibility='hidden'"
        >

        <div class="shop-card-info">

          <h3>${safe(product.name)}</h3>

          <p>
            ${safe(product.description || "Produk pilihan 2Nam Bakery.")}
          </p>

          <div class="shop-price">
            ${money(product.price)}
          </div>

          <button
            class="add-cart"
            data-add="${safe(product.id)}"
          >
            ＋ Tambah ke Keranjang
          </button>

        </div>
      </article>
    `).join("");

  document.getElementById("shopEmpty").hidden =
    filteredProducts.length > 0;

  renderCartCount();
}

// ==========================================
// 9. JUMLAH PRODUK DI KERANJANG
// ==========================================

function renderCartCount() {
  const totalItems = cart.reduce((total, item) => {
    return total + Number(item.qty);
  }, 0);

  document.getElementById("cartCount").textContent = totalItems;
}

// ==========================================
// 10. MENAMPILKAN ISI KERANJANG
// ==========================================

function renderCart() {

  // Menghapus produk yang sudah tidak tersedia.
  cart = cart.filter(item => {
    return products.some(product => product.id === item.id);
  });

  const cartElement = document.getElementById("cartItems");

  if (cart.length > 0) {

    cartElement.innerHTML = cart.map(item => {

      const product = products.find(
        product => product.id === item.id
      );

      return `
        <div class="cart-row">

          <div>
            <b>${safe(product.name)}</b>

            <small>
              ${money(product.price)} × ${item.qty}
            </small>
          </div>

          <div class="qty-controls">

            <button data-minus="${safe(item.id)}">
              −
            </button>

            <b>${item.qty}</b>

            <button data-plus="${safe(item.id)}">
              +
            </button>

          </div>

        </div>
      `;

    }).join("");

  } else {

    cartElement.innerHTML = `
      <p style="color:#8e8177;font-size:12px">
        Keranjang masih kosong.
      </p>
    `;

  }

  // Menghitung total belanja.
  const total = cart.reduce((sum, item) => {

    const product = products.find(
      product => product.id === item.id
    );

    return sum + product.price * item.qty;

  }, 0);

  document.getElementById("cartTotal").textContent = money(total);

  renderCartCount();

  // Menyimpan keranjang ke localStorage.
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ==========================================
// 11. MENAMBAHKAN DAN MENGUBAH PRODUK
// ==========================================

document.addEventListener("click", event => {

  // Memilih kategori.
  const categoryButton = event.target.closest("[data-cat]");

  if (categoryButton) {
    activeCategory = categoryButton.dataset.cat;
    render();
  }

  // Menambahkan produk ke keranjang.
  const addButton = event.target.closest("[data-add]");

  if (addButton) {

    const productId = addButton.dataset.add;

    const existingItem = cart.find(
      item => item.id === productId
    );

    if (existingItem) {
      existingItem.qty++;
    } else {
      cart.push({
        id: productId,
        qty: 1
      });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    renderCartCount();

    notify("Produk ditambahkan ke keranjang");
  }

  // Menambah jumlah produk.
  const plusButton = event.target.closest("[data-plus]");

  if (plusButton) {

    const item = cart.find(
      item => item.id === plusButton.dataset.plus
    );

    if (item) {
      item.qty++;
      renderCart();
    }
  }

  // Mengurangi jumlah produk.
  const minusButton = event.target.closest("[data-minus]");

  if (minusButton) {

    const item = cart.find(
      item => item.id === minusButton.dataset.minus
    );

    if (item) {

      item.qty--;

      if (item.qty <= 0) {
        cart = cart.filter(value => value !== item);
      }

      renderCart();
    }
  }

});

// ==========================================
// 12. PENCARIAN PRODUK
// ==========================================

document
  .getElementById("customerSearch")
  .addEventListener("input", render);

// ==========================================
// 13. MEMBUKA KERANJANG
// ==========================================

document
  .getElementById("openCart")
  .addEventListener("click", () => {

    renderCart();

    document.getElementById("cartDialog").showModal();

  });

// ==========================================
// 14. MENUTUP KERANJANG
// ==========================================

document
  .getElementById("closeCart")
  .addEventListener("click", () => {

    document.getElementById("cartDialog").close();

  });

// ==========================================
// 15. PEMESANAN MELALUI WHATSAPP
// ==========================================

document
  .getElementById("sendWhatsApp")
  .addEventListener("click", () => {

    // Pastikan keranjang tidak kosong.
    if (!cart.length) {
      notify("Keranjang masih kosong");
      return;
    }

    // Mengambil data produk terbaru.
    products = get(PRODUCT_KEY, fallbackProducts);

    // Membuat daftar pesanan.
    const orderLines = cart.map(item => {

      const product = products.find(
        product => product.id === item.id
      );

      if (!product) return null;

      const subtotal = Number(product.price) * Number(item.qty);

      return `- ${product.name} x${item.qty} — ${formatWhatsAppRupiah(subtotal)}`;

    }).filter(Boolean);

    // Menghitung total seluruh pesanan.
    const total = cart.reduce((sum, item) => {

      const product = products.find(
        product => product.id === item.id
      );

      return sum + (
        product
          ? Number(product.price) * Number(item.qty)
          : 0
      );

    }, 0);

    // Menyusun pesan WhatsApp.
    // Setiap string kosong menghasilkan satu baris kosong.
    const message = [
      "Halo 2Nam Bakery! Saya ingin memesan:",
      "",
      ...orderLines,
      "",
      `Total: ${formatWhatsAppRupiah(total)}`,
      "",
      "Mohon konfirmasi pesanan saya. Terima kasih!"
    ].join("\n");

    // Mengubah pesan menjadi format URL.
    const encodedMessage = encodeURIComponent(message);

    // Membuat tautan WhatsApp.
    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    // Membuka WhatsApp di tab baru.
    window.open(whatsappURL, "_blank");

  });

// ==========================================
// 16. SINKRONISASI DATA ADMIN DAN PELANGGAN
// ==========================================

// Jika admin mengubah produk di browser lain,
// halaman pelanggan akan memperbarui katalog.
window.addEventListener("storage", event => {

  if (
    event.key === PRODUCT_KEY ||
    event.key === CATEGORY_KEY
  ) {
    render();
  }

});

// ==========================================
// 17. MENJALANKAN WEBSITE
// ==========================================

render();
