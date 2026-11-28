// The Deal Vault: a deal finder on hash routes. The deals live in data.js,
// so the site needs no network to show them; each deal links out to its store.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with every fact checked
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, categories, stores } from "./data.js";
import { deal, list, missing, rows, percentOff, saved } from "./views.js";

const app = document.getElementById("app");

const state = { q: "", category: "All categories", store: "All stores", minOff: 0, sort: "off" };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== "All categories" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (q !== "" && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "off") shown = [...shown].sort((a, b) => percentOff(b) - percentOff(a));
  else if (state.sort === "saved") shown = [...shown].sort((a, b) => saved(b) - saved(a));
  else if (state.sort === "price") shown = [...shown].sort((a, b) => a.price - b.price);
  else shown = [...shown].sort((a, b) => a.title.localeCompare(b.title));
  return shown;
}

function render() {
  window.__shotReady = false;
  const catMatch = location.hash.match(/^#\/cat\/([^/?]+)/);
  if (catMatch) {
    const name = decodeURIComponent(catMatch[1]);
    if (categories.includes(name)) state.category = name;
  }
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | The Deal Vault`;
    if (found) {
      const i = deals.indexOf(found);
      app.innerHTML = deal(found, deals[i - 1], deals[i + 1]);
    } else {
      app.innerHTML = missing();
    }
  } else {
    document.title = "The Deal Vault — real Black Friday deals, checked 28 Nov 2026";
    app.innerHTML = list(applyFilters(), deals, categories, stores, state);
    const q = app.querySelector("#q");
    const grid = app.querySelector("#grid");
    const count = app.querySelector("#count");
    const refresh = () => {
      const shown = applyFilters();
      grid.innerHTML = rows(shown);
      count.textContent = shown.length;
    };
    q.addEventListener("input", () => {
      state.q = q.value;
      refresh();
    });
    app.querySelectorAll(".pill").forEach((b) => {
      b.addEventListener("click", () => {
        state.category = b.dataset.cat;
        app.querySelectorAll(".pill").forEach((x) => x.classList.toggle("on", x === b));
        refresh();
      });
    });
    app.querySelector("#store").addEventListener("change", (e) => {
      state.store = e.target.value;
      refresh();
    });
    app.querySelector("#minoff").addEventListener("change", (e) => {
      state.minOff = Number(e.target.value);
      refresh();
    });
    app.querySelector("#sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      refresh();
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
