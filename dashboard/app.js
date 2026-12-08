/* Token Radar — offline dashboard. Compacted with Terser to fit the dossier text cap. */
!function() {
"use strict";
var e = window.RADAR, t = document.getElementById("app");
if (e) {
var a = document.getElementById("detail"), n = document.getElementById("method"), l = {}, s = {
view: "board",
q: "",
category: "all",
chain: "all",
watchlist: !1,
momentum: "all",
signal: "all",
sort: "rank",
dir: 1,
detail: null,
disposition: "all",
reason: "all"
}, i = {
rank: 1,
name: 1,
tvl: 1,
momentum: 1,
implied: 1,
signal: 1,
farm: 1
}, o = {
ranked: 1,
"token-linked-peer": 1,
excluded: 1
}, r = {
elevated: 1,
moderate: 1,
speculative: 1
}, c = {}, d = {}, u = {}, p = {}, h = {};
e.rows.forEach(function(e) {
u[e.slug] = e;
}), e.peers.forEach(function(e) {
p[e.slug] = e;
}), e.live.forEach(function(e) {
h[e.slug] = e;
}), e.audit.ledger.forEach(function(e) {
d[e.slug] = e;
});
var v = P(e.rows.map(function(e) {
return e.category;
})).sort(V), m = P(e.rows.reduce(function(e, t) {
return e.concat(t.chains || []);
}, [])).sort(V), g = P(e.audit.ledger.map(function(e) {
return e.reason;
}).concat(Object.keys(e.audit.exclusions_by_reason)).concat(Object.keys(e.audit.token_linked_by_reason)).concat([ "watchlist", "early-radar" ])).sort(function(e, t) {
return V(Z(e), Z(t));
}), f = {};
e.audit.ledger.forEach(function(e) {
f[e.reason] = (f[e.reason] || 0) + 1;
});
var b = e.rows.map(function(e) {
return e.implied_value_usd;
}).sort(function(e, t) {
return e - t;
}), x = b[Math.floor(b.length / 2)] || 0, w = Math.max.apply(null, b.concat([ 1 ])), y = e.rows.slice().sort(function(e, t) {
return t.implied_value_usd - e.implied_value_usd;
})[0], k = {
elevated: 0,
moderate: 0,
speculative: 0
};
e.rows.forEach(function(e) {
k[e.launch_signal.band] = (k[e.launch_signal.band] || 0) + 1;
});
var _, C, S, M, E, L, q, A, R, T, F, z, j, I, O = e.snapshot_sha256 ? e.snapshot_sha256.slice(0, 16) : "unavailable";
a.addEventListener("close", function() {
s.detail && (s.detail = null, se(), ke());
}), a.addEventListener("click", function(e) {
var t = a.getBoundingClientRect();
(e.clientX < t.left || e.clientX > t.right || e.clientY < t.top || e.clientY > t.bottom) && a.close();
}), n.addEventListener("click", function(e) {
e.target === n && n.close();
}), le(), _ = J("nav", {
class: "viewtabs",
"aria-label": "Dashboard views"
}), C = J("div", {
class: "topmeta"
}, J("span", null, J("span", {
class: "k",
text: "As of"
}), J("span", {
class: "v",
text: e.as_of
})), J("span", null, J("span", {
class: "k",
text: "Snapshot SHA-256"
}), J("span", {
class: "v hash",
text: O + "…",
title: e.snapshot_sha256 || ""
})), J("span", null, J("span", {
class: "k",
text: "Model"
}), J("span", {
class: "v",
text: e.model_spec.version
}))), S = J("header", {
class: "topbar"
}, J("div", {
class: "brand"
}, J("span", {
class: "mark",
"aria-hidden": "true"
}), J("div", null, J("div", {
class: "brand-title",
text: "TOKEN RADAR"
}), J("div", {
class: "brand-sub",
text: "Pre-token launch board / conditional valuation"
}))), _, C), M = e.audit, E = M.input_rows, L = function(e) {
return e / E * 100;
}, q = J("section", {
class: "panel accounting"
}, J("div", {
class: "eyebrow"
}, J("span", null, "Input accounting"), J("span", null, J("b", {
text: E + " rows"
}), " fully reconciled")), J("div", {
class: "acc-line"
}, J("span", {
class: "acc-big",
text: String(E)
}), J("span", {
class: "acc-eq"
}, "input rows = ", J("b", {
text: String(M.token_linked_rows)
}), " token-linked peers + ", J("b", {
text: String(M.ranked_rows)
}), " ranked candidates + ", J("b", {
text: String(M.excluded_rows)
}), " excluded derivative / custody rows")), J("div", {
class: "segbar",
"aria-hidden": "true"
}, J("i", {
class: "seg-token",
style: "width:" + L(M.token_linked_rows) + "%"
}), J("i", {
class: "seg-rank",
style: "width:" + L(M.ranked_rows) + "%"
}), J("i", {
class: "seg-excl",
style: "width:" + L(M.excluded_rows) + "%"
})), J("div", {
class: "legend"
}, J("span", {
class: "l-token"
}, "Token-linked ", J("b", {
text: String(M.token_linked_rows)
})), J("span", {
class: "l-rank"
}, "Ranked ", J("b", {
text: String(M.ranked_rows)
})), J("span", {
class: "l-excl"
}, "Excluded ", J("b", {
text: String(M.excluded_rows)
})), J("span", null, "Watchlist ", J("b", {
text: M.watchlist_ranked + " / " + e.watchlist_size
})), J("span", null, "Early ", J("b", {
text: String(M.early_ranked)
})))), R = J("section", {
class: "panel fit"
}, J("div", {
class: "eyebrow"
}, J("span", null, "Robust peer size curve · ", J("b", {
text: "n=" + (A = e.model_spec.fit).peers
})), J("button", {
class: "ghost",
type: "button",
text: "Method",
onclick: function() {
var t, a, l, s, i, o, r;
n.getAttribute("data-built") || (t = e.model_spec, a = t.fit, l = t.category_offset,
s = t.momentum, i = t.maturity, o = t.uncertainty, r = t.launch_signal, n.textContent = "",
n.appendChild(J("div", {
class: "sheet-inner"
}, J("div", {
class: "sheet-head"
}, J("div", null, J("div", {
class: "eyebrow"
}, J("span", null, "Model notes"), J("span", null, "offline / deterministic")), J("h2", {
class: "sheet-title",
id: "method-title",
text: "How the radar values a pre-token protocol"
}), J("div", {
class: "sheet-meta",
text: t.version + " · snapshot " + e.as_of
})), J("button", {
class: "sheet-close",
type: "button",
text: "Close",
onclick: function() {
n.close();
}
})), Se("What the number is", J("div", null, J("p", {
class: "note",
text: t.target + "."
}), J("div", {
class: "formula",
text: t.formula
}), J("p", {
class: "note",
text: "Plain English: fit a robust log-log line through token-bearing peers, add a shrunken category offset, then scale by winsorized relative momentum and a modest maturity curve. The result is conditional on a token launching at current TVL; it is not probability-weighted."
}))), Se("Robust log-log peer curve", J("div", null, J("div", {
class: "rows"
}, Me("Fit method", a.method), Me("Peer rule", a.peer_rule), Me("Peers", String(a.peers)), Me("IRLS iterations", String(a.iterations)), Me("Intercept", D(a.intercept, 4)), Me("Slope", D(a.slope, 4)), Me("Residual scale log10", D(a.residual_scale_log10, 4))), J("p", {
class: "note",
text: "Huber loss limits the pull of extreme market-cap / TVL ratios; the fit uses only token-linked rows with sane market-cap evidence, so it never learns from the candidates it ranks."
}))), Se("Shrunken category offsets", J("div", null, J("div", {
class: "rows"
}, Me("Method", l.method), Me("Shrinkage k", String(l.shrinkage_k)), Me("Clamp", "±" + l.clamp_log10 + " log10")), J("p", {
class: "note",
text: "Sparse categories borrow strength from economically adjacent categories. Each category offset is a factor on the peer-curve value; the detail drawer shows the exact own / adjacent evidence for each row."
}))), Se("Momentum and maturity", J("div", null, J("div", {
class: "rows"
}, Me("Momentum method", s.method), Me("Snapshot median 7d", K(s.median_change_7d)), Me("Winsor bounds", U(s.winsorize_low_pct) + " … " + U(s.winsorize_high_pct)), Me("Momentum weight", String(s.weight)), Me("Momentum formula", s.formula), Me("Maturity method", i.method), Me("Maturity range", String(i.low) + "–" + String(i.high) + " over " + i.full_days + " days"), Me("Maturity formula", i.formula)))), Se("Deterministic bootstrap", J("div", null, J("div", {
class: "rows"
}, Me("Method", o.method), Me("Resamples", String(o.resamples)), Me("Seed", String(o.seed)), Me("Confidence", o.confidence)), J("p", {
class: "note",
text: "The bootstrap refits the peer curve and category offsets on resampled traded peers, then recomputes value and rank. It is seeded, so every run and every screenshot is reproducible."
}))), Se("Launch signal is prioritization, not probability", J("div", null, J("div", {
class: "rows"
}, Me("Method", r.method), Me("Weights", "size " + r.weights.size + " · momentum " + r.weights.momentum + " · age " + r.weights.age + " · category " + r.weights.category), Me("Value impact", "none — never multiplied into implied value")), J("p", {
class: "note",
text: r.note + "."
}))), Se("Data integrity", J("div", null, J("div", {
class: "rows"
}, Me("Snapshot SHA-256", e.snapshot_sha256 || "unavailable"), Me("Input rows", String(e.audit.input_rows)), Me("Reconciliation", e.audit.reconciliation_ok ? "OK" : "FAILED"), Me("Ranked / peers / excluded", e.audit.ranked_rows + " / " + e.audit.token_linked_rows + " / " + e.audit.excluded_rows), Me("Source", e.source)), J("p", {
class: "note",
text: "The dashboard loads the same rows written to board.json. It does not recompute implied values; board and page therefore agree exactly."
}))))), n.setAttribute("data-built", "true")), _e(n);
}
})), J("div", {
class: "fit-line"
}, "log10(mcap) = ", J("b", {
text: D(A.intercept, 4)
}), " + ", J("b", {
text: D(A.slope, 4)
}), " × log10(TVL) + category offset"), J("div", {
class: "fit-meta"
}, J("span", null, "residual σ ", J("b", {
text: D(A.residual_scale_log10, 4)
})), J("span", null, J("b", {
text: String(A.iterations)
}), " IRLS passes"), J("span", null, J("b", {
text: String(e.model_spec.uncertainty.resamples)
}), " bootstrap resamples"), J("span", {
text: "conditional, not odds-adjusted"
}))), T = J("section", {
class: "cards",
"aria-label": "Summary"
}, de("Ranked candidates", String(e.board_size), J("span", null, J("b", {
text: "40"
}), " watchlist · ", J("b", {
text: String(e.early_size)
}), " early")), de("Median implied", W(x), J("span", null, J("b", {
text: W(y.implied_value_usd)
}), " top · " + y.name)), de("Peer fit", String(A.peers), J("span", null, "slope ", J("b", {
text: D(A.slope, 4)
}), " · σ ", J("b", {
text: D(A.residual_scale_log10, 4)
})), "neutral"), de("Elevated signal", String(k.elevated || 0), J("span", null, J("b", {
text: String(k.moderate)
}), " moderate · ", J("b", {
text: String(k.speculative)
}), " speculative")), de("Bootstrap resamples", String(e.model_spec.uncertainty.resamples), J("span", null, "p10–p90 · seed ", J("b", {
text: String(e.model_spec.uncertainty.seed)
})), "neutral")), F = J("section", {
class: "controls",
"aria-label": "Filters"
}), z = J("div", {
class: "filterbar",
"aria-live": "polite"
}), j = J("main", {
class: "view-stack",
id: "content"
}), I = J("footer", {
class: "footline"
}, J("span", null, "Conditional launch valuation, not a probability. ", J("b", {
text: "Launch signal is prioritization only."
}), " Board and dashboard read the same rows."), J("span", {
class: "hash"
}, "snapshot sha256 ", e.snapshot_sha256 || "unavailable")), t.textContent = "",
t.appendChild(S), t.appendChild(J("section", {
class: "overview"
}, q, R)), t.appendChild(T), t.appendChild(F), t.appendChild(z), t.appendChild(j),
t.appendChild(I), l.tabs = _, l.controls = F, l.filterbar = z, l.content = j, l.footline = I,
ue(), pe(), ye(), qe(), window.addEventListener("hashchange", function() {
le(), ue(), pe(), ye(), qe();
});
} else t && (t.textContent = "data.js did not load beside this dashboard.");
function P(e) {
var t = {};
return e.filter(function(e) {
return null != e && !t[e] && (t[e] = !0, !0);
});
}
function V(e, t) {
return String(e).localeCompare(String(t));
}
function $(e, t, a) {
return Math.max(t, Math.min(a, e));
}
function B(e) {
return e < 10 ? "0" + e : String(e);
}
function N(e) {
return Number(String(e).replace(/,/g, ""));
}
function D(e, t) {
return Number(e).toFixed(t);
}
function W(e) {
if (null == e || !isFinite(e)) return "n/a";
var t = Math.abs(e);
return t >= 1e9 ? "$" + (e / 1e9).toFixed(2) + "B" : t >= 1e8 ? "$" + (e / 1e6).toFixed(1) + "M" : t >= 1e6 ? "$" + (e / 1e6).toFixed(2) + "M" : t >= 1e3 ? "$" + Math.round(e / 1e3) + "K" : "$" + Math.round(e);
}
function H(e) {
return null != e && isFinite(e) ? "$" + Math.round(e).toLocaleString("en-US") : "n/a";
}
function K(e, t) {
if (null == e || !isFinite(e)) return "n/a";
var a = Math.abs(e) >= 100 ? 0 : 2;
return (!1 !== t && e > 0 ? "+" : "") + e.toFixed(a) + "%";
}
function U(e) {
if (null == e || !isFinite(e)) return "n/a";
var t = Math.abs(e) >= 100 ? 0 : 1;
return (e > 0 ? "+" : "") + e.toFixed(t) + " pp";
}
function X(e) {
return null != e && isFinite(e) ? e >= 365 ? (e / 365).toFixed(1) + "y" : Math.max(0, Math.round(e)) + "d" : "unknown";
}
function Y(e) {
var t = e.chains || [];
return t.length ? t[0] + (t.length > 1 ? " +" + (t.length - 1) : "") : "unnamed chain";
}
function Z(e) {
return {
watchlist: "watchlist",
"early-radar": "early radar",
"versioned-deployment": "versioned deployment",
bridge: "bridge",
"canonical-bridge": "canonical bridge",
"cex-custody": "CEX custody",
"liquid-staking": "liquid staking",
"wrapped-staked-form": "wrapped / staked form",
"cross-chain-bridge": "cross-chain bridge",
"restaked-btc": "restaked BTC",
"liquid-restaking": "liquid restaking",
"token-linked:no-usable-mcap": "peer: no usable mcap",
"token-linked:ratio-outside-sane-band": "peer: ratio outside band",
"token-linked:below-peer-tvl-floor": "peer: below TVL floor",
"token-linked:fit-peer": "peer: fit peer"
}[e] || String(e).replace(/-/g, " ");
}
function G(e) {
return "token-linked-peer" === e ? "token-linked peer" : e;
}
function J(e, t) {
var a = document.createElement(e);
t && Object.keys(t).forEach(function(e) {
var n = t[e];
null != n && !1 !== n && ("class" === e ? a.className = n : "text" === e ? a.textContent = n : "on" === e.slice(0, 2) ? a.addEventListener(e.slice(2), n) : a.setAttribute(e, !0 === n ? "" : String(n)));
});
for (var n = 2; n < arguments.length; n++) {
var l = arguments[n];
null != l && !1 !== l && (Array.isArray(l) ? l.forEach(function(e) {
e && a.appendChild(e);
}) : "string" == typeof l ? a.appendChild(document.createTextNode(l)) : a.appendChild(l));
}
return a;
}
function Q(e) {
return d[e.slug] ? d[e.slug].reason : "";
}
function ee(e) {
return "watchlist" === Q(e);
}
function te(e, t) {
return e === t ? "$" + Math.round(e) : "$" + Math.round(e) + "–" + Math.round(t);
}
function ae(e) {
if (c[e.slug]) return c[e.slug];
for (var t, a = e.farm_steps.join(" "), n = null, l = /Capital at risk:\s*\$([\d,]+)(?:\s*[–-]\s*\$?([\d,]+))?/gi; t = l.exec(a); ) {
var s = N(t[1]), i = t[2] ? N(t[2]) : s;
(!n || i > n.hi) && (n = {
lo: s,
hi: i
});
}
if (!n || 0 === n.hi) {
var o = a.match(/Size the position at \$([\d,]+)(?:\s*[–-]\s*\$?([\d,]+))?/i);
o && (n = {
lo: N(o[1]),
hi: o[2] ? N(o[2]) : N(o[1])
});
}
n || (n = {
lo: 50,
hi: 100
});
var r = a.match(/time:\s*(\d+)\s*days?/i) || a.match(/for\s+(\d+)\s+days/i), d = r ? Number(r[1]) : null, u = a.match(/(?:gas|Cost):\s*\$([\d,]+)(?:\s*[–-]\s*\$?([\d,]+))?/i), p = u ? te(N(u[1]), u[2] ? N(u[2]) : N(u[1])) : null, h = e.farm_steps.length, v = {
capital: te(n.lo, n.hi),
capitalMax: n.hi,
hold: d ? d + "d hold" : h + " steps",
detail: (p ? p + " gas/action · " : "") + h + " steps"
};
return c[e.slug] = v, v;
}
function ne(e, t) {
return "rank" === t ? e.rank : "name" === t ? e.name.toLowerCase() : "tvl" === t ? e.tvl_usd : "momentum" === t ? e.valuation.momentum.relative_pct : "signal" === t ? e.launch_signal.score_0_100 : "farm" === t ? ae(e).capitalMax : e.implied_value_usd;
}
function le() {
var e = new URLSearchParams(window.location.search), t = window.location.hash.replace(/^#/, "");
t && new URLSearchParams(t).forEach(function(t, a) {
e.set(a, t);
});
var a = e.get("view");
s.view = "ledger" === a ? "ledger" : "peers" === a ? "peers" : "board", s.q = e.get("q") || "",
s.category = v.indexOf(e.get("category")) >= 0 ? e.get("category") : "all", s.chain = m.indexOf(e.get("chain")) >= 0 ? e.get("chain") : "all",
s.watchlist = "watchlist" === e.get("filter");
var n = e.get("momentum");
s.momentum = "positive" === n || "negative" === n ? n : "all";
var l = e.get("signal");
s.signal = r[l] ? l : "all";
var c = e.get("sort");
s.sort = i[c] ? c : "rank";
var d = parseInt(e.get("dir"), 10);
s.dir = 1 === d || -1 === d ? d : "rank" === s.sort || "name" === s.sort ? 1 : -1,
s.detail = e.get("detail") || null;
var u = e.get("disposition");
s.disposition = o[u] ? u : "all";
var p = e.get("reason");
s.reason = p && g.indexOf(p) >= 0 ? p : "all";
}
function se() {
var e = new URLSearchParams;
"board" !== s.view && e.set("view", "ledger" === s.view ? "ledger" : "peers"), s.q && e.set("q", s.q),
"all" !== s.category && e.set("category", s.category), "all" !== s.chain && e.set("chain", s.chain),
s.watchlist && e.set("filter", "watchlist"), "all" !== s.momentum && e.set("momentum", s.momentum),
"all" !== s.signal && e.set("signal", s.signal), "rank" === s.sort && 1 === s.dir || (e.set("sort", s.sort),
e.set("dir", String(s.dir))), "all" !== s.disposition && e.set("disposition", s.disposition),
"all" !== s.reason && e.set("reason", s.reason), s.detail && e.set("detail", s.detail);
var t = e.toString(), a = window.location.pathname + window.location.search + (t ? "#" + t : "");
window.history.replaceState(null, "", a);
}
function ie(e, t, a) {
return J("div", {
class: "field"
}, J("label", {
for: a,
text: e
}), t);
}
function oe(e) {
var t = J("input", {
type: "search",
id: "q",
value: s.q,
placeholder: e,
"aria-label": e,
autocomplete: "off",
spellcheck: "false"
});
return t.addEventListener("input", function() {
s.q = t.value, se(), ye();
}), t;
}
function re(e, t, a, n, l) {
var s = J("select", {
id: e,
"aria-label": t
}, a.map(function(e) {
return J("option", {
value: e.value,
text: e.label
});
}));
return s.value = n, s.addEventListener("change", function() {
l(s.value), se(), ye();
}), s;
}
function ce(e, t) {
return J("button", {
class: "ghost",
type: "button",
text: e,
onclick: t
});
}
function de(e, t, a, n) {
return J("div", {
class: "card" + (n ? " " + n : "")
}, J("div", {
class: "card-label",
text: e
}), J("div", {
class: "card-value",
text: t
}), J("div", {
class: "card-sub"
}, a));
}
function ue() {
l.tabs.textContent = "", [ [ "board", "Board" ], [ "peers", "Peers" ], [ "ledger", "Audit" ] ].forEach(function(e) {
l.tabs.appendChild(J("button", {
type: "button",
text: e[1],
"aria-current": s.view === e[0] ? "page" : null,
onclick: function() {
var t;
t = e[0], s.view !== t && (s.view = t, s.detail && (s.detail = null, a.open && a.close()),
se(), ue(), pe(), ye());
}
}));
});
}
function pe() {
if (l.controls.textContent = "", "board" === s.view) {
l.controls.appendChild(ie("Search", oe("Name, category, chain or slug"), "q")),
l.controls.appendChild(ie("Category", re("category-filter", "Filter by category", [ {
value: "all",
label: "All categories"
} ].concat(v.map(function(e) {
return {
value: e,
label: e
};
})), s.category, function(e) {
s.category = e;
}), "category-filter")), l.controls.appendChild(ie("Chain", re("chain-filter", "Filter by chain", [ {
value: "all",
label: "All chains"
} ].concat(m.map(function(e) {
return {
value: e,
label: e
};
})), s.chain, function(e) {
s.chain = e;
}), "chain-filter")), l.controls.appendChild(ie("Signal", re("signal-filter", "Filter by launch signal band", [ {
value: "all",
label: "All signals"
}, {
value: "elevated",
label: "Elevated"
}, {
value: "moderate",
label: "Moderate"
}, {
value: "speculative",
label: "Speculative"
} ], s.signal, function(e) {
s.signal = e;
}), "signal-filter")), l.controls.appendChild(ie("Momentum", re("momentum-filter", "Filter by relative momentum", [ {
value: "all",
label: "All momentum"
}, {
value: "positive",
label: "Above median"
}, {
value: "negative",
label: "Below median"
} ], s.momentum, function(e) {
s.momentum = e;
}), "momentum-filter"));
var t = J("button", {
class: "toggle",
type: "button",
text: "Watchlist only",
"aria-pressed": s.watchlist ? "true" : "false"
});
t.addEventListener("click", function() {
s.watchlist = !s.watchlist, t.setAttribute("aria-pressed", s.watchlist ? "true" : "false"),
se(), ye();
}), l.controls.appendChild(t), l.controls.appendChild(J("span", {
class: "control-spacer"
})), l.controls.appendChild(J("span", {
class: "control-count"
}, J("b", {
text: String(e.audit.watchlist_ranked)
}), " watchlist · ", J("b", {
text: String(e.audit.early_ranked)
}), " early"));
} else "peers" === s.view ? (l.controls.appendChild(ie("Search", oe("Peer name, category, chain or slug"), "q")),
l.controls.appendChild(ce("Clear search", function() {
s.q = "", se(), pe(), ye();
})), l.controls.appendChild(J("span", {
class: "control-spacer"
})), l.controls.appendChild(J("span", {
class: "control-count"
}, J("b", {
text: String(e.peers.length)
}), " fit peers · ", J("b", {
text: String(e.live.length)
}), " live token evidence rows"))) : (l.controls.appendChild(ie("Search", oe("Slug or protocol name"), "q")),
l.controls.appendChild(ie("Disposition", re("disposition-filter", "Filter by disposition", [ {
value: "all",
label: "All dispositions"
}, {
value: "ranked",
label: "Ranked candidates"
}, {
value: "token-linked-peer",
label: "Token-linked peers"
}, {
value: "excluded",
label: "Excluded rows"
} ], s.disposition, function(e) {
s.disposition = e;
}), "disposition-filter")), l.controls.appendChild(ie("Reason", re("reason-filter", "Filter by reason", [ {
value: "all",
label: "All reasons"
} ].concat(g.map(function(e) {
return {
value: e,
label: Z(e) + " (" + (f[e] || 0) + ")"
};
})), s.reason, function(e) {
s.reason = e;
}), "reason-filter")), l.controls.appendChild(ce("Clear filters", function() {
s.q = "", s.disposition = "all", s.reason = "all", se(), pe(), ye();
})), l.controls.appendChild(J("span", {
class: "control-spacer"
})), l.controls.appendChild(J("span", {
class: "control-count"
}, J("b", {
text: String(e.audit.input_rows)
}), " input rows · ", J("b", {
class: e.audit.reconciliation_ok ? "accent" : "neg",
text: e.audit.reconciliation_ok ? "reconciled" : "check failed"
}))));
}
function he() {
"board" === s.view ? (s.q = "", s.category = "all", s.chain = "all", s.watchlist = !1,
s.momentum = "all", s.signal = "all") : "peers" === s.view ? s.q = "" : (s.q = "",
s.disposition = "all", s.reason = "all"), se(), pe(), ye();
}
function ve(e, t) {
return J("span", {
class: "chip"
}, J("span", {
text: e
}), J("button", {
type: "button",
text: "×",
"aria-label": "Clear " + e,
onclick: t
}));
}
function me(e, t) {
l.filterbar.textContent = "", e.forEach(function(e) {
l.filterbar.appendChild(e);
}), e.length && l.filterbar.appendChild(J("button", {
class: "chip-clear",
type: "button",
text: "clear all",
onclick: he
})), t && l.filterbar.appendChild(t);
}
function ge(e, t, a) {
return J("span", {
class: "result-count"
}, J("b", {
text: String(e)
}), " of ", J("b", {
text: String(t)
}), " " + a + " · ", J("span", {
class: "accent",
text: (n = s.dir > 0 ? "↑" : "↓", {
rank: "rank order",
name: "protocol A–Z",
tvl: "TVL",
momentum: "7d vs median",
implied: "implied value",
signal: "launch signal",
farm: "farm capital"
}[s.sort] + ("rank" === s.sort && 1 === s.dir ? "" : " " + n))
}));
var n;
}
function fe(e, t, a) {
var n = J("th", {
scope: "col"
});
return s.sort === e && n.setAttribute("aria-sort", s.dir > 0 ? "ascending" : "descending"),
n.appendChild(J("button", {
class: "sort",
type: "button",
onclick: function() {
!function(e) {
s.sort === e ? s.dir = -s.dir : (s.sort = e, s.dir = "rank" === e || "name" === e ? 1 : -1),
se(), ye();
}(e);
}
}, t, s.sort === e ? J("span", {
class: "arrow",
"aria-hidden": "true",
text: s.dir > 0 ? "↑" : "↓"
}) : null)), a && n.appendChild(J("span", {
class: "th-sub",
text: a
})), n;
}
function be() {
var t, a = (t = s.q.trim().toLowerCase(), e.rows.filter(function(e) {
return !("all" !== s.category && e.category !== s.category || "all" !== s.chain && (e.chains || []).indexOf(s.chain) < 0 || s.watchlist && !ee(e) || "all" !== s.signal && e.launch_signal.band !== s.signal || "positive" === s.momentum && e.valuation.momentum.relative_pct <= 0 || "negative" === s.momentum && e.valuation.momentum.relative_pct >= 0 || t && [ e.name, e.slug, e.category, (e.chains || []).join(" ") ].join(" ").toLowerCase().indexOf(t) < 0);
}).sort(function(e, t) {
var a = ne(e, s.sort), n = ne(t, s.sort);
return a < n ? -s.dir : a > n ? s.dir : V(e.slug, t.slug);
})), n = [];
s.q && n.push(ve("q “" + s.q + "”", function() {
s.q = "", se(), pe(), ye();
})), "all" !== s.category && n.push(ve("category · " + s.category, function() {
s.category = "all", se(), pe(), ye();
})), "all" !== s.chain && n.push(ve("chain · " + s.chain, function() {
s.chain = "all", se(), pe(), ye();
})), s.watchlist && n.push(ve("watchlist only", function() {
s.watchlist = !1, se(), pe(), ye();
})), "all" !== s.signal && n.push(ve("signal · " + s.signal, function() {
s.signal = "all", se(), pe(), ye();
})), "all" !== s.momentum && n.push(ve("momentum · " + ("positive" === s.momentum ? "above median" : "below median"), function() {
s.momentum = "all", se(), pe(), ye();
})), me(n, ge(a.length, e.rows.length, "candidates")), l.content.textContent = "",
l.content.appendChild(function(e) {
if (!e.length) return J("div", {
class: "table-panel"
}, J("div", {
class: "empty"
}, J("h3", {
text: "No candidates match those filters"
}), J("p", {
text: "Clear one or more filters to return to the full pre-token board."
}), J("button", {
class: "button",
type: "button",
text: "Clear filters",
onclick: he
})));
var t = J("tbody");
return e.forEach(function(e) {
var a = e.valuation.momentum.relative_pct, n = ae(e), l = Math.max(.8, Math.min(50, Math.abs(a) / 40 * 50)), i = a >= 0 ? 50 : 50 - l, o = e.uncertainty.value_usd[0], r = e.uncertainty.value_usd[1], c = $(o / w * 100, 0, 100), d = $(r / w * 100, 0, 100), u = $(e.implied_value_usd / w * 100, 0, 100), p = e.launch_signal.band, h = J("tr", {
tabindex: "0",
"data-slug": e.slug,
"data-selected": s.detail === e.slug ? "true" : "false",
onclick: function() {
Ce(e.slug, !0);
},
onkeydown: function(t) {
"Enter" !== t.key && " " !== t.key || (t.preventDefault(), Ce(e.slug, !0));
}
}, J("td", {
class: "rankcell"
}, J("span", {
class: "r",
text: B(e.rank)
}), J("span", {
class: "rr",
text: e.uncertainty.rank[0] + "–" + e.uncertainty.rank[1]
})), J("td", null, J("span", {
class: "proto-name",
text: e.name,
title: e.name
}), J("div", {
class: "proto-meta"
}, ee(e) ? J("span", {
class: "tag watch",
text: "watch"
}) : null, function(e) {
return "early-radar" === Q(e);
}(e) ? J("span", {
class: "tag early",
text: "early"
}) : null, J("span", {
text: (e.category || "Other") + " · " + Y(e)
}))), J("td", {
class: "num",
text: W(e.tvl_usd),
title: H(e.tvl_usd)
}), J("td", null, J("div", {
class: "mom-line"
}, J("span", {
class: "num " + (a >= 0 ? "pos" : "neg"),
text: U(a)
}), J("span", {
class: "sub",
text: K(e.change_7d)
})), J("div", {
class: "spark",
"aria-hidden": "true"
}, J("span", {
class: "zero"
}), J("i", {
style: "left:" + i + "%;width:" + l + "%;background:" + (a >= 0 ? "var(--accent)" : "var(--warning)")
}))), J("td", null, J("div", {
class: "implied-val",
text: W(e.implied_value_usd),
title: H(e.implied_value_usd)
}), J("div", {
class: "sub",
text: "p10 " + W(o) + " · p90 " + W(r)
}), J("div", {
class: "rangebar",
"aria-hidden": "true"
}, J("i", {
style: "left:" + c + "%;width:" + Math.max(1, d - c) + "%"
}), J("b", {
style: "left:" + u + "%"
}))), J("td", null, J("div", {
class: "sig-line"
}, J("span", {
class: "score",
text: String(e.launch_signal.score_0_100)
}), J("span", {
class: "band " + p,
text: p
})), J("div", {
class: "sigbar",
"aria-hidden": "true"
}, J("i", {
class: p,
style: "width:" + e.launch_signal.score_0_100 + "%"
}))), J("td", null, J("div", {
class: "farm-line"
}, J("span", {
class: "num",
text: n.capital
}), J("span", {
class: "sub",
text: n.hold
})), J("div", {
class: "sub farm-sub",
text: n.detail
})));
t.appendChild(h);
}), J("div", {
class: "table-panel"
}, J("div", {
class: "table-wrap"
}, J("table", {
"aria-label": "Ranked pre-token candidates"
}, J("thead", null, J("tr", null, fe("rank", "Rank", "p10–p90"), fe("name", "Protocol", "category · chains"), fe("tvl", "TVL", "snapshot"), fe("momentum", "7d vs median", "relative · raw"), fe("implied", "Implied conditional value", "p10–p90 range"), fe("signal", "Launch signal", "prioritization"), fe("farm", "Farm plan", "capital · time"))), t)));
}(a));
}
function xe(e, t) {
return !t || [ e.name, e.slug, e.category, (e.chains || []).join(" ") ].join(" ").toLowerCase().indexOf(t) >= 0;
}
function we(e) {
return J("div", {
class: "empty"
}, J("p", {
text: e
}));
}
function ye() {
var t, a, n, i, o;
"peers" === s.view ? (n = s.q.trim().toLowerCase(), i = e.peers.filter(function(e) {
return xe(e, n);
}).sort(function(e, t) {
return t.tvl_usd - e.tvl_usd;
}), o = e.live.filter(function(e) {
return xe(e, n);
}).sort(function(e, t) {
return t.tvl_usd - e.tvl_usd;
}), me(s.q ? [ ve("q “" + s.q + "”", function() {
s.q = "", se(), pe(), ye();
}) ] : [], ge(i.length + o.length, e.peers.length + e.live.length, "peer / evidence rows")),
l.content.textContent = "", l.content.appendChild(J("div", {
class: "view-intro"
}, J("div", null, J("div", {
class: "view-title",
text: "Token-linked peers and benchmarks"
}), J("div", {
class: "view-note",
text: "These protocols already have a token or usable market-cap evidence. They calibrate the peer curve and are never mixed into ranked pre-token candidates."
})), J("div", {
class: "pill-row"
}, J("span", {
class: "pill"
}, "fit peers ", J("b", {
text: String(e.peers.length)
})), J("span", {
class: "pill"
}, "live evidence ", J("b", {
text: String(e.live.length)
}))))), l.content.appendChild((a = (t = i).length ? function(e) {
var t = J("tbody");
return e.forEach(function(e) {
var a = e.residual_log10;
t.appendChild(J("tr", {
style: "cursor:default"
}, J("td", null, J("span", {
class: "proto-name",
text: e.name
}), J("div", {
class: "proto-meta",
text: (e.category || "Other") + " · " + Y(e)
})), J("td", {
class: "num",
text: W(e.tvl_usd),
title: H(e.tvl_usd)
}), J("td", {
class: "num",
text: W(e.mcap_usd),
title: H(e.mcap_usd)
}), J("td", {
class: "num",
text: e.ratio.toFixed(2) + "×"
}), J("td", {
class: "num " + (a >= 0 ? "pos" : "neg"),
text: (a >= 0 ? "+" : "") + a.toFixed(3)
}), J("td", {
class: "num",
text: e.weight.toFixed(2)
})));
}), J("div", {
class: "table-wrap"
}, J("table", {
"aria-label": "Token-linked peer curve calibration set"
}, J("thead", null, J("tr", null, J("th", {
class: "col-peer-name",
scope: "col",
text: "Peer"
}), J("th", {
class: "col-peer-tvl",
scope: "col",
text: "TVL"
}), J("th", {
class: "col-peer-tvl",
scope: "col",
text: "Market cap"
}), J("th", {
class: "col-peer-ratio",
scope: "col",
text: "Mkt / TVL"
}), J("th", {
class: "col-peer-resid",
scope: "col",
text: "Residual log10"
}), J("th", {
class: "col-peer-resid",
scope: "col",
text: "Weight"
}))), t));
}(t) : we("No fit peers match the search."), J("section", {
class: "table-panel"
}, J("div", {
class: "section-head"
}, J("h3", {
text: "Peer curve calibration set"
}), J("span", {
text: t.length + " peers · robust Huber fit"
})), a))), l.content.appendChild(function(e) {
var t = e.length ? function(e) {
var t = J("tbody");
return e.forEach(function(e) {
var a = e.change_7d;
t.appendChild(J("tr", {
style: "cursor:default"
}, J("td", null, J("span", {
class: "proto-name",
text: e.name
}), J("div", {
class: "proto-meta"
}, J("span", {
class: "tag watch",
text: "live"
}), J("span", {
text: (e.category || "Other") + " · " + Y(e)
}))), J("td", {
class: "num",
text: W(e.tvl_usd),
title: H(e.tvl_usd)
}), J("td", {
class: "num " + (null !== a && a >= 0 ? "pos" : "neg"),
text: K(a)
}), J("td", {
class: "num",
text: W(e.mcap_usd),
title: H(e.mcap_usd)
})));
}), J("div", {
class: "table-wrap"
}, J("table", {
"aria-label": "Live token evidence rows"
}, J("thead", null, J("tr", null, J("th", {
class: "col-peer-name",
scope: "col",
text: "Protocol"
}), J("th", {
class: "col-peer-tvl",
scope: "col",
text: "TVL"
}), J("th", {
class: "col-peer-ratio",
scope: "col",
text: "7d"
}), J("th", {
class: "col-peer-tvl",
scope: "col",
text: "Market cap"
}))), t));
}(e) : we("No live token rows match the search.");
return J("section", {
class: "table-panel"
}, J("div", {
class: "section-head"
}, J("h3", {
text: "Live token evidence — set aside from ranking"
}), J("span", {
text: e.length + " token-linked rows"
})), t);
}(o))) : "ledger" === s.view ? function() {
var t = s.q.trim().toLowerCase(), a = e.audit.ledger.filter(function(e) {
if ("all" !== s.disposition && e.disposition !== s.disposition) return !1;
if ("all" !== s.reason && e.reason !== s.reason) return !1;
if (t) {
var a = u[e.slug];
if ([ e.slug, a ? a.name : "", e.reason ].join(" ").toLowerCase().indexOf(t) < 0) return !1;
}
return !0;
}), n = [];
s.q && n.push(ve("q “" + s.q + "”", function() {
s.q = "", se(), pe(), ye();
})), "all" !== s.disposition && n.push(ve("disposition · " + G(s.disposition), function() {
s.disposition = "all", se(), pe(), ye();
})), "all" !== s.reason && n.push(ve("reason · " + Z(s.reason), function() {
s.reason = "all", se(), pe(), ye();
})), me(n, ge(a.length, e.audit.input_rows, "input rows")), l.content.textContent = "",
l.content.appendChild(J("div", {
class: "view-intro"
}, J("div", null, J("div", {
class: "view-title",
text: "Audit ledger — all input rows accounted for"
}), J("div", {
class: "view-note",
text: "Every input protocol has exactly one disposition. Ranked candidates, token-linked peers and excluded derivative / custody / versioned rows are mutually exclusive; the counts reconcile to the snapshot."
})), J("div", {
class: "pill-row"
}, J("span", {
class: "pill"
}, "reconciliation ", J("b", {
class: e.audit.reconciliation_ok ? "accent" : "neg",
text: e.audit.reconciliation_ok ? "OK" : "FAILED"
})), J("span", {
class: "pill"
}, "sha ", J("b", {
text: O + "…"
})))));
var i = J("div", {
class: "ledger-reasons",
"aria-label": "Filter by reason"
}, J("button", {
class: "reason-chip",
type: "button",
"aria-pressed": "all" === s.reason ? "true" : "false",
onclick: function() {
s.reason = "all", se(), pe(), ye();
}
}, "all reasons ", J("b", {
text: String(e.audit.input_rows)
})), g.map(function(e) {
return J("button", {
class: "reason-chip",
type: "button",
"aria-pressed": s.reason === e ? "true" : "false",
onclick: function() {
s.reason = s.reason === e ? "all" : e, se(), pe(), ye();
}
}, Z(e) + " ", J("b", {
text: String(f[e] || 0)
}));
})), o = J("tbody");
a.length ? a.forEach(function(e) {
var t = u[e.slug], a = p[e.slug] || h[e.slug], n = Boolean(t), l = J("tr", {
"data-slug": e.slug,
"data-selected": s.detail === e.slug ? "true" : "false",
style: n ? null : "cursor:default",
tabindex: n ? "0" : null,
onclick: n ? function() {
Ce(e.slug, !0);
} : null,
onkeydown: n ? function(t) {
"Enter" !== t.key && " " !== t.key || (t.preventDefault(), Ce(e.slug, !0));
} : null
}, J("td", null, J("span", {
class: "proto-name",
text: t ? t.name : e.slug
}), J("div", {
class: "proto-meta",
text: t ? e.slug : a ? (a.category || "Other") + " · " + Y(a) : e.slug
})), J("td", {
class: "num",
text: t ? String(t.rank) : "—"
}), J("td", null, J("span", {
class: "disposition " + ("ranked" === e.disposition ? "ranked" : "excluded" === e.disposition ? "excluded" : "peer"),
text: G(e.disposition)
})), J("td", null, J("span", {
class: "reason-text",
text: Z(e.reason),
title: e.reason
})));
o.appendChild(l);
}) : o.appendChild(J("tr", {
style: "cursor:default"
}, J("td", {
colspan: "4"
}, we("No audit rows match those filters."))));
var r = J("div", {
class: "table-wrap"
}, J("table", {
"aria-label": "Audit ledger of every input row"
}, J("thead", null, J("tr", null, J("th", {
class: "col-ledger-slug",
scope: "col",
text: "Input row"
}), J("th", {
class: "col-rank",
scope: "col",
text: "Rank"
}), J("th", {
class: "col-peer-resid",
scope: "col",
text: "Disposition"
}), J("th", {
scope: "col",
text: "Reason"
}))), o));
l.content.appendChild(J("section", {
class: "table-panel"
}, J("div", {
class: "section-head"
}, J("h3", {
text: "Disposition ledger"
}), J("span", {
text: a.length + " of " + e.audit.input_rows + " input rows"
})), i, r));
}() : be(), ke();
}
function ke() {
Array.prototype.forEach.call(document.querySelectorAll("tr[data-slug]"), function(e) {
e.setAttribute("data-selected", e.getAttribute("data-slug") === s.detail ? "true" : "false");
});
}
function _e(e) {
e && !e.open && ("function" == typeof e.showModal ? e.showModal() : e.setAttribute("open", ""));
}
function Ce(e, t) {
var n = u[e];
n && (s.detail = e, t && se(), Le(n), ke(), _e(a));
}
function Se(e, t) {
return J("section", {
class: "section"
}, J("h3", {
text: e
}), t);
}
function Me(e, t, a) {
return J("div", {
class: "rowline"
}, J("span", {
text: e
}), J("b", {
class: a || "",
text: t
}));
}
function Ee(e, t, a, n) {
return J("div", {
class: "kpi"
}, J("div", {
class: "kpi-k",
text: e
}), J("div", {
class: "kpi-v " + (n || ""),
text: t
}), J("div", {
class: "kpi-s",
text: a || ""
}));
}
function Le(t) {
var n = t.valuation, l = n.peer_curve, s = n.category_offset, i = n.momentum, o = n.maturity, r = t.launch_signal, c = t.uncertainty, d = s.evidence || [];
a.textContent = "";
var u = J("div", {
class: "sheet-inner"
}, J("div", {
class: "sheet-head"
}, J("div", null, J("div", {
class: "eyebrow"
}, J("span", null, "Rank ", J("b", {
text: B(t.rank) + " / " + e.board_size
})), J("span", null, "bootstrap rank ", J("b", {
text: c.rank[0] + "–" + c.rank[1]
}))), J("h2", {
class: "sheet-title",
id: "detail-title",
text: t.name
}), J("div", {
class: "sheet-meta",
text: (t.category || "Other") + " · " + (t.chains || []).join(", ")
})), J("button", {
class: "sheet-close",
type: "button",
text: "Close",
onclick: function() {
a.close();
}
})), J("div", {
class: "detail-grid"
}, Ee("TVL", W(t.tvl_usd), X(t.age_days) + " since listing"), Ee("7d vs median", U(i.relative_pct), "raw " + K(i.raw_change_7d), i.relative_pct >= 0 ? "pos" : "neg"), Ee("Implied conditional value", W(t.implied_value_usd), W(c.value_usd[0]) + "–" + W(c.value_usd[1]) + " p10–p90"), Ee("Launch signal", r.score_0_100 + "/100", r.band + " · prioritization only", "elevated" === r.band ? "pos" : "speculative" === r.band ? "neg" : "")), Se("Valuation trace", J("div", null, J("p", {
class: "note",
text: "The peer curve predicts a market cap from TVL; the category offset is inside the base value; momentum and maturity then scale it. This is a conditional launch value, not an odds-adjusted expectation."
}), J("div", {
class: "rows",
style: "margin-top:7px"
}, Me("log10(TVL)", D(l.tvl_log10, 4)), Me("Curve prediction log10(mcap)", D(l.predicted_log10_mcap, 4)), Me("Category offset", D(s.offset_log10, 4) + " (" + D(s.factor, 3) + "×)"), Me("Base value after category", W(n.base_value_usd)), Me("Momentum multiplier", "×" + D(i.multiplier, 6)), Me("Maturity multiplier", "×" + D(o.multiplier, 6)), Me("Combined multiplier", "×" + D(n.combined_multiplier, 6)), Me("Implied conditional value", W(t.implied_value_usd))), J("div", {
class: "formula",
text: n.formula
}), J("p", {
class: "note",
text: t.implied_value_kind + ": value if a token launched with current TVL; not multiplied by any launch probability."
}))), Se("Category offset evidence", J("div", null, J("p", {
class: "note",
text: "Per-category peer residuals are blended with economically adjacent categories and shrunk toward zero by effective sample size, then clamped to ±0.6 log10. This row uses an offset of " + D(s.offset_log10, 4) + " (" + D(s.factor, 3) + "×) with effective n " + D(s.effective_n, 2) + "."
}), d.length ? J("table", {
class: "evidence"
}, J("thead", null, J("tr", null, J("th", {
text: "Category"
}), J("th", {
text: "Relation"
}), J("th", {
text: "n"
}), J("th", {
text: "Residual"
}), J("th", {
text: "Weight"
}))), J("tbody", null, d.map(function(e) {
return J("tr", null, J("td", {
text: e.category
}), J("td", {
text: e.relation
}), J("td", {
text: D(e.effective_n, 2)
}), J("td", {
class: e.residual_log10 >= 0 ? "pos" : "neg",
text: (e.residual_log10 >= 0 ? "+" : "") + D(e.residual_log10, 4)
}), J("td", {
text: D(e.weight, 2)
}));
}))) : J("p", {
class: "note",
text: "No direct or adjacent category evidence; the offset is shrunk to zero."
}))), Se("Relative momentum and maturity", J("div", {
class: "rows"
}, Me("Raw 7d change", K(i.raw_change_7d), i.raw_change_7d >= 0 ? "pos" : "neg"), Me("Snapshot median 7d", K(i.snapshot_median_change_7d)), Me("Relative to median", U(i.relative_pct), i.relative_pct >= 0 ? "pos" : "neg"), Me("Winsorized relative", U(i.winsorized_pct)), Me("Winsor bounds", U(i.winsorize_low_pct) + " … " + U(i.winsorize_high_pct)), Me("Momentum multiplier", "×" + D(i.multiplier, 6)), Me("Age since listing", X(o.age_days)), Me("Maturity multiplier", "×" + D(o.multiplier, 6)), J("p", {
class: "note",
text: i.note + ". " + o.note + "."
}))), Se("Bootstrap uncertainty", J("div", null, J("div", {
class: "rows"
}, Me("Value interval", W(c.value_usd[0]) + " – " + W(c.value_usd[1])), Me("Rank interval", "#" + c.rank[0] + " – #" + c.rank[1]), Me("Confidence", c.confidence), Me("Method", c.method)), J("p", {
class: "note",
text: "Deterministic bootstrap: " + e.model_spec.uncertainty.resamples + " resamples, seed " + e.model_spec.uncertainty.seed + ". The interval shows model sensitivity, not a price forecast."
}))), Se("Launch prioritization", J("div", null, J("div", {
class: "rows"
}, Me("Score", r.score_0_100 + " / 100"), Me("Band", r.band), Me("Timing", r.timing)), J("ul", {
class: "drivers"
}, (r.drivers || []).map(function(e) {
return J("li", {
text: e
});
})), J("div", {
class: "banner"
}, J("b", {
text: "Prioritization only. "
}), r.label + ". " + r.note + "."))), Se("Farm plan — numeric cost / capital and time in every step", J("div", null, J("p", {
class: "note",
text: "Every step below carries a numeric cost or capital at risk and a time estimate. No step promises an airdrop; verification and exit / approval revocation are explicit."
}), J("ol", {
class: "steps"
}, t.farm_steps.map(function(e) {
return J("li", null, function(e) {
for (var t, a = [], n = /\$[\d,]+(?:\s*[–-]\s*\$?[\d,]+)?|\b\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:minutes?|mins?|hours?|days?|weeks?|months?|years?|%)/g, l = 0; t = n.exec(e); ) t.index > l && a.push(document.createTextNode(e.slice(l, t.index))),
a.push(J("span", {
class: "step-fig",
text: t[0]
})), l = t.index + t[0].length;
return l < e.length && a.push(document.createTextNode(e.slice(l))), a;
}(e));
})))), Se("Integrity", J("div", null, J("div", {
class: "rows"
}, Me("Snapshot SHA-256", O + "…"), Me("Board rows", String(e.board_size)), Me("Input audit", e.audit.reconciliation_ok ? "reconciled" : "check failed"), Me("Model version", e.model_spec.version)), J("p", {
class: "note",
text: "Full snapshot hash: " + (e.snapshot_sha256 || "unavailable") + ". The dashboard reads the same row objects written to board.json; implied values are not recomputed in the page."
}))));
a.appendChild(u);
}
function qe() {
s.detail && u[s.detail] ? (Le(u[s.detail]), ke(), _e(a)) : (s.detail && (s.detail = null,
se()), a.open && a.close());
}
}();