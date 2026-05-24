document.addEventListener("DOMContentLoaded", () => {
  // 1. Standart bazaviy mahsulotlar
  const defaultProducts = [
    {
      id: 1,
      name: "iPhone 15 Pro",
      price: 13500000,
      cat: "texnikalar",
      img: "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?q=80&w=500",
      desc: "Apple kompaniyasining eng so'nggi flagman qurilmalaridan biri. Mustahkam titan korpus, o'ta tezkor A17 Pro protsessori va 48 megapikselli professional kamera tizimi mavjud.",
      images: [
        "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?q=80&w=500",
        "https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=500",
      ],
    },
    {
      id: 2,
      name: "Nike Sport Krossovka",
      price: 1200000,
      cat: "kiyimlar",
      img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=500",
      desc: "Yugurish, fitnes va kundalik faol hayot tarzi uchun maxsus ishlab chiqilgan. Oyoqni charchatmaydigan yumshoq taglik hamda havo o'tkazuvchan ustki matoga ega.",
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=500",
      ],
    },
  ];

  // Global o'zgaruvchilar va xotira boshqaruvi
  let allProducts =
    JSON.parse(localStorage.getItem("mira_products")) || defaultProducts;
  if (!localStorage.getItem("mira_products")) {
    localStorage.setItem("mira_products", JSON.stringify(allProducts));
  }

  // Savat obyekti: { mahsulot_id: soni } formatida xotirada saqlanadi
  let cart = JSON.parse(localStorage.getItem("mira_cart")) || {};

  const container = document.getElementById("product-container");
  const searchInput = document.getElementById("search-input");
  const cartCountLabel = document.getElementById("cart-count");
  const filterBtns = document.querySelectorAll(".filter-btn");

  // Admin rejimini aniqlash (?mode=admin)
  const urlParams = new URLSearchParams(window.location.search);
  const isAdmin = urlParams.get("mode") === "admin";

  if (isAdmin) {
    document
      .querySelectorAll(".admin-only")
      .forEach((el) => (el.style.display = "block"));
  }

  function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  // 2. Mahsulotlarni ekranga chiqarish
  function displayProducts(products) {
    container.innerHTML = "";
    if (products.length === 0) {
      container.innerHTML = `<div class="col-12 text-center py-5"><h3 class="text-muted">Mahsulot topilmadi 😕</h3></div>`;
      return;
    }

    products.forEach((item) => {
      const deleteBtnHTML = isAdmin
        ? `<button class="btn-delete-prod" onclick="window.deleteProduct(${item.id}, event)"><i class="fa-solid fa-trash"></i></button>`
        : "";

      const productHTML = `
        <div class="col-6 col-md-4 col-lg-3">
          <div class="product-card text-center">
            ${deleteBtnHTML}
            <div class="card-img-container" style="height: 220px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #fff; margin-bottom: 20px; cursor: pointer;" onclick="window.openProductModal(${item.id})">
              <img src="${item.img}" class="img-fluid" style="max-height: 100%; object-fit: contain;" alt="${item.name}">
            </div>
            <div class="p-name" style="cursor: pointer;" onclick="window.openProductModal(${item.id})">${item.name}</div>
            <div class="p-price">${formatPrice(item.price)} so'm</div>
            <button class="btn-savat add-to-cart-btn" data-id="${item.id}">
              <i class="fa-solid fa-plus me-1"></i> Savatga
            </button>
          </div>
        </div>`;
      container.insertAdjacentHTML("beforeend", productHTML);
    });

    attachCartEvents();
  }

  // 3. Savat logikasi va hisob-kitoblari
  function updateCartUI() {
    const cartContent = document.getElementById("cart-content");
    const totalPriceLabel = document.getElementById("total-price");

    cartContent.innerHTML = "";
    let totalItemsCount = 0;
    let totalPriceSum = 0;

    Object.keys(cart).forEach((id) => {
      const product = allProducts.find((p) => p.id == id);
      if (product) {
        const qty = cart[id];
        totalItemsCount += qty;
        totalPriceSum += product.price * qty;

        const itemHTML = `
          <div class="cart-item">
            <img src="${product.img}" class="cart-item-img" alt="">
            <div class="cart-item-info">
              <div class="cart-item-name">${product.name}</div>
              <div class="cart-item-price">${formatPrice(product.price)} so'm</div>
            </div>
            <div class="cart-qty-control">
              <button class="cart-qty-btn" onclick="window.changeQty(${product.id}, -1)">-</button>
              <span class="cart-qty-num">${qty}</span>
              <button class="cart-qty-btn" onclick="window.changeQty(${product.id}, 1)">+</button>
            </div>
            <i class="fa-regular fa-trash-can cart-remove-icon" onclick="window.removeFromCart(${product.id})"></i>
          </div>
        `;
        cartContent.insertAdjacentHTML("beforeend", itemHTML);
      }
    });

    if (totalItemsCount === 0) {
      cartContent.innerHTML = `<p class="text-center text-muted mt-5">Savat bo'sh</p>`;
    }

    cartCountLabel.innerText = totalItemsCount;
    totalPriceLabel.innerText = `Jami: ${formatPrice(totalPriceSum)} so'm`;
    localStorage.setItem("mira_cart", JSON.stringify(cart));
  }

  window.changeQty = function (id, delta) {
    if (cart[id]) {
      cart[id] += delta;
      if (cart[id] <= 0) delete cart[id];
      updateCartUI();
    }
  };

  window.removeFromCart = function (id) {
    if (cart[id]) {
      delete cart[id];
      updateCartUI();
    }
  };

  function attachCartEvents() {
    document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        cart[id] = (cart[id] || 0) + 1;
        updateCartUI();

        const originalHTML = btn.innerHTML;
        btn.innerHTML = "<i class='fa-solid fa-check'></i> Qo'shildi";
        btn.style.background = "#2ed573";
        btn.disabled = true;

        setTimeout(() => {
          btn.innerHTML = originalHTML;
          btn.style.background = "#212529";
          btn.disabled = false;
        }, 800);
      });
    });
  }

  // 4. Mahsulot tafsilotlari modali
  window.openProductModal = function (id) {
    const item = allProducts.find((p) => p.id === id);
    if (!item) return;

    document.getElementById("modal-p-name").innerText = item.name;
    document.getElementById("modal-p-price").innerText =
      formatPrice(item.price) + " so'm";
    document.getElementById("modal-p-desc").innerText = item.desc;

    const mainImg = document.getElementById("modal-main-img");
    mainImg.src = item.img;

    const thumbsContainer = document.getElementById("modal-thumbs-container");
    thumbsContainer.innerHTML = "";

    if (item.images && item.images.length > 0) {
      item.images.forEach((imgUrl, idx) => {
        const thumb = document.createElement("img");
        thumb.src = imgUrl;
        thumb.classList.add("modal-thumb");
        if (idx === 0) thumb.classList.add("active");
        thumb.onclick = function () {
          mainImg.src = imgUrl;
          document
            .querySelectorAll(".modal-thumb")
            .forEach((t) => t.classList.remove("active"));
          thumb.classList.add("active");
        };
        thumbsContainer.appendChild(thumb);
      });
    }

    const btnContainer = document.getElementById("modal-btn-container");
    btnContainer.innerHTML = `<button class="btn-savat py-3 dynamic-modal-cart-btn"><i class="fa-solid fa-plus me-1"></i> Savatga qo'shish</button>`;

    btnContainer
      .querySelector(".dynamic-modal-cart-btn")
      .addEventListener("click", function () {
        cart[item.id] = (cart[item.id] || 0) + 1;
        updateCartUI();
        this.innerHTML = "<i class='fa-solid fa-check'></i> Qo'shildi";
        this.style.background = "#2ed573";
        setTimeout(() => {
          this.innerHTML =
            "<i class='fa-solid fa-plus me-1'></i> Savatga qo'shish";
          this.style.background = "#212529";
        }, 800);
      });

    const myModal = new bootstrap.Modal(
      document.getElementById("productModal"),
    );
    myModal.show();
  };

  // 5. O'qish funksiyasi (Faylni Base64 matn ko'rinishiga o'tkazish)
  function readFileAsBase64(file) {
    return new Promise((resolve) => {
      if (!file) resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsDataURL(file);
    });
  }

  // 6. ADMIN: Yangi mahsulot yuklash/qo'shish tizimi
  const addForm = document.getElementById("add-product-form");
  if (addForm) {
    addForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("new-p-name").value;
      const price = parseInt(document.getElementById("new-p-price").value);
      const cat = document.getElementById("new-p-cat").value;
      const desc = document.getElementById("new-p-desc").value;

      const fileInput1 = document.getElementById("new-p-file").files[0];
      const fileInput2 = document.getElementById("new-p-file2").files[0];

      // Rasmlarni yuklashni kutish
      const mainImgBase64 = await readFileAsBase64(fileInput1);
      const secondImgBase64 = await readFileAsBase64(fileInput2);

      const imagesArray = [mainImgBase64];
      if (secondImgBase64) imagesArray.push(secondImgBase64);

      const newProduct = {
        id: Date.now(),
        name: name,
        price: price,
        cat: cat,
        img: mainImgBase64,
        desc: desc,
        images: imagesArray,
      };

      allProducts.unshift(newProduct);
      localStorage.setItem("mira_products", JSON.stringify(allProducts));
      displayProducts(allProducts);

      addForm.reset();
      const modalEl = document.getElementById("addProductModal");
      const modalInstance = bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) modalInstance.hide();
    });
  }

  // ADMIN: O'chirish
  window.deleteProduct = function (id, event) {
    event.stopPropagation();
    if (confirm("Ushbu mahsulotni o'chirmoqchimisiz?")) {
      allProducts = allProducts.filter((p) => p.id !== id);
      localStorage.setItem("mira_products", JSON.stringify(allProducts));
      if (cart[id]) {
        delete cart[id];
        updateCartUI();
      }
      displayProducts(allProducts);
    }
  };

  // Yashirin admin triggeri (Ketma-ket 3 marta bosish)
  const secretTrigger = document.getElementById("secret-admin-trigger");
  let clickCount = 0;
  if (secretTrigger) {
    secretTrigger.addEventListener("click", () => {
      clickCount++;
      if (clickCount === 3) {
        clickCount = 0;
        if (!isAdmin) {
          alert("Admin rejimi faollashmoqda! 🌟");
          window.location.search = "?mode=admin";
        } else {
          alert("Mijoz rejimiga qaytilmoqda.");
          window.location.search = "";
        }
      }
      setTimeout(() => {
        clickCount = 0;
      }, 2000);
    });
  }

  // Kategoriya filtri
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      document.querySelector(".filter-btn.active")?.classList.remove("active");
      this.classList.add("active");
      const category = this.getAttribute("data-category");
      document.getElementById("category-title").innerText = this.innerText;

      if (category === "all") displayProducts(allProducts);
      else displayProducts(allProducts.filter((p) => p.cat === category));
    });
  });

  // Qidiruv
  searchInput.addEventListener("input", (e) => {
    const value = e.target.value.toLowerCase();
    displayProducts(
      allProducts.filter((p) => p.name.toLowerCase().includes(value)),
    );
  });

  // Dastlabki ishga tushirish
  displayProducts(allProducts);
  updateCartUI();
});
