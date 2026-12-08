document.addEventListener("DOMContentLoaded", () => {
  const lineups = {
    day1: [
      "The Jansen (Membawakan Lagu Ranti)",
      "Sore (Membawakan Payung Teduh)",
      "Slank x Sal Priadi",
      "Reality Club (Membawakan Mocca)",
      "Ran (Membawakan J-Rocks)",
      "Pee Wee Gaskins",
      "Salute 00's",
      "Pamungkas",
      "Mocca (Membawakan Reality Club)",
      "Juicy Luicy (Membawakan Peterpan)",
      "Jason Ranti (Membawakan The Jansen)",
      "Efek Rumah Kaca (Membawakan Banda Neira)",
      "The Adams",
      "The Upstairs",
      "The SIGIT",
      "The Flowers",
      "Gundala",
      "Pure Saturday",
      "NTRL",
      "Kunto Aji",
      "Perunggu",
      "Pelteras",
      "Hindia"
    ],
    day2: [
      "Young Lex",
      "Yura Yunita",
      "Tulus",
      "White Shoes & The Couples Company",
      "Twenty Nine Teens",
      "The Panturas",
      "The Lantis",
      "The Changcuters",
      "The Adams x FSTVLST",
      "Tengkorak",
      "Suksesi",
      "Sal Priadi",
      "Salma Salsabil",
      "Rocket Rockers",
      "Rebellion Rose",
      "Raisa",
      "Nadin Amizah",
      "Kunto Aji",
      "J-Rocks"
    ],
    day3: [
      "Yura Yunita",
      "Wika Salim",
      "White Shoes & The Couples Company",
      "Valentina Ploy",
      "Traffic Jam",
      "The Jeblogs",
      "Teenage Death Star",
      "Suksesi",
      "Sound System Reunion",
      "Guruh Soekarnoputra",
      "Sal Priadi",
      "Nadin Amizah",
      "Kunto Aji",
      "Juicy Luicy",
      "J-Rocks",
      "Hindia",
      "Erwin Gutawa Orchestra",
      "Elephant Kind",
      "Efek Rumah Kaca",
      "Endank Soekamti",
      "Ali",
      "FEAST"
    ]
  };

  const pickedSet = new Set();
  const favListEl = document.getElementById("favList");
  const clearFavBtn = document.getElementById("clearFavBtn");
  const searchInput = document.getElementById("artistSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const dayCols = document.querySelectorAll(".rundown-col");

  const renderDay = (dayKey, targetId) => {
    const container = document.getElementById(targetId);
    container.innerHTML = lineups[dayKey]
      .map((artist) => {
        const safeValue = artist.replace(/"/g, "&quot;");
        return `<button type="button" class="artist-chip" data-artist="${safeValue}" data-day="${dayKey.toUpperCase()}">${artist}</button>`;
      })
      .join("");
  };

  renderDay("day1", "list-day1");
  renderDay("day2", "list-day2");
  renderDay("day3", "list-day3");

  const renderFavorites = () => {
    if (pickedSet.size === 0) {
      favListEl.textContent = "Belum ada penampil yang dipilih. Klik nama di atas untuk menambahkan.";
      return;
    }
    favListEl.innerHTML = `<div class="d-flex flex-wrap gap-2">${Array.from(pickedSet)
      .map((item) => `<span class="artist-chip picked">${item}</span>`)
      .join("")}</div>`;
  };

  document.getElementById("rundownGrid").addEventListener("click", (e) => {
    const chip = e.target.closest(".artist-chip");
    if (!chip) return;
    const label = `${chip.dataset.artist} (${chip.dataset.day})`;
    if (pickedSet.has(label)) {
      pickedSet.delete(label);
      chip.classList.remove("picked");
    } else {
      pickedSet.add(label);
      chip.classList.add("picked");
    }
    renderFavorites();
  });

  clearFavBtn.addEventListener("click", () => {
    pickedSet.clear();
    document.querySelectorAll(".artist-chip.picked").forEach((c) => c.classList.remove("picked"));
    renderFavorites();
  });

  let activeDay = "all";
  const applyFilter = () => {
    const query = searchInput.value.trim().toLowerCase();
    dayCols.forEach((col) => {
      const day = col.dataset.day;
      const matchesDay = activeDay === "all" || activeDay === day;
      col.style.display = matchesDay ? "" : "none";

      col.querySelectorAll(".artist-chip").forEach((chip) => {
        const name = chip.dataset.artist.toLowerCase();
        chip.style.display = !query || name.includes(query) ? "" : "none";
      });
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeDay = btn.dataset.day;
      applyFilter();
    });
  });

  searchInput.addEventListener("input", applyFilter);
});
