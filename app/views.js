// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page, so a deal's text can never break the markup.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

const day = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

// The "is it really a deal" signal. It is honest about what it measures:
// the depth of the cut against the usual price, nothing more. A deep cut
// on a current model is a real deal; a shallow cut is not, however loud
// the sale banner is.
export function verdict(d) {
  const p = percentOff(d);
  if (p >= 50) return { label: "REAL DEAL", cls: "v-hot", note: "Half price or better — the deepest cut of the sale." };
  if (p >= 40) return { label: "REAL DEAL", cls: "v-real", note: "A genuine cut: 40% or more off the usual price." };
  if (p >= 25) return { label: "SOLID DEAL", cls: "v-solid", note: "A solid cut, worth it if you wanted this anyway." };
  return { label: "MILD CUT", cls: "v-mild", note: "A small cut — check the usual price before you buy." };
}

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <a class="card-link" href="#/deal/${encodeURIComponent(d.id)}">
    <span class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></span>
    <h3>${escape(d.title)}</h3>
    <span class="prices"><span class="now">${usd(d.price)}</span><s class="was">${usd(d.was)}</s></span>
    <span class="off">${percentOff(d)}% off &middot; save ${usd(saved(d))}</span>
    <span class="verdict ${v.cls}">${v.label}</span>
  </a>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0)
    return '<li class="empty">No deal matches. Loosen a filter or clear the search.</li>';
  return deals.map((d) => `<li>${card(d)}</li>`).join("");
}

export function list(shown, all, categories, stores, state) {
  const totalSaved = all.reduce((s, d) => s + saved(d), 0);
  const avgOff =
    all.length === 0
      ? 0
      : Math.round(all.reduce((s, d) => s + percentOff(d), 0) / all.length);
  const catOptions = ["All categories", ...categories]
    .map(
      (c) =>
        `<button type="button" class="pill${state.category === c ? " on" : ""}" data-cat="${escape(c)}">${escape(c)}</button>`,
    )
    .join("");
  const storeOptions = ["All stores", ...stores]
    .map(
      (s) =>
        `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`,
    )
    .join("");
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY &middot; 27&ndash;30 NOV 2026</p>
  <h1>The Deal Vault</h1>
  <p class="lede">Real Black Friday and Cyber Monday deals, found and checked by hand on
  Saturday 28 November 2026. Every price below was read from a live deal
  tracker or the store's own page — never invented, never a placeholder.</p>
  <dl class="stats">
    <div><dt>Deals checked</dt><dd>${all.length}</dd></div>
    <div><dt>Average cut</dt><dd>${avgOff}%</dd></div>
    <div><dt>Total saving</dt><dd>${usd(totalSaved)}</dd></div>
    <div><dt>Real deals</dt><dd>${all.filter((d) => percentOff(d) >= 40).length}</dd></div>
  </dl>
</section>
<section class="controls" aria-label="Find a deal">
  <label class="search">Search <input id="q" type="search" placeholder="AirPods, Dyson, LEGO&hellip;" value="${escape(state.q)}"></label>
  <div class="pills" role="group" aria-label="Category">${catOptions}</div>
  <div class="row">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount at least
      <select id="minoff">
        <option value="0"${state.minOff === 0 ? " selected" : ""}>Any cut</option>
        <option value="25"${state.minOff === 25 ? " selected" : ""}>25% off</option>
        <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off</option>
        <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off</option>
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="off"${state.sort === "off" ? " selected" : ""}>Biggest % off</option>
        <option value="saved"${state.sort === "saved" ? " selected" : ""}>Biggest $ saved</option>
        <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
        <option value="az"${state.sort === "az" ? " selected" : ""}>A to Z</option>
      </select>
    </label>
  </div>
  <p class="count"><span id="count">${shown.length}</span> deal${shown.length === 1 ? "" : "s"} shown &middot; prices checked 28 Nov 2026, 10:00 UTC</p>
</section>
<ul class="grid" id="grid">${rows(shown)}</ul>`;
}

export function deal(d, prev, next) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="bigprice"><span class="now">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save-line">You save <strong>${usd(saved(d))}</strong> against the usual price.</p>
  <p class="verdict ${v.cls}">${v.label}</p>
  <p class="verdict-note">${v.note}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="cta"><a href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">The link goes to the product search at ${escape(d.store)}. Prices move
  all weekend — check the price at checkout before you buy.</p>
  <nav class="pager">
    ${prev ? `<a href="#/deal/${encodeURIComponent(prev.id)}">&larr; ${escape(prev.title)}</a>` : "<span></span>"}
    ${next ? `<a href="#/deal/${encodeURIComponent(next.id)}">${escape(next.title)} &rarr;</a>` : "<span></span>"}
  </nav>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
