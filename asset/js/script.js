/* =====================================================
   2NAM BAKERY ADMIN - SUPABASE BACKEND
   ===================================================== */
import { supabase } from "../js/supabase-config";

const $ = (id) => document.getElementById(id);
const placeholder = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700";

let products = [];
let categories = [];
let currentImage = "";
let selectedImageBlob = null;

function rupiah(n) {
   return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
   }).format(Number(n) || 0);
}

function escapeHTML(s = "") {
   return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
   })[c]);
}

function toast(msg) {
   const el = $("toast");
   el.textContent = msg;
   el.classList.add("show");
   setTimeout(() => el.classList.remove("show"), 2300);
}

// ==========================================
// 1. MUAT DATA DARI SUPABASE
// ==========================================

async function loadData() {
   const [catRes, prodRes] = await Promise.all([
      supabase.from("categories").select("*").order("id", { ascending: true }),
      supabase.from("products").select("*").order("created_at", { ascending: false })
   ]);

   if (catRes.error) {
      toast("Gagal memuat kategori: " + catRes.error.message);
   } else {
      categories = catRes.data.map((c) => c.name);
   }

   if (prodRes.error) {
      toast("Gagal memuat produk: " + prodRes.error.message);
   } else {
      products = prodRes.data || [];
   }

   render();
}

// ==========================================
// 2. RENDER UI ADMIN
// ==========================================

function productCard(p) {
   return `
    <article class="product-card">
      <img src="${escapeHTML(p.image || placeholder)}" alt="${escapeHTML(p.name)}" onerror="this.src='${placeholder}'">
      <div class="product-info">
        <div class="product-meta">
          <h3>${escapeHTML(p.name)}</h3>
          <span class="pill">${escapeHTML(p.category)}</span>
        </div>
        <div class="product-price">${rupiah(p.price)}</div>
        <div class="product-actions">
          <button data-edit="${p.id}">Edit</button>
          <button class="delete" data-delete="${p.id}">Hapus</button>
        </div>
      </div>
    </article>
  `;
}

function updateStats() {
   $("statProducts").textContent = products.length;
   $("statCategories").textContent = categories.length;
   $("statVisible").textContent = products.length;
}

function updateCategorySelects() {
   const filter = $("filterCategory");
   const form = $("productCategory");
   const old = filter.value;

   filter.innerHTML =
      '<option value="">Semua kategori</option>' +
      categories.map((c) => `<option>${escapeHTML(c)}</option>`).join("");

   form.innerHTML = categories
      .map((c) => `<option>${escapeHTML(c)}</option>`)
      .join("");

   filter.value = categories.includes(old) ? old : "";
}

function render() {
   updateStats();
   updateCategorySelects();

   $("recentProducts").innerHTML = products.slice(0, 4).map(productCard).join("");
   $("dashboardEmpty").hidden = products.length > 0;

   const q = $("searchProduct").value.toLowerCase();
   const cat = $("filterCategory").value;
   const shown = products.filter(
      (p) => p.name.toLowerCase().includes(q) && (!cat || p.category === cat)
   );

   $("productList").innerHTML = shown.map(productCard).join("");
   $("productCount").textContent = `${shown.length} produk`;
   $("productsEmpty").hidden = shown.length > 0;

   $("categoryList").innerHTML = categories
      .map(
         (c) => `
      <article class="category-card">
        <div>
          <strong>${escapeHTML(c)}</strong>
          <small>${products.filter((p) => p.category === c).length} produk</small>
        </div>
        <button data-category-delete="${escapeHTML(c)}" title="Hapus kategori">Hapus</button>
      </article>
    `
      )
      .join("");
}

// ==========================================
// 3. DIALOG & KOMPRESI GAMBAR
// ==========================================

function openProduct(p = null) {
   $("productForm").reset();
   $("productId").value = p?.id || "";
   $("productDialogTitle").textContent = p ? "Edit Produk" : "Tambah Produk";
   $("productName").value = p?.name || "";
   $("productPrice").value = p?.price || "";
   $("productDescription").value = p?.description || "";

   currentImage = p?.image || "";
   selectedImageBlob = null;

   updateCategorySelects();
   if (p) $("productCategory").value = p.category;

   $("previewWrap").hidden = !currentImage;
   if (currentImage) $("imagePreview").src = currentImage;
   $("productDialog").showModal();
}

function closeDialog(id) {
   $(id).close();
}

function compressImageToBlob(file) {
   return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
         const img = new Image();
         img.onload = () => {
            const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(
               (blob) => (blob ? resolve(blob) : reject(new Error("Gagal kompresi"))),
               "image/jpeg",
               0.78
            );
         };
         img.onerror = reject;
         img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
   });
}

async function uploadProductImage(blob) {
   const fileName = `bakery-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
   const { error } = await supabase.storage
      .from("product-images")
      .upload(fileName, blob, { contentType: "image/jpeg" });

   if (error) throw error;

   const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

   return data.publicUrl;
}

// ==========================================
// 4. NAVIGASI & EVENT LISTENER
// ==========================================

function navigate(page) {
   document.querySelectorAll(".page").forEach((x) => x.classList.remove("active"));
   $(page + "Page").classList.add("active");
   document
      .querySelectorAll(".nav-link")
      .forEach((x) => x.classList.toggle("active", x.dataset.page === page));
   $("pageTitle").textContent = {
      dashboard: "Dashboard",
      products: "Kelola Produk",
      categories: "Kategori"
   }[page];
   $("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav-link").forEach((b) =>
   b.addEventListener("click", () => navigate(b.dataset.page))
);
$("mobileMenu").addEventListener("click", () => $("sidebar").classList.toggle("open"));
$("addProduct").addEventListener("click", () => openProduct());
$("quickAdd").addEventListener("click", () => openProduct());
$("addCategory").addEventListener("click", () => $("categoryDialog").showModal());
document.querySelectorAll("[data-close]").forEach((b) =>
   b.addEventListener("click", () => closeDialog(b.dataset.close))
);
$("searchProduct").addEventListener("input", render);
$("filterCategory").addEventListener("change", render);

document.addEventListener("click", async (e) => {
   // Edit Produk
   const edit = e.target.closest("[data-edit]");
   if (edit) {
      const p = products.find((x) => String(x.id) === String(edit.dataset.edit));
      if (p) openProduct(p);
   }

   // Hapus Produk
   const del = e.target.closest("[data-delete]");
   if (del && confirm("Hapus produk ini?")) {
      const { error } = await supabase
         .from("products")
         .delete()
         .eq("id", del.dataset.delete);

      if (error) {
         toast("Gagal menghapus produk: " + error.message);
         return;
      }
      toast("Produk berhasil dihapus");
      await loadData();
   }

   // Hapus Kategori
   const catDel = e.target.closest("[data-category-delete]");
   if (catDel) {
      const c = catDel.dataset.categoryDelete;
      if (products.some((p) => p.category === c)) {
         toast("Kategori masih digunakan produk");
         return;
      }
      if (confirm(`Hapus kategori ${c}?`)) {
         const { error } = await supabase
            .from("categories")
            .delete()
            .eq("name", c);

         if (error) {
            toast("Gagal menghapus kategori: " + error.message);
            return;
         }
         toast("Kategori dihapus");
         await loadData();
      }
   }
});

// Pratinjau Foto
$("productImage").addEventListener("change", async (e) => {
   const f = e.target.files[0];
   if (!f) return;
   if (!f.type.startsWith("image/")) {
      toast("Pilih file gambar");
      return;
   }
   if (f.size > 5 * 1024 * 1024) {
      toast("Ukuran gambar maksimal 5 MB");
      e.target.value = "";
      return;
   }
   try {
      selectedImageBlob = await compressImageToBlob(f);
      $("imagePreview").src = URL.createObjectURL(selectedImageBlob);
      $("previewWrap").hidden = false;
   } catch {
      toast("Gagal membaca gambar");
   }
});

$("removeImage").addEventListener("click", () => {
   currentImage = "";
   selectedImageBlob = null;
   $("productImage").value = "";
   $("previewWrap").hidden = true;
});

// Simpan Produk (Tambah / Edit)
$("productForm").addEventListener("submit", async (e) => {
   e.preventDefault();
   const submitBtn = e.target.querySelector('button[type="submit"]');
   const id = $("productId").value;

   const payload = {
      name: $("productName").value.trim(),
      price: Number($("productPrice").value),
      category: $("productCategory").value,
      description: $("productDescription").value.trim(),
      image: currentImage || placeholder
   };

   if (!payload.name || !payload.category) {
      toast("Lengkapi data produk");
      return;
   }

   submitBtn.disabled = true;
   submitBtn.textContent = "Menyimpan...";

   try {
      if (selectedImageBlob) {
         payload.image = await uploadProductImage(selectedImageBlob);
      }

      const { error } = id
         ? await supabase.from("products").update(payload).eq("id", id)
         : await supabase.from("products").insert([payload]);

      if (error) throw error;

      $("productDialog").close();
      toast(id ? "Produk diperbarui" : "Produk berhasil ditambahkan");
      await loadData();
   } catch (err) {
      toast("Gagal menyimpan: " + err.message);
   } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Simpan Produk";
   }
});

// Simpan Kategori Baru
$("categoryForm").addEventListener("submit", async (e) => {
   e.preventDefault();
   const name = $("categoryName").value.trim();
   if (!name) return;

   if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      toast("Kategori sudah ada");
      return;
   }

   const { error } = await supabase.from("categories").insert([{ name }]);
   if (error) {
      toast("Gagal menambah kategori: " + error.message);
      return;
   }

   $("categoryDialog").close();
   $("categoryForm").reset();
   toast("Kategori berhasil ditambahkan");
   await loadData();
});

// Jalankan aplikasi
loadData();