(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const toggle = document.querySelector(".switch");
  function theme() {
    const day = root.classList.contains("day");
    toggle.setAttribute(
      "aria-label",
      day ? "Switch to dark paper" : "Switch to light paper",
    );
    toggle.querySelector(".label").textContent = day ? "Dark" : "Paper";
    document.dispatchEvent(new Event("paperchange"));
  }
  toggle.onclick = () => {
    root.classList.toggle("day");
    theme();
    try {
      localStorage.paper = root.classList.contains("day") ? "light" : "dark";
    } catch {}
  };
  theme();
  const col = document.querySelector(".col");
  col.onclick = () => {
    const t = $("coltext");
    t.hidden = !t.hidden;
    col.textContent = t.hidden ? "Colophon +" : "Colophon −";
    col.setAttribute("aria-expanded", String(!t.hidden));
  };
  for (const dialog of document.querySelectorAll("dialog"))
    dialog.querySelector("button").onclick = () => dialog.close();
  const tex = document.querySelector(".grain").getContext("2d"),
    noise = tex.createImageData(800, 920);
  for (let i = 0; i < noise.data.length; i += 4) {
    const v = Math.random() * 225;
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = v;
    noise.data[i + 3] = Math.random() * 168;
  }
  tex.putImageData(noise, 0, 0);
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
    $("title").textContent = avatar.name;
    $("portrait").showModal();
  }
  $("identity").onclick = () => inspect(seed);
  const endpoint = document.body.dataset.presence;
  if (endpoint && $("visitors")) {
    let stream;
    function connect() {
      if (stream || document.hidden) return;
      stream = new EventSource(endpoint + "/eyes/" + seed);
      stream.onmessage = (e) => {
        const state = JSON.parse(e.data);
        $("presence").textContent = state.count + " online";
        $("visitors").replaceChildren(
          ...state.others.slice(0, 7).map((code) => {
            const b = document.createElement("button");
            b.textContent = code;
            b.onclick = () => inspect(code);
            return b;
          }),
        );
      };
      stream.onerror = () => ($("presence").textContent = "reconnecting…");
    }
    function leave() {
      stream?.close();
      stream = null;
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
  document.querySelectorAll("figure.drawing").forEach(mountDrawing);
})();
