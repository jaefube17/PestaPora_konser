document.addEventListener("DOMContentLoaded", () => {
  // Data pembayaran: ganti "owner" dengan nama pemilik akun kalau mau ditampilkan
  const PAYMENTS = {
    qris:  { label: "QRIS", hint: "Scan pakai myBCA, DANA, GoPay, atau e-wallet lain", image: "assets/images/payment/qris.jpeg", owner: "Garree" },
    bca:   { label: "Transfer BCA", hint: "Transfer ke rekening BCA", number: "6640709012", owner: "" },
    gopay: { label: "GoPay", hint: "Kirim ke nomor GoPay", number: "081511843315", owner: "" }
  };

  const cart = {};
  const cartItemsEl = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const orderSummaryBody = document.getElementById("orderSummaryBody");
  const orderModal = new bootstrap.Modal(document.getElementById("orderModal"));

  const daySelectEarly = document.getElementById("daySelectEarly");
  const daySelectDaily = document.getElementById("daySelectDaily");
  const dayPillButtons = document.querySelectorAll(".day-pill-btn");

  const syncDaySelection = (selectedDay) => {
    daySelectEarly.value = selectedDay;
    daySelectDaily.value = selectedDay;
    dayPillButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.day === selectedDay);
    });
  };

  dayPillButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      syncDaySelection(btn.dataset.day);
    });
  });

  const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(angka);

  const renderCart = () => {
    const items = Object.values(cart);
    if (items.length === 0) {
      cartItemsEl.innerHTML = "Belum ada tiket yang dipilih.";
      cartTotalEl.textContent = "Rp0";
      checkoutBtn.disabled = true;
      return;
    }

    let total = 0;
    cartItemsEl.innerHTML = items
      .map((item) => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        return `
          <div class="d-flex justify-content-between align-items-center py-2 border-bottom border-dark">
            <div>
              <div class="fw-extrabold">${item.label}</div>
              <div class="small">${formatRupiah(item.price)} x ${item.qty} = <strong>${formatRupiah(subtotal)}</strong></div>
            </div>
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="qty-btn" data-action="dec" data-key="${item.key}">-</button>
              <span class="fw-extrabold px-1">${item.qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-key="${item.key}">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    cartTotalEl.textContent = formatRupiah(total);
    checkoutBtn.disabled = false;
  };

  document.querySelectorAll(".add-ticket-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const baseId = btn.dataset.id;
      const baseName = btn.dataset.name;
      const price = Number(btn.dataset.price);
      const selectId = btn.dataset.select;

      let daySuffix = "";
      let key = baseId;
      let label = baseName;

      if (selectId) {
        daySuffix = document.getElementById(selectId).value;
        key = `${baseId}-${daySuffix.replace(/\s+/g, "").toLowerCase()}`;
        label = `${baseName} (${daySuffix})`;
      }

      if (!cart[key]) {
        cart[key] = { key, label, price, qty: 1 };
      } else {
        cart[key].qty += 1;
      }
      renderCart();
    });
  });

  cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".qty-btn");
    if (!btn) return;
    const key = btn.dataset.key;
    const action = btn.dataset.action;
    if (!cart[key]) return;

    if (action === "inc") {
      cart[key].qty += 1;
    } else if (action === "dec") {
      cart[key].qty -= 1;
      if (cart[key].qty <= 0) {
        delete cart[key];
      }
    }
    renderCart();
  });

  clearCartBtn.addEventListener("click", () => {
    Object.keys(cart).forEach((key) => delete cart[key]);
    renderCart();
  });

  checkoutBtn.addEventListener("click", () => {
    const items = Object.values(cart);
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    orderSummaryBody.innerHTML = `
      <ul class="list-unstyled mb-3">
        ${items.map((item) => `<li class="mb-1"><strong>${item.label}</strong> (${item.qty}x) — ${formatRupiah(item.price * item.qty)}</li>`).join("")}
      </ul>
      <div class="fw-extrabold fs-5 mb-3">Total: ${formatRupiah(total)}</div>

      <form id="orderForm" novalidate>
        <div class="mb-2">
          <label for="buyerName" class="form-label small fw-extrabold text-uppercase mb-1">Nama lengkap</label>
          <input type="text" id="buyerName" class="form-control card-day-select" required minlength="3" maxlength="60" autocomplete="name">
          <div class="invalid-feedback">Isi nama minimal 3 huruf.</div>
        </div>
        <div class="mb-2">
          <label for="buyerEmail" class="form-label small fw-extrabold text-uppercase mb-1">Email</label>
          <input type="email" id="buyerEmail" class="form-control card-day-select" required autocomplete="email">
          <div class="invalid-feedback">Isi email yang valid.</div>
        </div>
        <div class="mb-3">
          <label for="buyerPhone" class="form-label small fw-extrabold text-uppercase mb-1">No. HP</label>
          <input type="tel" id="buyerPhone" class="form-control card-day-select" required pattern="[0-9+]{9,15}" autocomplete="tel" placeholder="08xxxxxxxxxx">
          <div class="invalid-feedback">Isi nomor HP 9-15 digit (angka saja).</div>
        </div>
        <div class="payment-box mb-3">
          <div class="fw-extrabold text-uppercase small mb-2">Metode pembayaran</div>
          <div class="d-grid gap-2">
            ${Object.entries(PAYMENTS).map(([k, m]) => `
              <label class="payment-option">
                <input type="radio" name="payMethod" value="${k}" required>
                <span>${m.label}<small>${m.hint}</small></span>
              </label>`).join("")}
          </div>
          <div id="payError" class="small fw-bold text-danger mt-2 d-none">Pilih salah satu metode pembayaran.</div>
          <div id="payPanel" class="payment-panel d-none"></div>
          <div class="form-check mt-3">
            <input class="form-check-input payment-check" type="checkbox" id="paidConfirm" required>
            <label class="form-check-label small fw-bold" for="paidConfirm">Saya sudah membayar sebesar ${formatRupiah(total)} sesuai metode yang dipilih.</label>
          </div>
        </div>
        <button type="submit" class="btn pestapora-btn w-100">BUAT STRUK TIKET</button>
      </form>
    `;
    orderModal.show();
  });

  const currentTotal = () => Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);

  const renderPayPanel = (key) => {
    const m = PAYMENTS[key];
    const total = formatRupiah(currentTotal());
    if (key === "qris") {
      return `
        <p class="small fw-bold mb-2">Scan QR ini, ketik nominal <strong>${total}</strong>, lalu simpan bukti bayarnya.</p>
        <a href="${m.image}" target="_blank" rel="noopener" class="d-block text-center">
          <img src="${m.image}" alt="QRIS ${m.owner}" class="payment-qris-img">
        </a>
        <div class="small text-center fw-bold mt-1">Ketuk gambar untuk memperbesar</div>`;
    }
    return `
      <p class="small fw-bold mb-1">${m.hint}:</p>
      <div class="pay-number">${m.number}</div>
      ${m.owner ? `<div class="small fw-bold">a.n. ${m.owner}</div>` : ""}
      <button type="button" class="btn pestapora-btn-outline copy-btn mt-2" data-copy="${m.number}">SALIN NOMOR</button>
      <p class="small fw-bold mt-2 mb-0">Nominal: <strong>${total}</strong></p>`;
  };

  orderSummaryBody.addEventListener("change", (e) => {
    if (e.target.name !== "payMethod") return;
    const panelEl = document.getElementById("payPanel");
    panelEl.innerHTML = renderPayPanel(e.target.value);
    panelEl.classList.remove("d-none");
    document.getElementById("payError").classList.add("d-none");
  });

  orderSummaryBody.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = "TERSALIN!";
    } catch (err) {
      btn.textContent = "SALIN MANUAL";
    }
    setTimeout(() => { btn.textContent = "SALIN NOMOR"; }, 1800);
  });

  const makeOrderNumber = () => {
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `PSP-${ymd}-${rand}`;
  };

  orderSummaryBody.addEventListener("submit", (e) => {
    if (e.target.id !== "orderForm") return;
    e.preventDefault();
    const form = e.target;
    form.querySelectorAll("input").forEach((input) => {
      input.classList.toggle("is-invalid", !input.checkValidity());
    });
    const picked = form.querySelector('input[name="payMethod"]:checked');
    document.getElementById("payError").classList.toggle("d-none", !!picked);
    if (!form.checkValidity() || !picked) return;

    const items = Object.values(cart);
    const order = {
      number: makeOrderNumber(),
      createdAt: new Date().toISOString(),
      buyer: {
        name: form.buyerName.value.trim(),
        email: form.buyerEmail.value.trim(),
        phone: form.buyerPhone.value.trim()
      },
      payment: {
        key: picked.value,
        method: PAYMENTS[picked.value].label,
        number: PAYMENTS[picked.value].number || "",
        owner: PAYMENTS[picked.value].owner || "",
        paid: true
      },
      items: items.map(({ label, price, qty }) => ({ label, price, qty })),
      total: items.reduce((sum, item) => sum + item.price * item.qty, 0)
    };

    try {
      localStorage.setItem("pestapora_order", JSON.stringify(order));
    } catch (err) {
      alert("Browser menolak menyimpan data pesanan. Coba buka lewat browser lain.");
      return;
    }
    window.location.href = "struk.html";
  });
});
