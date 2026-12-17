const $ = (id) => document.getElementById(id);
document.addEventListener("keydown", (e) => {
  if (
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    document.querySelector("dialog").open ||
    !["j", "k"].includes(e.key)
  )
    return;
  let links = [...document.querySelectorAll(".row")].filter(
      (b) => b.offsetWidth,
    ),
    i = links.indexOf(document.activeElement);
  if (!links.length) return;
  links[
    i < 0
      ? e.key === "j"
        ? 0
        : links.length - 1
      : (i + (e.key === "j" ? 1 : -1) + links.length) % links.length
  ].focus();
});
function tick() {
  $("clock").textContent = new Date().toLocaleTimeString("en-GB", {
    timeZone: "Asia/Dubai",
    hour: "2-digit",
    minute: "2-digit",
  });
  $("debug").textContent =
    "Cyberpsych0s1s / debug\nseed 847\nviewport " +
    innerWidth +
    " × " +
    innerHeight +
    "\nF3 to close";
}
tick();
setInterval(tick, 500);
$("debug").onclick = () => {
  $("debug").hidden = !$("debug").hidden;
};
$("debug").onclick = $("debug").onclick;
onkeydown = (e) => {
  if (e.key === "F3") {
    e.preventDefault();
    $("debug").click();
  }
};
const ctx = $("eye")?.getContext("2d"),
  motion = matchMedia("(prefers-reduced-motion: reduce)");
let value = 50,
  openEye = 1,
  mode = 0,
  pose = 0;
function renderEye() {
  const img = ctx.createImageData(480, 286),
    d = img.data;
  let seed = 347;
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 480; i++) {
    let x = i - 240,
      u = x / 214,
      f = Math.max(0, 1 - u * u),
      m = 150 + 9 * u,
      top = m - 98 * f * openEye,
      low = m + 73 * f * openEye;
    for (let j = 0; j < 286; j++) {
      let fuzz = rnd() * 6 - 3,
        y = j + fuzz,
        dx = x - (value - 50) * 2.36,
        dy = y - 136 + (mode === 3 ? 28 : mode === 4 ? -33 : 0) * pose,
        r = Math.hypot(dx, dy),
        a = Math.atan2(dy, dx),
        tone = 1;
      if (Math.abs(u) < 1) {
        if (y >= top && y <= low) {
          tone =
            1.04 -
            0.44 * Math.pow(Math.abs(u), 3) -
            0.55 * Math.exp(-(y - top) / 16) -
            0.24 * Math.exp((y - low) / 7);
          if (r < 85) {
            let streak =
              Math.sin(a * 137 + Math.sin(a * 22) * 3 + r * 0.04) +
              Math.cos(a * 89 - r * 0.06) +
              Math.sin(a * 51 + r * 0.11);
            tone =
              0.38 +
              0.105 * streak -
              0.38 * Math.pow(r / 85, 7) +
              0.08 * Math.sin(r / 3);
            if (
              r <
              40 +
                (mode === 5 ? 26 : mode === 6 ? -21 : 0) * pose +
                Math.sin(a * 31) * 2
            )
              tone = -1;
            if (
              (dx + 24) ** 2 + (dy + 31) ** 2 < 155 ||
              (dx + 6) ** 2 + (dy + 42) ** 2 < 24
            )
              tone = 1.2;
          }
        }
        if (
          Math.abs(y - top + 2) < 2 + 9 * f ||
          Math.abs(y - low) < 1 + 2.4 * f
        )
          tone = 0;
        if (
          Math.abs(y - top + 26 * f + 4) < 2.4 * f ||
          Math.abs(y - low - 15 * f) < 1.7 * f
        )
          tone = 0.23;
        if (y < top && y > top - 24 * f)
          tone = Math.min(tone, 0.65 + (0.33 * (top - y)) / 24);
      }
      let threshold = rnd();
      if (tone < 1 && threshold > tone) {
        let k = (j * 480 + i) * 4;
        const iris = r < 84 && r > 37 && y > top && y < low;
        d[k] = iris ? 175 : 232;
        d[k + 1] = iris ? 147 : 225;
        d[k + 2] = 255;
        d[k + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.fillStyle = "#d8cafa";
  for (let side of [-1, 1])
    for (let i = 0; i < 25; i++) {
      let u = (i - 12) / 13,
        f = 1 - u * u,
        x = 240 + 214 * u,
        y = 150 + 9 * u + side * (side < 0 ? 98 : 73) * f * openEye,
        len = (side < 0 ? 41 : 19) * (0.35 + 0.65 * rnd()) * Math.sqrt(f);
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.quadraticCurveTo(
        x + 10 * u,
        y + side * len * 0.45,
        x + u * len,
        y + side * len,
      );
      ctx.lineTo(x + 4, y);
      ctx.fill();
    }
}
const eye = $("eye"),
  cluster = $("cluster");
function layer() {
  let c = document.createElement("canvas");
  c.width = 480;
  c.height = 286;
  return c;
}
if (eye) {
  const white = layer(),
    iris = layer();
  value = -200;
  renderEye();
  white.getContext("2d").drawImage(eye, 0, 0);
  value = 50;
  renderEye();
  iris.getContext("2d").drawImage(eye, 0, 0);
  let px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    size = 1,
    targetSize = 1,
    frame = 0,
    last = 0;
  function compose() {
    ctx.clearRect(0, 0, 480, 286);
    ctx.drawImage(white, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(26, 141);
    ctx.quadraticCurveTo(240, -34, 454, 159);
    ctx.quadraticCurveTo(240, 292, 26, 141);
    ctx.clip();
    ctx.translate(240 + px, 136 + py);
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, 2 * Math.PI);
    ctx.clip();
    ctx.fillStyle = "#12121d";
    ctx.fillRect(-86, -86, 172, 172);
    ctx.drawImage(iris, -240, -136);
    ctx.restore();
  }
  function step() {
    frame = 0;
    px += (tx - px) * 0.23;
    py += (ty - py) * 0.23;
    size += (targetSize - size) * 0.17;
    compose();
    if (
      Math.abs(px - tx) +
        Math.abs(py - ty) +
        Math.abs(size - targetSize) * 100 >
      0.15
    )
      frame = requestAnimationFrame(step);
  }
  function aim(x, y, k) {
    if (motion.matches) return;
    tx = x;
    ty = y;
    targetSize = k;
    if (!frame) frame = requestAnimationFrame(step);
  }
  function follow(e) {
    if (
      document.querySelector("dialog").open ||
      $("home").hidden ||
      motion.matches
    )
      return;
    const b = eye.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2;
    const dist = Math.hypot(x, y),
      r = Math.hypot(x, y, b.width * 0.55);
    last = performance.now();
    aim(
      (104 * x) / r,
      (39 * y) / r,
      0.94 + 0.2 * Math.exp((-dist / b.width) * 3),
    );
  }
  addEventListener("pointermove", follow, { passive: true });
  addEventListener("pointerdown", follow, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => aim(0, 0, 1));
  function blink(el, n = 1) {
    if (!motion.matches)
      el.animate(
        [
          { transform: "scaleY(1)" },
          { transform: "scaleY(.035)" },
          { transform: "scaleY(1)" },
        ],
        { duration: 230, iterations: n, easing: "ease-in-out" },
      );
  }
  $("ink").onclick = () => blink(eye, 2);
  function idle() {
    if (!document.hidden && !$("home").hidden && !motion.matches) {
      blink(eye, Math.random() < 0.16 ? 2 : 1);
      if (performance.now() - last > 4500) {
        aim(Math.random() * 104 - 52, Math.random() * 42 - 21, 1.06);
        setTimeout(() => {
          if (performance.now() - last > 1200) aim(0, 0, 1);
        }, 950);
      }
    }
    setTimeout(idle, 3200 + Math.random() * 5900);
  }
  compose();
  setTimeout(idle, 3900);
}
function entity(seed, target) {
  let v = parseInt(seed, 16) >>> 0;
  function rand(n) {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    return Math.floor((v / 4294967296) * n);
  }
  const pick = (a) => a[rand(a.length)],
    name =
      pick(
        "null soft dusk static stray zero lucid pale proxy moth violet ghost echo rain low sleep dead quiet human analog odd hollow lost dial".split(
          " ",
        ),
      ) +
      "." +
      pick("sys wav bin log exe jpg net tmp gif zip iso txt".split(" ")) +
      "-" +
      seed.slice(-3);
  for (let i = 0; i < 4; i++) rand(1);
  const [base, mid, peak, hot] = pick([
    ["#24204e", "#8153ed", "#d4c1ff", "#9affdc"],
    ["#102d42", "#1e86b1", "#80ffe7", "#fff9c7"],
    ["#411438", "#d82d86", "#ffaad6", "#88eafa"],
    ["#202252", "#435df3", "#99d4ff", "#ebfffb"],
    ["#143732", "#1fa086", "#bdff9a", "#efffed"],
    ["#492038", "#ed5739", "#ffd296", "#f8e5ff"],
    ["#2d2649", "#7b729e", "#eee1ff", "#fe6b98"],
  ]);
  let tau = Math.PI * 2,
    cos = Math.cos,
    sin = Math.sin,
    phase = rand(628) / 100,
    tilt = rand(628) / 100,
    spin = rand(628) / 100,
    kind = rand(6),
    n = 2 + rand(4),
    pts = [];
  function point(x, y, z, t) {
    let a = x * cos(phase) + z * sin(phase),
      b = z * cos(phase) - x * sin(phase),
      d = y * cos(tilt) + b * sin(tilt),
      depth = b * cos(tilt) - y * sin(tilt);
    pts.push([
      a * cos(spin) - d * sin(spin),
      d * cos(spin) + a * sin(spin),
      depth,
      t,
    ]);
  }
  const freq = rand(3) + 2,
    dir = rand(2) ? -1 : 1;
  for (let i = 0; i < 128; i++)
    for (let j = 0; j < 12; j++) {
      let u = (i * tau) / 128,
        v = j / 11 - 0.5,
        t = v * tau,
        f = u * n + phase,
        r = 1 + 0.42 * cos(f),
        z = 0.55 * sin(f);
      switch (kind) {
        case 0:
          point(
            (r + v * 0.39) * cos(2 * u),
            (r + v * 0.39) * sin(2 * u),
            z + 0.17 * sin(t),
            j % 4,
          );
          break;
        case 1:
          point(
            cos(u) + 0.65 * cos(f) + v * 0.7,
            sin(u) - 0.68 * sin(f),
            sin(freq * u) + v,
            j % 3,
          );
          break;
        case 2:
          point(
            (1 + v * cos(f)) * cos(u),
            (1 + v * cos(f)) * sin(u),
            v * sin(f) + 0.4 * sin(2 * u),
            i % 8,
          );
          break;
        case 3: {
          let k = i % 4,
            a = (k * tau) / 4 + Math.PI / 4 + v * phase * 0.37,
            h = (i % 32) / 31,
            q = 0.68 + 0.25 * sin(v * tau + phase);
          point(
            q * (cos(a) * (1 - h) + cos(a + tau / 4) * h) + 0.45 * cos(t),
            q * (sin(a) * (1 - h) + sin(a + tau / 4) * h),
            v * 2.6,
            i % 7,
          );
          break;
        }
        case 4:
          point(
            sin(n * u + v),
            cos((n + 1) * u + phase),
            sin(3 * u + v * 0.6),
            j % 4,
          );
          break;
        case 5:
          point(
            cos(u) * (0.35 + v) + 0.72 * sin(t),
            sin(u) * (0.35 + v) + 0.53 * cos(t),
            v * 2 + 0.23 * cos(f),
            i % 6,
          );
      }
    }
  const small = target.id === "mini" || target.id === "visitor",
    w = small ? 13 : 41,
    h = small ? 7 : 23;
  const cell = Array.from({ length: h }, () => new Float32Array(w));
  const scale =
    (w - 2) /
    2 /
    Math.max(...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1]))));
  for (let [a, b, d] of pts) {
    let x = Math.round((w - 1) / 2 + a * scale),
      y = Math.round((h - 1) / 2 + b * scale * 0.56);
    if (cell[y])
      cell[y][x] += (small ? 0.16 : 1) * Math.max(0.18, 1 + d * 0.54);
  }
  const ramp = [".", ":", "-", "+", "=", "*", "x", "%", "#", "@"];
  let lines = [];
  target.replaceChildren();
  for (let y = 0; y < h; y++) {
    let line = "";
    for (let x = 0; x < w; x++) {
      const density = cell[y][x],
        i = Math.min(9, Math.floor(Math.sqrt(density) * 2.45)),
        ch = density
          ? ramp[i]
          : !small && !rand(38)
            ? pick([".", ":", "-"])
            : " ";
      const node = document.createElement("span");
      node.textContent = ch;
      node.style.color = !density ? mid : i <= 3 ? mid : i < 8 ? peak : hot;
      target.append(node);
      line += ch;
    }
    if (y < h - 1) target.append("\n");
    lines.push(line);
  }
  return { name, peak, text: lines.join("\n") };
}
let seed;
try {
  seed = localStorage.getItem("nodePortrait");
} catch {}
if (!/^[a-f0-9]{8}$/.test(seed)) {
  let x = crypto.getRandomValues(new Uint32Array(1))[0];
  for (const ch of navigator.language +
    matchMedia("(prefers-color-scheme:dark)").matches +
    matchMedia("(pointer:coarse)").matches)
    x = Math.imul(x ^ ch.charCodeAt(0), 16777619);
  seed = (x >>> 0).toString(16).padStart(8, "0");
}
try {
  localStorage.setItem("nodePortrait", seed);
} catch {}
const selfNode = entity(seed, $("mini"));
$("handle").textContent = selfNode.name;
function modal(title, body) {
  $("project").hidden = true;
  $("title").textContent = title;
  $("profile").hidden = !!body;
  $("copy").hidden = !body;
  $("bodyText").textContent = body || "";
  document.querySelector("dialog").showModal();
}
function inspect(code) {
  const avatar = entity(code, $("face"));
  $("savePic").href =
    "data:text/plain;charset=utf-8," + encodeURIComponent(avatar.text);
  $("savePic").download = avatar.name + ".txt";
  $("copyArt").textContent = "Copy ASCII";
  $("copyArt").onclick = async () => {
    try {
      await navigator.clipboard.writeText(avatar.text);
      $("copyArt").textContent = "Copied";
    } catch {
      const r = document.createRange();
      r.selectNodeContents($("face"));
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      $("copyArt").textContent = "Press Ctrl+C";
    }
  };
  modal(avatar.name);
}
$("identity").onclick = () => inspect(seed);
$("col").onclick = () =>
  modal(
    "Colophon",
    "Set in Departure Mono by Helena Zhang. Press j or k to move between links. Each little eye belongs to another visitor. When live eyes are enabled, the site shares your avatar code while the homepage is visible. Pointer movement stays on your device.",
  );
const points = [
  [19, 14, 37],
  [91, 28, 34],
  [81, 86, 36],
  [6, 68, 33],
  [57, 0, 30],
  [42, 96, 29],
];
const guests = new Map();
function satellite(code) {
  const el = document.createElement("button"),
    cv = layer(),
    g = cv.getContext("2d"),
    preview = document.createElement("span");
  preview.id = "visitor";
  const person = entity(code, preview);
  el.className = "satellite";
  el.title = person.name;
  el.setAttribute("aria-label", "View " + person.name);
  el.onclick = () => inspect(code);
  el.append(cv);
  g.drawImage(white, 0, 0);
  g.save();
  g.beginPath();
  g.arc(240, 136, 86, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = "#10101e";
  g.fillRect(150, 46, 180, 180);
  g.globalAlpha = 0.35;
  g.drawImage(iris, 0, 0);
  g.globalAlpha = 1;
  g.font = "bold 24px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < preview.children.length; i++) {
    let glyph = preview.children[i];
    g.fillStyle = glyph.style.color;
    g.fillText(
      glyph.textContent,
      240 + ((i % 13) - 6) * 14,
      136 + (Math.floor(i / 13) - 3) * 23,
    );
  }
  g.restore();
  g.strokeStyle = person.peak;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(240, 136, 85, 0, Math.PI * 2);
  g.stroke();
  if (!motion.matches)
    cv.style.animation =
      "lid " + (5 + parseInt(code.slice(-2), 16) / 64) + "s infinite";
  cluster.append(el);
  return el;
}
let visitors = [],
  offset = 0;
function layout() {
  let visible = Array.from(
    { length: Math.min(visitors.length, points.length) },
    (_, i) => visitors[(offset + i) % visitors.length],
  );
  for (let [code, el] of guests)
    if (!visible.includes(code)) {
      el.remove();
      guests.delete(code);
    }
  visible.forEach((code, i) => {
    if (!guests.has(code)) guests.set(code, satellite(code));
    let el = guests.get(code),
      [x, y, w] = points[i];
    el.style.left = x + "%";
    el.style.top = y + "%";
    el.style.width = w + "%";
  });
}
setInterval(() => {
  if (
    visitors.length > points.length &&
    !cluster.matches(":hover,:focus-within") &&
    !document.hidden &&
    !motion.matches
  ) {
    offset++;
    layout();
  }
}, 8000);
function update(list, label) {
  visitors = list;
  offset = 0;
  layout();
  $("presence").textContent = label;
}
const endpoint = document.body.dataset.presence;
if (cluster && endpoint) {
  let stream;
  function connect() {
    if (stream || document.hidden) return;
    stream = new EventSource(endpoint + "/eyes/" + seed);
    stream.onmessage = (e) => {
      const state = JSON.parse(e.data);
      update(state.others, "● " + state.count + " online");
    };
    stream.onerror = () => update([], "reconnecting…");
  }
  function leave() {
    stream?.close();
    stream = null;
    update([], "connecting…");
  }
  document.addEventListener("visibilitychange", () =>
    document.hidden ? leave() : connect(),
  );
  addEventListener("pagehide", leave);
  addEventListener("pageshow", connect);
  connect();
}
function mountDrawing(fig, index) {
  const img = fig.querySelector("img"),
    caption = fig.querySelector("figcaption"),
    original = img.src,
    alt = img.alt,
    description = caption.textContent;
  const label = "Fig. " + String(index + 1).padStart(2, "0");
  const bar = document.createElement("nav");
  bar.className = "tools";
  bar.innerHTML =
    "<small>" +
    label +
    "</small><div><button>Original</button><button>Enlarge ↗</button></div>";
  const [toggle, expand] = bar.querySelectorAll("button"),
    paper = document.createElement("div"),
    zoom = document.createElement("button"),
    art = document.createElement("canvas");
  paper.className = "paper";
  zoom.setAttribute("aria-label", "Enlarge illustration");
  art.setAttribute("role", "img");
  const input = document.createElement("input"),
    test = document.createElement("button");
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/webp";
  input.hidden = true;
  test.className = "testArt";
  test.textContent = "Preview my drawing…";
  fig.replaceChildren(bar, paper, caption);
  paper.append(zoom);
  zoom.append(img, art);
  art.hidden = true;
  if (location.hostname === "127.0.0.1" || location.protocol === "file:")
    fig.append(input, test);
  function draw() {
    if (!img.naturalWidth) return;
    if (
      new URL(img.src).origin !== location.origin &&
      !img.src.startsWith("data:")
    ) {
      toggle.hidden = true;
      return;
    }
    let scale = Math.min(
      1,
      1800 / Math.max(img.naturalWidth, img.naturalHeight),
    );
    art.width = Math.max(1, Math.round(img.naturalWidth * scale));
    art.height = Math.max(1, Math.round(img.naturalHeight * scale));
    art.setAttribute("aria-label", img.alt);
    let ctx = art.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, art.width, art.height);
    ctx.drawImage(img, 0, 0, art.width, art.height);
    const map = ctx.getImageData(0, 0, art.width, art.height),
      d = map.data;
    for (let p = 0; p < d.length; p += 4) {
      const r = d[p],
        g = d[p + 1],
        b = d[p + 2],
        light = 0.299 * r + 0.587 * g + 0.114 * b,
        sat = Math.min(1, (Math.max(r, g, b) - Math.min(r, g, b)) / 110);
      d[p] = 232 - 68 * sat;
      d[p + 1] = 223 + 24 * sat;
      d[p + 2] = 255 - 42 * sat;
      d[p + 3] = Math.min(255, (255 - light) * 1.17 + sat * 52);
    }
    ctx.putImageData(map, 0, 0);
    img.hidden = true;
    art.hidden = false;
    toggle.textContent = "Original";
    toggle.disabled = false;
  }
  toggle.onclick = () => {
    img.hidden = !img.hidden;
    art.hidden = !img.hidden;
    toggle.textContent = img.hidden ? "Original" : "Themed";
  };
  expand.onclick = zoom.onclick = () => {
    const dialog = $("zoomDialog");
    $("zoomTitle").textContent = label;
    dialog.showModal();
    const large = (img.hidden ? art : img).cloneNode();
    large.hidden = false;
    if (img.hidden) large.getContext("2d").drawImage(art, 0, 0);
    $("expanded").replaceChildren(large);
    $("expanded").hidden = false;
  };
  img.onload = draw;
  if (img.complete) draw();
  test.onclick = () => {
    if (img.src === original) input.click();
    else {
      img.src = original;
      img.alt = alt;
      caption.textContent = description;
      input.value = "";
      test.textContent = "Preview my drawing…";
    }
  };
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    let reader = new FileReader();
    reader.onload = () => {
      img.alt = file.name;
      img.src = reader.result;
      caption.textContent = file.name + " · local preview";
      test.textContent = "Restore example";
    };
    reader.readAsDataURL(file);
  };
  img.onerror = () => {
    caption.textContent = "Could not display image. Try a PNG or JPEG.";
  };
}
$("zoomDialog").onclose = () => $("expanded").replaceChildren();
document.querySelectorAll("[data-project]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey)
      return;
    event.preventDefault();
    modal(link.querySelector("b").textContent, "project");
    $("copy").hidden = true;
    const panel = $("project");
    panel.hidden = false;
    panel.replaceChildren(link.nextElementSibling.content.cloneNode(true));
    panel.querySelectorAll("figure.drawing").forEach(mountDrawing);
    document.querySelector("dialog").scrollTop = 0;
  });
});
document.querySelectorAll("figure.drawing").forEach(mountDrawing);
