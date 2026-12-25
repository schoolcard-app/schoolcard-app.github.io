window.Card = /* @__PURE__ */ (function() {
  const COL = ["#b3202a", "#1f4e9c", "#0f6b4f", "#6a2c82", "#d9480f", "#0b7a83"];
  const size = (c) => c.ori == "p" ? [638, 1016] : [1016, 638];
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  const ic = /* @__PURE__ */ new Map();
  function img(src) {
    if (!src) return Promise.resolve(null);
    if (ic.has(src)) return ic.get(src);
    const p = new Promise((r) => {
      const i = new Image();
      i.onload = () => r(i);
      i.onerror = () => r(null);
      i.src = src;
    });
    ic.set(src, p);
    if (ic.size > 4) ic.delete(ic.keys().next().value);
    return p;
  }
  const font = (w, s) => `${w} ${s}px Mukta,"Noto Sans Devanagari",sans-serif`;
  function fit(g, t, w, wt, max, min) {
    let s = max;
    for (; s > min; s -= 2) {
      g.font = font(wt, s);
      if (g.measureText(t).width <= w) break;
    }
    g.font = font(wt, s);
    return s;
  }
  function wrap(g, t, w, n) {
    const out = [];
    let l = "";
    for (const x of t.split(/\s+/)) {
      const a = l ? l + " " + x : x;
      if (l && g.measureText(a).width > w) {
        out.push(l);
        l = x;
      } else l = a;
    }
    if (l) out.push(l);
    if (out.length > n) {
      out.length = n;
      let e = out[n - 1];
      while (e && g.measureText(e + "…").width > w) e = e.slice(0, -1);
      out[n - 1] = e + "…";
    }
    return out;
  }
  function contain(g, i, x, y, w, h) {
    const k = Math.min(w / i.naturalWidth, h / i.naturalHeight), a = i.naturalWidth * k, b = i.naturalHeight * k;
    g.drawImage(i, x + (w - a) / 2, y + (h - b) / 2, a, b);
  }
  const ACC = { "#b3202a": "#ffc145", "#1f4e9c": "#39c0ed", "#0f6b4f": "#b5d948", "#6a2c82": "#ff7ab8", "#d9480f": "#ffd23f", "#0b7a83": "#ff9a76" }, acc = (c) => ACC[c.col] || "#ffc145";
  const mix = (h, k) => {
    const n = parseInt(h.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
    return "#" + [n >> 16, n >> 8 & 255, n & 255].map((v) => Math.round(v + (t - v) * a).toString(16).padStart(2, "0")).join("");
  };
  const grad = (g, c, x, y, w, h) => {
    const q = g.createLinearGradient(x, y, x + w, y + h);
    q.addColorStop(0, mix(c.col, -0.28));
    q.addColorStop(1, mix(c.col, 0.16));
    return q;
  };
  const poly = (g, f, col) => {
    g.beginPath();
    f(g);
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };
  function photo(g, s, i, x, y, w, h, r, bc, bw) {
    var _a, _b;
    const p = () => {
      g.beginPath();
      rr(g, x, y, w, h, r);
    };
    g.save();
    p();
    g.clip();
    g.fillStyle = "#dcebf5";
    g.fillRect(x, y, w, h);
    if (i) {
      const k = Math.max(w / i.naturalWidth, h / i.naturalHeight) * (s.z || 1), a = i.naturalWidth * k, b = i.naturalHeight * k;
      g.drawImage(i, x - (a - w) * ((_a = s.x) != null ? _a : 0.5), y - (b - h) * ((_b = s.y) != null ? _b : 0.35), a, b);
    } else {
      g.fillStyle = "#8fb0c6";
      g.beginPath();
      g.arc(x + w / 2, y + h * 0.4, w * 0.21, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(x + w / 2, y + h * 1.02, w * 0.42, h * 0.36, 0, 0, 7);
      g.fill();
    }
    g.restore();
    p();
    g.strokeStyle = bc;
    g.lineWidth = bw;
    g.stroke();
  }
  function logoAt(g, i, cx, cy, r) {
    if (!i) return;
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(cx, cy, r + 5, 0, 7);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.clip();
    contain(g, i, cx - r, cy - r, 2 * r, 2 * r);
    g.restore();
  }
  function head(g, c, x, w, y, col, col2, max = 50) {
    const m = x + w / 2;
    g.textAlign = "center";
    g.fillStyle = col;
    const nar = w < 560;
    let z = nar ? Math.min(max, 42) : max, ls = [c.sname];
    if (nar) {
      for (; z > 24; z -= 2) {
        g.font = font(800, z);
        ls = wrap(g, c.sname, w, 9);
        if (ls.length < 3 && ls.every((l) => g.measureText(l).width <= w)) break;
      }
      g.font = font(800, z);
      ls = wrap(g, c.sname, w, 2);
    } else z = fit(g, c.sname, w, 800, max, 24);
    ls.forEach((l, i) => g.fillText(l, m, y + i * (z + 4)));
    const e = y + (ls.length - 1) * (z + 4) + (nar ? 38 : 44), a = [c.saddr, !nar && c.udise && "UDISE " + c.udise].filter(Boolean).join("  |  ");
    g.fillStyle = col2;
    fit(g, a, w, 400, nar ? 26 : 29, 16);
    g.fillText(a, m, e);
  }
  function info(g, s, c, x, y, rw, lh, ly, o = {}) {
    const rows = [!o.nocls && ["इयत्ता", klass(s)], ["हजेरी क्र.", s.roll], ["जन्मदिनांक", s.dob], ["मोबाईल", s.mob], ["रक्तगट", s.blood]].filter((r) => r && r[1]), sx = x + rw - 206;
    g.textAlign = "left";
    let n = 0;
    const lab = (k) => {
      if (o.stripe && n++ % 2 == 0) {
        g.fillStyle = mix(c.col, 0.9);
        g.beginPath();
        rr(g, x - 12, y - 32, rw + 18, lh, 8);
        g.fill();
      }
      g.font = font(400, 29);
      g.fillStyle = o.lab || "#4a5a68";
      g.fillText(k, x, y);
    };
    for (const [k, v] of rows) {
      lab(k);
      g.fillStyle = "#17202a";
      fit(g, v, rw - 160, 600, 32, 18);
      g.fillText(v, x + 158, y);
      y += lh;
    }
    if (s.addr) {
      g.font = font(400, 29);
      g.fillStyle = o.lab || "#4a5a68";
      g.fillText("पत्ता", x, y);
      g.fillStyle = "#17202a";
      const wd = (i) => y + i * 34 > ly - 92 ? sx - x - 170 : rw - 160;
      let z = 27, l1, l2;
      for (; ; z--) {
        g.font = font(400, z);
        l1 = wrap(g, s.addr, wd(0), 99)[0];
        const rest = s.addr.slice(l1.length).trim();
        l2 = rest ? wrap(g, rest, wd(1), 1)[0] : "";
        if (z <= 20 || !l2.endsWith("…")) break;
      }
      g.fillText(l1, x + 158, y);
      if (l2) g.fillText(l2, x + 158, y + 34);
    }
  }
  function signAt(g, c, i, x, y) {
    if (i) {
      g.save();
      g.globalCompositeOperation = "multiply";
      contain(g, i, x, y - 90, 206, 62);
      g.restore();
    }
    g.textAlign = "center";
    g.fillStyle = "#17202a";
    fit(g, c.auth || "", 206, 600, 25, 15);
    g.fillText(c.auth || "", x + 103, y);
  }
  const klass = (s) => [s.cls, s.div].filter(Boolean).join(" - "), title = (c) => "विद्यार्थी ओळखपत्र  " + (c.year || "");
  function who(g, s, x, y, w, ctr, col = "#17202a") {
    g.fillStyle = col;
    g.textAlign = ctr ? "center" : "left";
    fit(g, s.name || "", w, 800, ctr ? 44 : 48, 22);
    g.fillText(s.name || "", ctr ? x + w / 2 : x, y);
  }
  function pill(g, t, cx, y, h, bg, fg, max) {
    g.font = font(800, h * 0.62);
    const w = Math.min(max, g.measureText(t).width + 46);
    g.fillStyle = bg;
    g.beginPath();
    rr(g, cx - w / 2, y, w, h, h / 2);
    g.fill();
    g.fillStyle = fg;
    g.textAlign = "center";
    fit(g, t, w - 24, 800, h * 0.62, 14);
    g.fillText(t, cx, y + h * 0.72);
  }
  const DS = {
    1: ["क्लासिक", (g, s, c, W, H, P, ph, lo, si) => {
      const hh = P ? 168 : 142;
      g.fillStyle = c.col;
      g.fillRect(0, 0, W, hh);
      g.fillRect(0, H - 46, W, 46);
      const r = (hh - 40) / 2, lx = lo ? r * 2 + 44 : 26;
      logoAt(g, lo, 22 + r, hh / 2, r);
      head(g, c, lx, W - lx - 24, P ? 54 : 66, "#fff", "#fff");
      g.fillStyle = "#fff";
      g.font = font(600, 27);
      g.textAlign = "center";
      g.fillText(title(c), W / 2, H - 14);
      if (P) {
        photo(g, s, ph, 207, 188, 224, 288, 0, c.col, 5);
        who(g, s, 22, 532, W - 44, 1);
        info(g, s, c, 40, 582, W - 76, 42, H - 60);
      } else {
        photo(g, s, ph, 28, 172, 256, 329, 0, c.col, 5);
        who(g, s, 314, 212, 676);
        info(g, s, c, 314, 262, 676, 44, H - 60);
      }
      signAt(g, c, si, P ? W - 242 : W - 232, H - 60);
    }],
    2: ["लाट", (g, s, c, W, H, P, ph, lo, si) => {
      const a = acc(c), wave = (b2, d, col) => poly(g, (q) => {
        q.moveTo(0, 0);
        q.lineTo(W, 0);
        q.lineTo(W, b2 - d);
        q.bezierCurveTo(W * 0.68, b2 + d * 1.1, W * 0.36, b2 - d * 1.5, 0, b2 + d * 0.5);
      }, col), foot = (b2, d, col) => poly(g, (q) => {
        q.moveTo(0, H);
        q.lineTo(W, H);
        q.lineTo(W, H - b2 + d);
        q.bezierCurveTo(W * 0.66, H - b2 - d, W * 0.34, H - b2 + d * 1.6, 0, H - b2 - d * 0.6);
      }, col);
      const b = P ? 318 : 158;
      wave(b + 18, P ? 46 : 26, a);
      wave(b, P ? 46 : 26, grad(g, c, 0, 0, W, b));
      foot(66, 12, a);
      foot(54, 12, grad(g, c, 0, H - 60, W, 60));
      const r = P ? 46 : 50, lx = lo ? r * 2 + 48 : 28;
      logoAt(g, lo, 26 + r, P ? 74 : 68, r);
      head(g, c, lx, W - lx - 28, P ? 60 : 62, "#fff", "#fff");
      g.fillStyle = "#fff";
      g.font = font(600, 25);
      g.textAlign = "center";
      g.fillText(title(c), W / 2, H - 13);
      if (P) {
        photo(g, s, ph, 189, 196, 260, 260, 130, "#fff", 12);
        g.beginPath();
        g.arc(319, 326, 139, 0, 7);
        g.strokeStyle = a;
        g.lineWidth = 6;
        g.stroke();
        who(g, s, 22, 520, W - 44, 1, c.col);
        info(g, s, c, 40, 570, W - 76, 41, H - 82);
      } else {
        photo(g, s, ph, 42, 214, 264, 264, 132, "#fff", 12);
        g.beginPath();
        g.arc(174, 346, 141, 0, 7);
        g.strokeStyle = a;
        g.lineWidth = 6;
        g.stroke();
        who(g, s, 344, 234, 646, 0, c.col);
        info(g, s, c, 344, 282, 646, 42, H - 82);
      }
      signAt(g, c, si, P ? W - 242 : W - 232, H - 82);
    }],
    3: ["रंगपट्टी", (g, s, c, W, H, P, ph, lo, si) => {
      const a = acc(c);
      if (P) {
        poly(g, (q) => {
          q.moveTo(0, 0);
          q.lineTo(W, 0);
          q.lineTo(W, 352);
          q.lineTo(0, 452);
        }, a);
        poly(g, (q) => {
          q.moveTo(0, 0);
          q.lineTo(W, 0);
          q.lineTo(W, 328);
          q.lineTo(0, 428);
        }, grad(g, c, 0, 0, W, 430));
        const lx = lo ? 136 : 28;
        logoAt(g, lo, 74, 76, 46);
        head(g, c, lx, W - lx - 28, 58, "#fff", "#fff");
        photo(g, s, ph, 205, 184, 228, 294, 26, "#fff", 12);
        who(g, s, 22, 538, W - 44, 1, c.col);
        pill(g, "इयत्ता " + klass(s), W / 2, 558, 46, a, "#17202a", 400);
        info(g, s, c, 40, 652, W - 76, 42, H - 74, { nocls: 1 });
        g.fillStyle = c.col;
        g.fillRect(0, H - 44, W, 44);
        g.fillStyle = "#fff";
        g.font = font(600, 26);
        g.textAlign = "center";
        g.fillText(title(c), W / 2, H - 13);
        signAt(g, c, si, W - 242, H - 60);
      } else {
        g.fillStyle = a;
        g.fillRect(0, 0, 312, H);
        g.fillStyle = grad(g, c, 0, 0, 300, H);
        g.fillRect(0, 0, 300, H);
        g.fillStyle = "#ffffff1f";
        g.beginPath();
        g.arc(20, H - 10, 150, 0, 7);
        g.arc(300, 20, 110, 0, 7);
        g.save();
        g.clip();
        g.fillRect(0, 0, 300, H);
        g.restore();
        const y = lo ? 132 : 92;
        logoAt(g, lo, 150, 66, 46);
        photo(g, s, ph, 38, y, 224, 288, 24, "#fff", 10);
        pill(g, "इयत्ता " + klass(s), 150, y + 314, 50, a, "#17202a", 264);
        head(g, c, 336, 656, 62, c.col, "#4a5a68", 46);
        g.fillStyle = a;
        g.fillRect(336, 124, 656, 6);
        pill(g, title(c), 664, 146, 40, mix(c.col, 0.88), c.col, 520);
        who(g, s, 342, 242, 646);
        info(g, s, c, 342, 294, 646, 45, H - 26, { nocls: 1 });
        signAt(g, c, si, W - 236, H - 26);
      }
    }],
    4: ["फ्रेम", (g, s, c, W, H, P, ph, lo, si) => {
      const a = acc(c), t = P ? 172 : 138;
      g.fillStyle = grad(g, c, 0, 0, W, H);
      g.fillRect(0, 0, W, H);
      for (const [x, y, r2, o] of [[W - 30, 20, 130, "55"], [30, H - 20, 120, "66"], [W * 0.3, -20, 90, "33"], [W - 10, H - 90, 80, "44"]]) {
        g.fillStyle = a + o;
        g.beginPath();
        g.arc(x, y, r2, 0, 7);
        g.fill();
      }
      g.fillStyle = "#fff";
      g.beginPath();
      rr(g, 22, t, W - 44, H - t - 56, 30);
      g.fill();
      const r = P ? 46 : 48, lx = lo ? r * 2 + 50 : 30;
      logoAt(g, lo, 28 + r, t / 2, r);
      head(g, c, lx, W - lx - 30, P ? 60 : 64, "#fff", "#fff");
      g.fillStyle = "#fff";
      g.font = font(600, 27);
      g.textAlign = "center";
      g.fillText(title(c), W / 2, H - 18);
      if (P) {
        photo(g, s, ph, 207, 196, 224, 276, 30, a, 9);
        who(g, s, 40, 526, W - 80, 1, c.col);
        info(g, s, c, 52, 580, W - 108, 44, H - 72, { stripe: 1 });
      } else {
        photo(g, s, ph, 46, 164, 250, 322, 30, a, 9);
        who(g, s, 328, 206, 640, 0, c.col);
        info(g, s, c, 328, 258, 640, 44, H - 72, { stripe: 1 });
      }
      signAt(g, c, si, W - 262, H - 72);
    }]
  };
  async function card(g, s, ox = 0, oy = 0, c) {
    const [W, H] = size(c), [ph, lo, si] = await Promise.all([img(s.src), img(c.logo), img(c.sign)]);
    g.save();
    g.translate(ox, oy);
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, H);
    g.textBaseline = "alphabetic";
    (DS[c.dsg] || DS[1])[1](g, s, c, W, H, c.ori == "p", ph, lo, si);
    g.restore();
  }
  async function show(cv, s, c, k) {
    const n = cv._n = (cv._n || 0) + 1, z = size(c), t = document.createElement("canvas");
    t.width = Math.round(z[0] * k);
    t.height = Math.round(z[1] * k);
    const g = t.getContext("2d");
    g.scale(k, k);
    await card(g, s, 0, 0, c);
    if (cv._n !== n) return;
    cv.width = t.width;
    cv.height = t.height;
    cv.getContext("2d").drawImage(t, 0, 0);
  }
  return { DS, ACC, COL, show };
})();
