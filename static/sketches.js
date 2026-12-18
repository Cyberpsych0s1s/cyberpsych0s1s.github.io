(() => {
  const root = document.getElementById("omar-ink"),
    $ = (s) => root.querySelector(s);
  const c = $(".art"),
    g = c.getContext("2d"),
    pi = Math.PI,
    { sin, cos, sqrt, abs, exp, pow } = Math;

  let seed = 21;
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const titles = ["afterimage", "double helix", "the fold", "web weaver"];
  const home = !!$(".projects");
  const desc = [
    "An iris of flowing ASCII characters. Letters around the eye stream toward its gaze.",
    "Twisted bands of Digon source and binary. Tap to send a pulse along the strands.",
    "Lines of text curl around a moving gap. Tap to insert a greeting.",
    "An ASCII spider weaving a web from HTML and web paths. Move to steer it or tap to pluck a strand.",
  ];
  let print = Number($("figure[data-sketch]").dataset.sketch),
    ink,
    paper,
    red,
    W,
    H,
    x0,
    y0,
    X = 0,
    Y = 0,
    dX = 0,
    dY = 0,
    raf = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const opts = { spacing: 9 };
  const sources = [
    "All that we see or seem is but a dream within a dream.",
    "Who in the world am I?",
  ];
  const attributions = [
    [
      "E. A. Poe · A Dream Within a Dream",
      "https://www.gutenberg.org/cache/epub/10031/pg10031-images.html",
    ],
    [
      "Lewis Carroll · Alice’s Adventures in Wonderland",
      "https://www.gutenberg.org/cache/epub/11/pg11-images.html",
    ],
  ];
  function credit() {
    const q = sources.indexOf(feed);
    $(".citation").hidden = !home;
    $(".source").hidden = print !== 0 || q < 0;
    if (print !== 0 || q < 0) {
      $(".saying").textContent = [
        "Your text",
        "Move to twist the code. Tap to send a pulse.",
        "Move the gap. Tap to insert text.",
        "Move to guide the spider. Tap to pluck the web.",
      ][print];
      return;
    }
    $(".saying").textContent = "“" + feed + "”";
    $(".source").textContent = "— " + attributions[q][0] + " ↗";
    $(".source").href = attributions[q][1];
  }
  let feed = sources[0],
    editing = false;
  $("#eye-text").value = feed;
  const mix = (x, y, t) => x + (y - x) * t;
  function line(a, b, x, y, col, weight = 1, alpha = 1) {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(x, y);
    g.strokeStyle = col;
    g.lineWidth = weight;
    g.globalAlpha = alpha;
    g.stroke();
  }
  function dot(x, y, r, col, alpha = 1) {
    g.globalAlpha = alpha;
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * pi);
    g.fill();
  }
  function ring(x, y, r, col, w, a) {
    g.globalAlpha = a;
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * pi);
    g.stroke();
  }

  let elapsed = 0,
    kickX = 0,
    kickY = 0,
    impulse = 0,
    paused = motion.matches,
    visible = true;
  const clamp = (a, l = 0, h = 1) => Math.max(l, Math.min(h, a));
  // Semi-Lagrangian flow on an annulus. Project the velocity field before transporting the dye.
  const flow = (() => {
    const N = 66,
      M = N * N,
      half = (N - 1) / 2,
      field = () => new Float32Array(M);
    let u = field(),
      v = field(),
      d = field(),
      u1 = field(),
      v1 = field(),
      d1 = field();
    const normalX = field(),
      normalY = field(),
      dist = field(),
      pressure = field(),
      div = field(),
      cells = [];
    for (let y = 1; y < N - 1; y++)
      for (let x = 1; x < N - 1; x++) {
        let a = x - half,
          b = y - half,
          r = Math.hypot(a, b),
          k = y * N + x;
        if (r < 10.6 || r > 31.5) continue;
        cells.push(k);
        normalX[k] = a / r;
        normalY[k] = b / r;
        dist[k] = r;
        const theta = Math.atan2(b, a);
        d[k] = clamp(
          0.55 +
            0.3 * sin(5 * theta + r * 0.25) +
            0.17 * cos(11 * theta - r * 0.61) +
            0.14 * rnd(),
        );
        u[k] = -b * 0.035;
        v[k] = a * 0.035;
      }
    function sample(f, x, y, k) {
      x = clamp(x, 0, N - 1.001);
      y = clamp(y, 0, N - 1.001);
      const i = (x | 0) + (y | 0) * N,
        fx = x - (x | 0),
        fy = y - (y | 0);
      const a = dist[i] ? f[i] : f[k],
        b = dist[i + 1] ? f[i + 1] : f[k],
        c = dist[i + N] ? f[i + N] : f[k],
        e = dist[i + N + 1] ? f[i + N + 1] : f[k];
      return mix(mix(a, b, fx), mix(c, e, fx), fy);
    }
    function walls(k, a, b) {
      const r = dist[k],
        nx = normalX[k],
        ny = normalY[k],
        out = (nx * a + ny * b) * clamp((abs(r - 21) - 7) / 3);
      u[k] = clamp(a - out * nx, -2.8, 2.8);
      v[k] = clamp(b - out * ny, -2.8, 2.8);
    }
    function step(dt) {
      for (const k of cells) {
        const x = k % N,
          y = (k / N) | 0;
        u1[k] = sample(u, x - u[k] * dt, y - v[k] * dt, k);
        v1[k] = sample(v, x - u[k] * dt, y - v[k] * dt, k);
      }
      const t = elapsed,
        dx = X * 19,
        dy = Y * 19;
      for (const k of cells) {
        const a = (k % N) - half,
          b = ((k / N) | 0) - half,
          near = exp(-((a - dx) ** 2 + (b - dy) ** 2) / 220);
        const A =
          0.045 * sin(0.29 * b + t * 1.45) +
          0.017 * sin(0.45 * a - 0.12 * b + t);
        const B = 0.044 * cos(0.23 * a - t * 1.24);
        const spin = 0.034 + 0.024 * sin(t * 0.9 + dist[k] * 0.33);
        walls(
          k,
          u1[k] +
            dt *
              (A +
                (-normalY[k] * spin - 0.032 * u1[k]) +
                near * (kickX * 0.78 - impulse * 0.13 * normalY[k])),
          v1[k] +
            dt *
              (B +
                (normalX[k] * spin - 0.032 * v1[k]) +
                near * (kickY * 0.78 + impulse * 0.13 * normalX[k])),
        );
      }
      for (const k of cells) {
        div[k] = 0.5 * (u[k + 1] - u[k - 1] + v[k + N] - v[k - N]);
        pressure[k] = 0;
      }
      for (let j = 0; j < 12; j++)
        for (const k of cells) {
          const p = pressure[k];
          pressure[k] =
            0.25 *
            ((dist[k - 1] ? pressure[k - 1] : p) +
              (dist[k + 1] ? pressure[k + 1] : p) +
              (dist[k - N] ? pressure[k - N] : p) +
              (dist[k + N] ? pressure[k + N] : p) -
              div[k]);
        }
      for (const k of cells) {
        const p = pressure[k];
        walls(
          k,
          u[k] -
            0.5 *
              ((dist[k + 1] ? pressure[k + 1] : p) -
                (dist[k - 1] ? pressure[k - 1] : p)),
          v[k] -
            0.5 *
              ((dist[k + N] ? pressure[k + N] : p) -
                (dist[k - N] ? pressure[k - N] : p)),
        );
        const x = k % N,
          y = (k / N) | 0,
          source =
            0.5 +
            0.48 *
              sin(x * 0.49 + 1.9 * t + sin(y * 0.2) * 3) *
              cos(y * 0.26 - t);
        const carry = sample(d, x - u[k] * dt, y - v[k] * dt, k);
        const jet = exp(-((x - half - dx) ** 2 + (y - half - dy) ** 2) / 88);
        const plume =
          sin(0.205 * x + 0.8 * t + 1.35 * sin(0.18 * y - t)) * 0.64 +
          cos(0.25 * y - 0.6 * t) * 0.36;
        const inject = clamp(0.52 + 0.92 * plume + 0.43 * (source - 0.5));
        d1[k] = clamp(
          carry +
            (inject - carry) * dt * (dist[k] > 27 ? 0.24 : 0.074) +
            jet * 0.13 * impulse * dt,
        );
      }
      [d, d1] = [d1, d];
      impulse *= 0.88;
    }
    return {
      step,
      get: (x, y) => {
        const k =
          clamp(Math.round(x * 31 + half), 0, N - 1) +
          N * clamp(Math.round(y * 31 + half), 0, N - 1);
        return d[k];
      },
    };
  })();
  // Reuse glyph rasters across the eye, globe, editor and computer.
  let glyphKey = "",
    sheet,
    stamps = new Map(),
    eyeCache;
  function invalidate() {
    stamps.clear();
    sheet = eyeCache = null;
    silkKey = "";
  }
  function stamp(ch, x, y, size, color, opacity = 1, g = mainCanvas) {
    if (ch === " " || opacity < 0.01) return;
    if (collecting) {
      record(ch, x, y, size, color, opacity);
      return;
    }
    const key =
      ch.codePointAt(0) +
      2097152 *
        (Math.round(size * 4) +
          128 * (color === ink ? 1 : color === red ? 2 : 3));
    let id = stamps.get(key);
    if (id === undefined) {
      if (!sheet) {
        sheet = document.createElement("canvas");
        sheet.width = 1536;
        sheet.height = 1536;
      }
      if (stamps.size >= 1024) stamps.clear();
      id = stamps.size;
      stamps.set(key, id);
      const ctx = sheet.getContext("2d"),
        a = (id % 32) * 48,
        b = (id >> 5) * 48;
      ctx.clearRect(a, b, 48, 48);
      ctx.font = Math.round(size * 4) / 2 + "px Dep,monospace";
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ch, a + 24, b + 24, 44);
    }
    g.globalAlpha = clamp(opacity);
    g.drawImage(
      sheet,
      (id % 32) * 48 + 2,
      (id >> 5) * 48 + 2,
      44,
      44,
      x - 11,
      y - 11,
      22,
      22,
    );
  }
  const mainCanvas = g;
  function layer(paint) {
    const surface = document.createElement("canvas");
    surface.width = c.width;
    surface.height = c.height;
    const ctx = surface.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    paint(ctx);
    return surface;
  }
  let blinkAt = -10;
  function watch() {
    const mobile = H > 380,
      L = mobile ? 316 : 264,
      R = H * 0.303,
      sz = mobile ? 14 : 10.5,
      cell = sz * 0.64;
    const t = elapsed,
      phase = t - blinkAt,
      blink = phase < 0.4 ? sin((pi * phase) / 0.4) ** 2 : 0;
    const cx = x0 + X * L * 0.36,
      cy = y0 + Y * R * 0.23;
    const key = H + "|" + opts.spacing + "|" + feed;
    if (eyeCache?.key !== key) {
      const rows = [],
        text = Array.from(feed.trim() + "   "),
        height = (opts.spacing * sz) / 10;
      for (let i = -Math.ceil(W / 2 / cell); i <= W / 2 / cell; i++) {
        const x = i * cell,
          u = x / L,
          v = abs(u),
          curve = pow(clamp(1 - v ** 1.64), 1.13);
        const middle = R * (0.045 * sin(4 * u) - 0.055 * u);
        for (const side of [-1, 1]) {
          const lid = R * curve * (side === 1 ? 0.94 : 1.21);
          for (let j = 0; j < 31; j++) {
            const dist = height * j;
            const bend =
              dist * (0.72 + 0.23 * cos(u * 4)) +
              0.34 * dist * sin(4 * u + side * 0.9 + dist * 0.019);
            const y =
              middle +
              side * (lid + bend) +
              R * 0.27 * sin(7 * u + j * 0.24) * clamp((v - 0.87) * 3);
            if (abs(y) > H * 0.5 + 18) continue;
            const a =
              (1 - j / 29) *
              clamp(2.7 - v * 1.65) *
              clamp((H * 0.5 - abs(y)) / (H * 0.15));
            const p = rnd(),
              idx = (i + 160 + j * 27 + (side + 1) * 11) % text.length;
            if (j > 2 && p > a * 0.69 + 0.08) continue;
            rows.push({
              x,
              y,
              side,
              lid,
              j,
              a: a * (0.49 + 0.51 * rnd()),
              char: text[idx],
              dim: p > 0.59,
              offset: sin(u * 5 + j * 0.3),
            });
          }
        }
      }
      eyeCache = { key, rows };
    }
    const gx = X * W * 0.43,
      gy = Y * H * 0.44,
      strength = clamp(Math.hypot(X, Y) * 1.7);
    for (const p of eyeCache.rows) {
      const dx = gx - p.x,
        dy = gy - p.y,
        q = dx * dx + dy * dy;
      const focus = q < 105000 ? strength * exp(-q / 23500) : 0;
      const pull =
        focus * clamp(p.j * 0.11) * (0.24 + 0.08 * sin(t * 3 + p.offset * 4));
      const xx = x0 + p.x + pull * (dx + 0.22 * dy),
        yy =
          y0 +
          p.y -
          p.side * p.lid * blink +
          pull * (dy - 0.22 * dx) +
          focus * 5 * p.offset;
      const ch =
        p.j === 0 && p.char === " "
          ? "="
          : p.j > 2 && p.dim && focus < 0.25
            ? "."
            : p.char;
      stamp(
        ch,
        xx,
        yy,
        sz,
        (p.j === 0 && abs(p.x) > L * 0.91) || focus > 0.48 ? red : ink,
        p.j < 2 ? 0.96 : p.a * 0.85 + focus * 0.72,
      );
    }
    const ramp = "..:;=ox%#@",
      dash = "..:=-+xX#@",
      step = mobile ? 8.7 : 6.65;
    for (let i = -Math.floor(L / (step * 0.77)); i <= L / (step * 0.77); i++) {
      const x = i * step * 0.77,
        u = x / L,
        middle = R * (0.045 * sin(4 * u) - 0.055 * u);
      const arc = R * pow(clamp(1 - abs(u) ** 1.64), 1.13) * (1 - blink);
      const high = Math.floor((middle + 0.94 * arc) / step);
      for (let j = Math.ceil((middle - 1.21 * arc) / step); j <= high; j++) {
        const y = j * step,
          depth = arc * (y > middle ? 0.94 : 1.21) - abs(y - middle);
        const a = (x + x0 - cx) / R,
          b = (y + y0 - cy) / R,
          r = sqrt(a * a + b * b);
        if (r > 1) {
          const tone = clamp(
            0.08 +
              0.9 * exp(-depth * 0.075) +
              0.24 * abs(u) +
              0.12 * cos(31 * u + y * 0.08),
          );
          if (tone > 0.44 || j % 3 === 0)
            stamp(
              dash[Math.floor(tone * 9)],
              x0 + x,
              y0 + y,
              step * 1.2,
              ink,
              tone * 0.93,
            );
          continue;
        }
        if (
          (a + 0.33) ** 2 + (b + 0.38) ** 2 < 0.012 ||
          (a + 0.16) ** 2 + (b + 0.24) ** 2 < 0.002
        ) {
          stamp("@", x0 + x, y0 + y, step * 1.26, ink, 1);
          continue;
        }
        if (r < 0.327) continue;
        const dye = flow.get(a, b),
          angle = Math.atan2(b, a);
        const grain =
          0.16 * cos(49 * angle + 5 * r + 3 * dye) +
          0.09 * sin(89 * angle - 7 * r);
        const edge = r > 0.94 || r < 0.384;
        const light = edge ? 0.94 : clamp(0.13 + dye * 0.92 + grain - 0.16 * b);
        stamp(
          ramp[Math.round(light * 9)],
          x0 + x,
          y0 + y,
          step * 1.26,
          light > 0.91 && !edge ? ink : red,
          0.44 + 0.56 * light,
        );
      }
    }
  }
  let burst = -9;
  const program = "func area(p: ref Point) -> i64 { p.x * p.y }   ";
  const machineBits = Array.from(program, (ch) =>
    ch.charCodeAt(0).toString(2).padStart(8, "0"),
  ).join("");
  function digon() {
    const t = elapsed,
      age = t - burst,
      pulse = age < 2 ? sin((age * pi) / 2) ** 2 : 0;
    const mobile = H > 380,
      n = mobile ? 83 : 123,
      step = W / n,
      spin = t * 0.45 + Y * 1.14 + pi * pulse;
    const center = x0 + X * W * 0.14;
    for (let i = -2; i < n + 3; i++) {
      const x = step * i,
        u = (x - center) / W,
        a = u * 3.45 * pi;
      const mid = y0 + H * 0.098 * sin(a * 0.71 + spin * 0.83);
      const r = H * 0.315 * cos(a),
        angle = 0.83 * sin(spin + sin(a) * 1.45);
      const depth = sin(angle) * cos(a),
        front = depth > 0 ? 1 : -1;
      for (const s of [-front, front]) {
        const light = (s * depth + 1) * 0.5;
        for (let k = -6; k <= 6; k += 2) {
          const w = k / 6,
            theta = angle + w * 0.41;
          const y = mid + s * r * cos(theta) + H * 0.04 * w;
          if (y < 5 || y > H - 5) continue;
          const phase = Math.floor(t * (s === 1 ? 9 : 6) + pulse * 23);
          const code = s === 1 ? program : machineBits;
          const idx = (i + 4000 + 7 * k - s * phase) % code.length;
          const ch =
            abs(k) === 6
              ? "=.:+"[(((i + phase) % 4) + 4) % 4]
              : code[(idx + code.length) % code.length];
          const hot = exp(-((u * 5 - age * 4 + 3) ** 2) * 5);
          stamp(
            ch,
            x,
            y,
            step * (1.03 + 0.43 * light),
            hot > 0.3 ? ink : s === 1 ? red : ink,
            clamp((0.23 + 0.74 * light) * (1 - 0.24 * abs(w)) + hot),
          );
        }
      }
    }
    for (let i = -3; i <= 3; i++) {
      const x = center + ((i + 0.5) * W) / 3.45;
      if (x < 10 || x > W - 10) continue;
      const y = y0 + H * 0.098 * sin((i + 0.5) * pi * 0.71 + spin * 0.83);
      stamp(i % 2 ? "}" : "{", x, y, 19, red, 1);
    }
  }
  let insertAt = -12;
  const fragments = [
    "ben.c   /   buffer.c   /   input.c   /   render.c   /   ",
    "  const char *line = buffer_at(row);    return line;   ",
    "  the cursor moves, the page remembers.   ",
    "  if (key == ESC) mode = NORMAL;   ",
    "  memmove(dst, src, count);    gap_end += count;    ",
    "  one line at a time.   one word at a time.   ",
    "  :w   /   :q   /   gg   /   hjkl   /   ",
    "  while (running) { read_key(); draw(); }   ",
  ];
  function gap() {
    const mobile = H > 380,
      t = elapsed,
      age = t - insertAt;
    const n = mobile ? 32 : 46,
      advance = W / (n * 2),
      dy = H / 20,
      split = x0 + W * 0.245 * X;
    const inserting = age < 2.6,
      amount = clamp(age * 2.4) * clamp((2.6 - age) * 2.4);
    const message = "hello, ben",
      typed = Math.floor(message.length * amount);
    const shift = typed * advance * 0.58;
    const offset = Y * H * 0.134;
    for (let k = -n; k <= n; k++) {
      const x = x0 + k * advance,
        d = (x - split) / W,
        s = d < 0 ? -1 : 1;
      const fold = exp(-abs(d) * 8.6),
        swell = sin(d * 13) * exp(-d * d * 14);
      const wave = H * 0.146 * swell + offset * fold;
      const zoom = 1 + 0.22 * fold - 0.36 * abs(swell);
      const xx = x + s * (23 + shift) * fold;
      if (xx < 0 || xx > W) continue;
      for (let j = -12; j <= 12; j++) {
        const y =
          y0 +
          wave +
          dy * j * zoom +
          sin(16 * d + j * 0.31 + t * 0.78) * H * 0.017;
        if (y < 12 || y > H - 15) continue;
        const row = fragments[(j + 16) % fragments.length];
        const ch = row[(k + n + 17 * (j + 15)) % row.length];
        const alpha =
          clamp((H * 0.5 - abs(y - y0)) / (H * 0.25)) *
          clamp(1.14 - abs(j) * 0.078);
        const hot = j === 0 || abs(xx - split) < 39 + shift;
        stamp(
          ch,
          xx,
          y,
          Math.round((advance * 1.44 * zoom) / 2) * 2,
          hot ? red : ink,
          alpha * (hot ? 1 : 0.48 + 0.52 * fold),
        );
      }
    }
    const top = H * 0.144 + offset,
      bottom = H * 0.856 + offset;
    for (let j = -1; j <= 1; j += 2) {
      const x = split + j * (17 + shift);
      for (let k = 0; k <= 20; k++)
        stamp(
          k === 0
            ? j < 0
              ? "/"
              : String.fromCharCode(92)
            : k === 20
              ? j < 0
                ? String.fromCharCode(92)
                : "/"
              : "|",
          x,
          mix(top, bottom, k / 20),
          dy * 0.75,
          red,
          0.48,
        );
    }
    const cursor = split + shift;
    for (let i = 0; i < 17; i++)
      stamp(
        "|",
        cursor,
        mix(top + 6, bottom - 6, i / 16),
        dy * 1.11,
        red,
        0.94,
      );
    for (let y of [top, bottom])
      for (let i = -1; i <= 1; i++)
        stamp("=", cursor + i * advance * 0.83, y, advance * 1.5, red);
    if (typed) {
      glyphs(advance * 1.65, "right");
      type(message.slice(0, typed), cursor - 5, y0 + offset, red);
    }
    glyphs(mobile ? 17 : 12, "left");
    box(15, H - 27, mobile ? 134 : 99, 24, red);
    type(inserting ? "-- INSERT --" : "-- NORMAL --", 23, H - 15, paper);
    glyphs(mobile ? 16 : 12, "right");
    type(
      "ben.c   " +
        String(Math.round(24 + Y * 9)) +
        ":" +
        Math.round(split / advance),
      W - 18,
      H - 15,
      ink,
    );
  }
  function label(x, y, s, col = ink, align = "left") {
    g.globalAlpha = 1;
    g.fillStyle = col;
    g.font = (H > 380 ? 20 : 13) + "px Dep,monospace";
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillText(s, x, y);
  }
  let pingAt = -100,
    pingX = 0,
    pingY = 0;
  const hex = (n, d = 2) =>
    (n >>> 0).toString(16).toUpperCase().padStart(d, "0").slice(-d);
  function glyphs(size, align = "center") {
    g.font = size + "px Dep,monospace";
    g.textAlign = align;
    g.textBaseline = "middle";
  }
  function type(s, x, y, color = ink, a = 1) {
    g.globalAlpha = clamp(a);
    g.fillStyle = color;
    g.fillText(s, x, y);
  }
  function box(x, y, w, h, color = paper, a = 1) {
    g.globalAlpha = a;
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function mark(x, y, r, clr = red) {
    line(x - r, y, x + r, y, clr, 1.25);
    line(x, y - r, x, y + r, clr, 1.25);
  }

  const links = [
    "/robots.txt",
    "/index.html",
    "/devlogs/",
    "/stage-zero/",
    "/projects/",
    "/digon/",
    "/feed.xml",
    "/ben/",
    "/quert/",
    "/adhdos/",
    "/sitemap.xml",
    "/about/",
  ];
  // Rasterize each size and color once, then reuse it across frames.
  let silkKey = "",
    atlas,
    tiles,
    bodySprite;
  let bodyPoints = [];
  function prepareSilk() {
    const key = [ink, red, H > 380].join("/");
    if (key === silkKey) return;
    silkKey = key;
    tiles = new Map();
    bodySprite = null;
    atlas = document.createElement("canvas");
    atlas.width = 1024;
    atlas.height = 1024;
  }
  document.fonts?.ready.then(() => {
    invalidate();
    draw();
  });
  function crawl() {
    prepareSilk();
    let size = 10,
      poseNow = null;
    const glyphs = (n) => {
      size = Math.round(n);
    };
    function type(ch, x, y, color = ink, alpha = 1) {
      if (alpha < 0.015 || ch === " ") return;
      if (collecting) {
        record(ch, x, y, size, color, alpha, poseNow);
        return;
      }
      const key = ch.charCodeAt(0) + 128 * size + (color === red ? 4096 : 0);
      let id = tiles.get(key);
      if (id === undefined) {
        id = tiles.size;
        tiles.set(key, id);
        const a = atlas.getContext("2d");
        a.font = size * 2 + "px Dep,monospace";
        a.textAlign = "center";
        a.textBaseline = "middle";
        a.fillStyle = color;
        a.fillText(ch, (id % 32) * 32 + 16, Math.floor(id / 32) * 40 + 20);
      }
      g.globalAlpha = clamp(alpha);
      g.drawImage(
        atlas,
        (id % 32) * 32,
        Math.floor(id / 32) * 40,
        32,
        40,
        x - 8,
        y - 10,
        16,
        20,
      );
    }
    const t = elapsed,
      l = H > 380,
      sz = l ? 13.5 : 10.2;
    const cx = x0 + X * W * 0.245 + sin(t * 0.71) * 8,
      cy = y0 + Y * H * 0.213 + cos(t * 0.9) * 4;
    const N = 24,
      focus =
        ((Math.round((Math.atan2(Y * 0.7, X) * N) / (2 * pi)) % N) + N) % N;
    const pick = abs(X) + abs(Y) > 0.05 ? focus : Math.floor(t * 0.8) % N;
    const f = (i, j) => {
      const a = ((i + 0.12 * sin((i * 2 * pi * 5) / N)) * pi * 2) / N;
      const r =
        (j / 8) ** 1.22 *
        (1 + 0.056 * sin(3 * a + t) + 0.046 * sin(5 * a - t * 0.41));
      const z = clamp(r * 1.6),
        xx = mix(cx, x0, z),
        yy = mix(cy, y0, z);
      const x = xx + cos(a) * r * W * 0.65,
        y = yy + sin(a) * r * H * 0.91;
      const age = t - pingAt;
      const wave =
        age < 2.8
          ? sin(0.085 * Math.hypot(x - pingX, y - pingY) - age * 13) *
            exp(-age * 1.8) *
            18
          : 0;
      return [x + wave * cos(a), y + wave * sin(a)];
    };
    const points = Array.from({ length: N }, (_, i) =>
      Array.from({ length: 9 }, (_, j) => f(i, j + 1)),
    );
    glyphs(sz);
    for (let i = 0; i < N; i++) {
      const selected = i === pick,
        slug = links[i % links.length];
      let count = 0;
      for (let j = 1; j <= 8; j++) {
        const [x, y] = points[i][j - 1],
          [u, v] = points[i][j],
          [a, b] = points[(i + 1) % N][j - 1];
        const near = Math.hypot(x - cx, y - cy);
        if (near < 55) continue;
        const hot = pow((1 + cos(j * 0.94 - t * 2.65 - i * 0.6)) / 2, 8);
        const mx = (x + a) * 0.5,
          my = (y + b) * 0.5;
        const bx = mx + (cx - mx) * 0.155,
          by = my + (cy - my) * 0.155;
        const steps = Math.floor(Math.hypot(u - x, v - y) / (sz * 0.91));
        if (
          Math.max(x, a, bx, u) < -10 ||
          Math.min(x, a, bx, u) > W + 10 ||
          Math.max(y, b, by, v) < -10 ||
          Math.min(y, b, by, v) > H + 10
        ) {
          count += steps;
          continue;
        }
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(bx, by, a, b);
        g.strokeStyle = selected ? red : ink;
        g.globalAlpha = selected ? 0.8 : 0.26;
        g.lineWidth = 0.75;
        g.stroke();
        const dist = Math.hypot(x - a, y - b);
        const glyph = '<a href="' + slug + '">';
        const m = Math.floor(dist / (sz * 0.86));
        for (let k = 1; k < m; k++) {
          let p = k / m,
            q = 1 - p;
          const xx = q * q * x + 2 * q * p * bx + p * p * a,
            yy = q * q * y + 2 * q * p * by + p * p * b;
          if (xx < -8 || xx > W + 8 || yy < -10 || yy > H + 10) continue;
          const fade = clamp((Math.hypot(xx - cx, yy - cy) - 68) / 65);
          type(
            glyph[(k + j * 3) % glyph.length],
            xx,
            yy,
            hot > 0.65 || selected ? red : ink,
            fade * (0.26 + hot * 0.52 + (selected ? 0.24 : 0)),
          );
        }
        line(x, y, u, v, selected ? red : ink, 0.68, selected ? 0.92 : 0.31);
        const start = count;
        count += steps;
        for (let k = 0; k < steps; k++) {
          const p = k / steps,
            xx = mix(x, u, p),
            yy = mix(y, v, p);
          if (xx < -8 || xx > W + 8 || yy < -10 || yy > H + 10) continue;
          const pulse = pow(
            (1 + cos((j + p) * 1.42 - t * 3 + i * 0.68)) / 2,
            9,
          );
          const fade = clamp((Math.hypot(xx - cx, yy - cy) - 64) / 68);
          const ch = slug[(start + k + Math.floor(t * 2)) % slug.length];
          type(
            ch,
            xx,
            yy,
            pulse > 0.4 || selected ? red : ink,
            fade * (selected ? 1 : 0.56 + 0.44 * pulse),
          );
        }
        if (hot > 0.7 || selected) {
          box(x - 2.3, y - 2.3, 4.6, 4.6, red);
          ring(x, y, 5, red, 0.8, hot);
        }
      }
    }
    // The body and all eight legs are printed from glyphs in a local coordinate system.
    g.save();
    g.translate(cx, cy);
    g.rotate(0.15 * X + sin(t * 0.61) * 0.037);
    g.scale(H / 320, H / 320);
    if (collecting) poseNow = g.getTransform();
    function limb(a, b, width, seq, bright) {
      const [x, y] = a,
        [u, v] = b,
        theta = Math.atan2(v - y, u - x),
        len = Math.hypot(u - x, v - y);
      g.save();
      g.translate(x, y);
      g.rotate(theta);
      const bodyPose = poseNow;
      if (collecting) poseNow = g.getTransform();
      g.beginPath();
      g.moveTo(-3, -width * 0.64);
      g.lineTo(len + 2, -width * 0.34);
      g.lineTo(len + 2, width * 0.34);
      g.lineTo(-3, width * 0.64);
      g.closePath();
      g.fillStyle = paper;
      g.globalAlpha = 1;
      g.fill();
      line(
        0,
        -width * 0.46,
        len,
        -width * 0.24,
        bright ? red : ink,
        0.85,
        0.83,
      );
      for (let i = 0; i < len; i += width * 0.48) {
        glyphs(width * (1 - (0.32 * i) / len));
        type(
          seq[Math.floor(i / (width * 0.48)) % seq.length],
          i,
          0,
          bright ? red : ink,
          0.99,
        );
      }
      poseNow = bodyPose;
      g.restore();
    }
    const limbs = [
      [
        [18, 1],
        [69, -46],
        [104, -111],
        [162, -132],
      ],
      [
        [19, 10],
        [100, -30],
        [160, -63],
        [223, -34],
      ],
      [
        [22, 23],
        [107, 13],
        [160, 23],
        [210, 80],
      ],
      [
        [17, 31],
        [88, 58],
        [113, 106],
        [159, 130],
      ],
    ];
    for (let s of [-1, 1])
      limbs.forEach((leg, j) => {
        const a = t * 2.1 + j * 2.4 + s * 1.46;
        const pts = leg.map(([x, y], i) => [
          s * (x + sin(a + i * 0.72) * i * 3.5) - X * i * 6,
          y + cos(a - 0.2 * i) * i * 2.9 - Y * i * 3,
        ]);
        const lit =
          X * s > 0.1 && Math.floor(clamp((Y + 1) * 0.5) * 3.999) === j;
        for (let k = 0; k < 3; k++)
          limb(
            pts[k],
            pts[k + 1],
            [15, 11, 8][k],
            ["#%@@", "/=/+", ">:-."][k],
            lit,
          );
        for (let k = 1; k <= 2; k++) {
          const [x, y] = pts[k];
          dot(x, y, 5, paper);
          glyphs(12);
          type("+", x, y, red);
        }
        const [x, y] = pts[3];
        dot(x, y, 2.3, red);
        ring(x, y, 4 + 2 * sin(a), red, 0.8, 0.65);
      });
    if (!bodySprite) {
      bodyPoints = [];
      bodySprite = document.createElement("canvas");
      bodySprite.width = 312;
      bodySprite.height = 528;
      const g = bodySprite.getContext("2d");
      g.setTransform(3, 0, 0, 3, 156, 306);
      g.textAlign = "center";
      g.textBaseline = "middle";
      const glyphs = (n) => {
        g.font = n + "px Dep,monospace";
      };
      const type = (ch, x, y, color, a) => {
        bodyPoints.push([ch, x, y, parseFloat(g.font), color, a]);
        g.globalAlpha = a;
        g.fillStyle = color;
        g.fillText(ch, x, y);
      };
      function segment(y, w, h, mode) {
        g.beginPath();
        g.ellipse(0, y, w + 1, h + 1, 0, 0, pi * 2);
        g.fillStyle = paper;
        g.globalAlpha = 1;
        g.fill();
        const res = mode ? 6.75 : 6.2;
        glyphs(res * 1.12);
        for (let j = -Math.floor(h / res); j <= Math.floor(h / res); j++)
          for (let i = -14; i <= 14; i++) {
            const dx = i * res * 0.655,
              dy = j * res,
              u = dx / w,
              v = dy / h,
              r = Math.hypot(u, v);
            if (r > 0.995) continue;
            const z = sqrt(1 - r * r),
              light = clamp(0.19 + z * 0.73 - 0.36 * u - 0.13 * v);
            const mask =
              mode && abs(u) < 0.085 + abs(v - 0.05) * 0.68 && abs(v) < 0.68;
            const stripe =
              mode && abs(abs(u) - 0.62 + 0.12 * cos(7 * v)) < 0.09;
            const ch = mask
              ? "#@%X"[abs(i + j) % 4]
              : ".-=+*#%@"[
                  Math.floor(clamp(light + 0.09 * sin(i * 33 + j * 79)) * 7)
                ];
            type(
              ch,
              dx,
              y + dy,
              mask || stripe || r > 0.9 ? red : ink,
              mask ? 1 : clamp(0.39 + 0.77 * light),
            );
          }
      }
      segment(-43, 47, 56, true);
      segment(20, 33, 31, false);
      segment(51, 25, 17, false);
    }
    if (collecting) {
      const pose = g.getTransform();
      for (const point of bodyPoints) record(...point, pose);
    } else {
      g.globalAlpha = 1;
      g.drawImage(bodySprite, -52, -102, 104, 176);
    }
    for (let s of [-1, 1]) {
      dot(s * 10, 54, 7, paper);
      dot(s * 10, 54, 4.1, red);
      dot(s * 11, 53, 1.6, ink);
      dot(s * 20, 49, 3, red);
      limb([s * 8, 63], [s * 16, 76], 9, "##", false);
      limb([s * 16, 76], [s * 9, 85], 7, ">+", true);
    }
    g.restore();
    const site = links[pick % links.length];
    const w = (site.length + 3) * (l ? 12.7 : 8.3);
    box(35, H - 39, w, 29, paper, 0.93);
    label(45, H - 24, site, red);
  }

  let collecting = null,
    painted = -1,
    flight = null;
  const scenes = [watch, digon, gap, crawl];
  function record(ch, x, y, size, color, a, m) {
    if (m) {
      const xx = (m.a * x + m.c * y + m.e) * 0.5;
      y = (m.b * x + m.d * y + m.f) * 0.5;
      x = xx;
      size *= Math.hypot(m.a, m.b) * 0.5;
    }
    if (x < -7 || x > W + 7 || y < -7 || y > H + 7 || a < 0.018) return;
    collecting.push({ ch, x, y, size, color, a: clamp(a) });
  }
  function sampleScene(id) {
    collecting = [];
    seed = 4321;
    g.save();
    scenes[id]();
    g.restore();
    const list = collecting;
    collecting = null;
    g.clearRect(0, 0, W, H);
    return list;
  }
  // Divide both clouds into equal-population strips, then pair by height.
  function arrange(list) {
    list.sort((a, b) => a.x - b.x);
    const out = [];
    for (let i = 0; i < 32; i++) {
      const span = list.slice(
        Math.floor((i * list.length) / 32),
        Math.floor(((i + 1) * list.length) / 32),
      );
      span.sort((a, b) => (i % 2 ? b.y - a.y : a.y - b.y));
      out.push(...span);
    }
    return out;
  }
  function connect(from, to) {
    if (!from.length || !to.length) return null;
    const a = arrange(from),
      b = arrange(to),
      n = Math.max(a.length, b.length),
      pairs = [];
    function share(i, len) {
      const pos = Math.floor((i * len) / n);
      return (
        1 / (Math.ceil(((pos + 1) * n) / len) - Math.ceil((pos * n) / len))
      );
    }
    for (let i = 0; i < n; i++) {
      const start = a[Math.floor((i * a.length) / n)],
        end = b[Math.floor((i * b.length) / n)];
      const dx = end.x - start.x,
        dy = end.y - start.y;
      const phase = (i * 0.61803398875) % 1;
      const arc =
        (0.19 + 0.17 * phase) * sin(start.x * 0.017 + start.y * 0.022);
      pairs.push({
        start,
        end,
        begin: share(i, a.length),
        finish: share(i, b.length),
        ax: -dy * arc,
        ay: dx * arc,
        delay: (0.135 * start.x) / W + 0.085 * phase,
        switchAt: 0.28 + 0.45 * phase,
        current: { ...start },
      });
    }
    return { pairs, time: performance.now() };
  }
  function glide() {
    const clock = clamp((performance.now() - flight.time) / 540);
    if (clock >= 1) {
      flight = null;
      return false;
    }
    for (const p of flight.pairs) {
      const f = clamp((clock - p.delay) / 0.78),
        u = f * f * (3 - 2 * f),
        bend = 4 * u * (1 - u);
      const a = p.start,
        b = p.end,
        v = p.current;
      v.x = mix(a.x, b.x, u) + p.ax * bend;
      v.y = mix(a.y, b.y, u) + p.ay * bend;
      const glyph = u < p.switchAt ? a : b;
      v.ch = glyph.ch;
      v.color = glyph.color;
      v.size = glyph.size;
      const coverage = mix(a.a, b.a, u);
      const weight =
        mix(p.begin, 1, clamp(u * 7)) * mix(p.finish, 1, clamp((1 - u) * 7));
      v.a = weight === 1 ? coverage : 1 - pow(1 - coverage, weight);
      stamp(v.ch, v.x, v.y, v.size, v.color, v.a);
    }
    return true;
  }
  function draw(animating) {
    if (animating !== true) {
      const st = getComputedStyle(root);
      paper = st.getPropertyValue("--bg").trim();
      ink = st.getPropertyValue("--fg").trim();
      red = st.getPropertyValue("--accent").trim();
      W = 800;
      H = (W * c.clientHeight) / c.clientWidth;
      if (!Number.isFinite(H) || !H) return;
    }
    if (!H || !Number.isFinite(H)) return;
    const resized = c.width !== 1600 || c.height !== Math.round(H * 2);
    if (resized) {
      c.width = 1600;
      c.height = Math.round(H * 2);
    }
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, W, H);
    seed = 4321;
    x0 = W / 2;
    y0 = H / 2;
    const palette = ink + paper + red + H;
    if (glyphKey !== palette) {
      glyphKey = palette;
      invalidate();
      flight = null;
    }
    g.textAlign = "start";
    g.textBaseline = "alphabetic";
    if (resized || motion.matches || paused) flight = null;
    else if (painted !== print && painted >= 0) {
      const from = flight
        ? flight.pairs.map((p) => p.current)
        : sampleScene(painted);
      X = dX;
      Y = dY;
      flight = connect(from, sampleScene(print));
    }
    painted = print;
    if (!flight || !glide()) {
      seed = 4321;
      scenes[print]();
    }
    g.globalAlpha = 1;
  }
  let last = 0,
    fluidTime = 0;
  function wake() {
    if (!raf && visible && !document.hidden && !paused)
      raf = requestAnimationFrame(move);
  }
  function move(now) {
    raf = 0;
    if (paused || !visible || document.hidden) return;
    const steering = flight !== null || abs(dX - X) + abs(dY - Y) > 0.003;
    if (now - last < (steering ? 15 : 31)) {
      wake();
      return;
    }
    if (flight) {
      last = now;
      draw(true);
      wake();
      return;
    }
    let dt = clamp((now - last) / 1000, 0.016, 0.055);
    last = now;
    elapsed += dt;
    const follow = 1 - exp(-dt * (print === 3 ? 23 : 19));
    kickX = (dX - X) * follow;
    kickY = (dY - Y) * follow;
    X += kickX;
    Y += kickY;
    impulse = Math.min(2, impulse + 1.6 * Math.hypot(kickX, kickY));
    if (print === 0) {
      fluidTime += dt;
      if (fluidTime >= 0.032) {
        flow.step(Math.min(fluidTime, 0.055) * 23);
        fluidTime = 0;
      }
    }

    draw(true);
    wake();
  }
  function aim(x, y) {
    dX = clamp(x, -1, 1);
    dY = clamp(y, -1, 1);
    if (paused) {
      X = dX;
      Y = dY;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (paused) draw();
          else wake();
        });
    } else wake();
  }
  const track = (e) => {
    if (print !== 0 && e.target !== c) return;
    if (e.pointerType === "touch" && e.target !== c) return;
    const b = c.getBoundingClientRect();
    aim(
      ((e.clientX - b.left) / b.width) * 2 - 1,
      ((e.clientY - b.top) / b.height) * 2 - 1,
    );
  };
  root.onpointermove = track;
  function trigger() {
    if (print === 0) blinkAt = elapsed;
    else if (print === 1) burst = elapsed;
    else if (print === 2) insertAt = elapsed;
    else if (print === 3) {
      pingAt = elapsed;
      pingX = ((dX + 1) * W) / 2;
      pingY = ((dY + 1) * H) / 2;
    }
    if (paused && print !== 0) {
      paused = false;
      togglePause();
    }
    wake();
  }
  c.onpointerdown = (e) => {
    impulse = 2;
    track(e);
    trigger();
  };
  root.onpointerleave = () => aim(0, 0);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  }).observe(c);
  document.addEventListener("visibilitychange", wake);
  let previewButton = null,
    returnTimer = 0;
  function clearPreview() {
    clearTimeout(returnTimer);
    previewButton = null;
    $(".citation").style.minHeight = "";
  }

  const projects = [...root.querySelectorAll("[data-preview]")];
  projects.forEach((button) => {
    function preview() {
      if (!home || editing) return;
      clearTimeout(returnTimer);
      if (!previewButton)
        $(".citation").style.minHeight = $(".citation").offsetHeight + "px";
      previewButton = button;
      const art = Number(button.dataset.preview);
      if (print === art) return;
      print = art;
      aim(0, 0);
      refresh();
    }
    function leave() {
      if (previewButton !== button) return;
      clearTimeout(returnTimer);
      returnTimer = setTimeout(() => {
        if (previewButton !== button || !home) return;
        clearPreview();
        print = 0;
        aim(0, 0);
        refresh();
      }, 55);
    }
    button.onpointerenter = (e) => {
      if (e.pointerType !== "touch") preview();
    };
    button.onpointerleave = button.onpointercancel = button.onblur = leave;
    button.onfocus = () => {
      if (button.matches(":focus-visible")) preview();
    };
  });

  const pause = $(".pause"),
    inspect = $(".inspect"),
    replay = $(".replay");
  function togglePause() {
    pause.textContent = paused ? "▶" : "Ⅱ";
    pause.setAttribute(
      "aria-label",
      paused ? "Resume animation" : "Pause animation",
    );
    wake();
  }
  pause.onclick = () => {
    paused = !paused;
    if (paused && flight) draw();
    togglePause();
  };
  motion.addEventListener("change", () => {
    paused = motion.matches;
    draw();
    togglePause();
  });
  let pending = 0;
  function refresh() {
    credit();
    $(".num").textContent = "0" + (print + 1) + " / 04";
    $(".title").textContent = titles[print];
    c.setAttribute("aria-label", desc[print]);
    const project = print
      ? projects.find((b) => Number(b.dataset.preview) === print)
      : null;
    inspect.hidden = !!print && !project;
    inspect.textContent = print
      ? project?.firstElementChild.textContent + " ↗"
      : editing
        ? "Close"
        : "Edit text";
    inspect.setAttribute("aria-expanded", String(editing));
    $(".codearea").hidden = !editing;
    root
      .querySelectorAll(".pick button")
      .forEach((b, i) =>
        b.setAttribute("aria-pressed", String(feed === sources[i])),
      );
    replay.hidden = print === 0;
    replay.textContent = ["", "Pulse", "Insert", "Pluck"][print];
    replay.onclick = trigger;
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        draw();
        wake();
      });
  }
  inspect.onclick = () => {
    if (print) {
      projects.find((b) => Number(b.dataset.preview) === print)?.click();
      return;
    }
    editing = !editing;
    refresh();
  };
  $("#eye-text").oninput = (e) => {
    feed = e.target.value;
    refresh();
  };
  root.querySelectorAll(".pick button").forEach(
    (b, i) =>
      (b.onclick = () => {
        feed = sources[i];
        $("#eye-text").value = feed;
        refresh();
      }),
  );
  function choose(n) {
    clearPreview();
    editing = false;
    aim(0, 0);
    print = n;
    refresh();
  }
  root.querySelectorAll(".prev,.next").forEach((b, i) => {
    b.hidden = !home;
    b.onclick = () => choose((print + (i ? 1 : 3)) % 4);
  });
  document.addEventListener("keydown", (e) => {
    if (
      !home ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target === $("#eye-text") ||
      document.querySelector("dialog[open]")
    )
      return;
    if (e.key === "Escape") choose(0);
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      $(e.key === "ArrowLeft" ? ".prev" : ".next").click();
    }
    if (["j", "k"].includes(e.key) && projects.length) {
      const at = projects.indexOf(document.activeElement),
        n = projects.length;
      projects[
        at < 0
          ? e.key === "j"
            ? 0
            : n - 1
          : (at + (e.key === "j" ? 1 : n - 1)) % n
      ].focus();
    }
  });
  document.addEventListener("paperchange", refresh);
  togglePause();
  refresh();
  new ResizeObserver(() => draw()).observe(c);
})();
