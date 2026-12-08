document.addEventListener("DOMContentLoaded", () => {
  const area = document.getElementById("strukArea");
  const actions = document.getElementById("strukActions");

  const rupiah = (n) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

  // Escape teks dari input pembeli supaya aman ditampilkan sebagai HTML
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let order = null;
  try {
    order = JSON.parse(localStorage.getItem("pestapora_order"));
  } catch (err) {
    order = null;
  }

  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    area.innerHTML = `
      <div class="empty-box">
        <p class="mb-3">Belum ada pesanan. Pilih tiket dulu di halaman Shop.</p>
        <a href="shop.html" class="btn pestapora-btn">KE SHOP TIKET</a>
      </div>`;
    actions.classList.add("d-none");
    return;
  }

  // QR palsu (dekorasi) yang dibuat dari nomor pesanan, BUKAN kode QR sungguhan
  const fakeQr = (seedText) => {
    const N = 21;
    let seed = 0;
    for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const inFinder = (x, y) =>
      (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
    let rects = "";
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (!inFinder(x, y) && rnd() > 0.5) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
    const finder = (ox, oy) =>
      `<rect x="${ox}" y="${oy}" width="7" height="7" fill="#1a1a1a"/>
       <rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" fill="#fff"/>
       <rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" fill="#1a1a1a"/>`;
    return `<svg viewBox="0 0 ${N} ${N}" role="img" aria-label="QR dummy" shape-rendering="crispEdges">
      <g fill="#1a1a1a">${rects}</g>${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}</svg>`;
  };

  const tanggal = new Date(order.createdAt).toLocaleString("id-ID", {
    dateStyle: "long", timeStyle: "short"
  });

  area.innerHTML = `
    <article class="receipt" aria-label="Struk tiket">
      <div class="receipt-head">
        <p class="brand">PESTAPORA 2026</p>
        <div class="small fw-bold">5, 6, 7 SEPTEMBER 2026 • GAMBIR EXPO KEMAYORAN</div>
      </div>

      <div class="receipt-body">
        <div class="row g-3 mb-3">
          <div class="col-12 receipt-meta"><span>No. Pesanan</span><div class="order-number">${esc(order.number)}</div></div>
          <div class="col-6 receipt-meta"><span>Tanggal</span>${esc(tanggal)}</div>
          <div class="col-6 receipt-meta"><span>Pembeli</span>${esc(order.buyer.name)}</div>
          <div class="col-6 receipt-meta"><span>Email</span>${esc(order.buyer.email)}</div>
          <div class="col-6 receipt-meta"><span>No. HP</span>${esc(order.buyer.phone)}</div>
          <div class="col-12 receipt-meta"><span>Pembayaran</span>${order.payment ? esc(order.payment.method) + (order.payment.number ? " • " + esc(order.payment.number) : "") + (order.payment.owner ? " a.n. " + esc(order.payment.owner) : "") + (order.payment.paid ? " • pembeli mengonfirmasi sudah bayar" : "") : "-"}</div>
        </div>

        ${order.items.map((it) => `
          <div class="receipt-line">
            <div>${esc(it.label)}<small>${rupiah(it.price)} x ${it.qty}</small></div>
            <div>${rupiah(it.price * it.qty)}</div>
          </div>`).join("")}

        <div class="receipt-total"><span>TOTAL</span><span>${rupiah(order.total)}</span></div>
      </div>

      <div class="receipt-qr">
        ${fakeQr(order.number)}
        <div class="small fw-bold mt-2">Tunjukkan kode ini di pintu masuk</div>
      </div>

      <p class="receipt-note sim">Simulasi untuk tugas kampus • bukan tiket resmi</p>
    </article>`;

  document.getElementById("printBtn").addEventListener("click", () => window.print());
  document.getElementById("newOrderBtn").addEventListener("click", () => {
    try { localStorage.removeItem("pestapora_order"); } catch (err) { /* abaikan */ }
    window.location.href = "shop.html";
  });
});
