document.addEventListener("DOMContentLoaded", () => {
  const titleEl = document.getElementById("selectedDayTitle");
  const descEl = document.getElementById("selectedDayDesc");

  document.querySelectorAll(".select-day-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      titleEl.textContent = btn.dataset.day;
      descEl.textContent = btn.dataset.info;
    });
  });
});
