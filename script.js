function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255,
    g = parseInt(hex.slice(3, 5), 16) / 255,
    b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);

  let h,
    s,
    l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return [h * 360, s * 100, l * 100];
}

function hslToHex(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s,
      p = 2 * l - q;

    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return (
    "#" +
    [r, g, b]
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16),
    g = parseInt(hex.slice(3, 5), 16),
    b = parseInt(hex.slice(5, 7), 16);

  return { r, g, b };
}

function relativeLum(hex) {
  const { r, g, b } = hexToRgb(hex);

  const srgb = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(c1, c2) {
  const l1 = relativeLum(c1), l2 = relativeLum(c2);

  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

function getHarmonies(h, s, l, type) {
  switch (type) {
    case "complementary":
      return [
        [h, s, l],
        [h + 180, s, l],
      ];
    case "analogous":
      return [
        [h - 30, s, l],
        [h, s, l],
        [h + 30, s, l],
      ];
    case "triadic":
      return [
        [h, s, l],
        [h + 120, s, l],
        [h + 240, s, l],
      ];
    case "split":
      return [
        [h, s, l],
        [h + 150, s, l],
        [h + 210, s, l],
      ];
    case "tetradic":
      return [
        [h, s, l],
        [h + 90, s, l],
        [h + 180, s, l],
        [h + 270, s, l],
      ];
    case "monochromatic":
      return [
        [h, s * 0.3, l * 1.3],
        [h, s * 0.6, l * 1.15],
        [h, s, l],
        [h, s, l * 0.75],
        [h, s, l * 0.5],
      ];
    default:
      return [[h, s, l]];
  }
}

function generateShades(h, s, l, count) {
  const shades = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const lightness = 95 - t * 90;
    const saturation = s * (0.4 + t * 0.6);
    shades.push(hslToHex(h, saturation, lightness));
  }

  return shades;
}

function getContrastText(bg) {
  const ratio_white = contrastRatio(bg, "#ffffff"),
    ratio_black = contrastRatio(bg, "#000000");

  return ratio_white > ratio_black ? "#ffffff" : "#000000";
}

function hslToOklch(h, s, l) {
  return `oklch(${(l / 100).toFixed(2)} ${((s / 100) * 0.3).toFixed(3)} ${h.toFixed(1)})`;
}

function hexToHsv(hex) {
  const { r, g, b } = hexToRgb(hex);

  const max = Math.max(r, g, b) / 255,
    min = Math.min(r, g, b) / 255,
    d = max - min;

  const s = max === 0 ? 0 : d / max;

  const h2 =
    max === min
      ? 0
      : max === r / 255
        ? ((g / 255 - b / 255) / d + (g < b ? 6 : 0)) / 6
        : max === g / 255
          ? ((b / 255 - r / 255) / d + 2) / 6
          : ((r / 255 - g / 255) / d + 4) / 6;

  return [Math.round(h2 * 360), Math.round(s * 100), Math.round(max * 100)];
}

function generate() {
  const hex = document.getElementById("baseColor").value;
  document.getElementById("hexInput").value = hex;
  const [h, s, l] = hexToHsl(hex);
  const harmony = document.getElementById("harmonySelect").value;
  const shadesCount = parseInt(document.getElementById("shadesCount").value);
  const harmonies = getHarmonies(h, s, l, harmony);
  const palEl = document.getElementById("palettes");
  palEl.innerHTML = "";
  harmonies.forEach(([ch, cs, cl], i) => {
    const baseHex = hslToHex(
      (ch + 360) % 360,
      Math.min(100, cs),
      Math.min(100, cl),
    );

    const shades = generateShades(
      (ch + 360) % 360,
      Math.min(100, cs),
      Math.min(100, cl),
      shadesCount,
    );

    const { r, g, b } = hexToRgb(baseHex);
    const cr_w = contrastRatio(baseHex, "#ffffff"),
      cr_b = contrastRatio(baseHex, "#000000");

    const wcagAA = cr_w >= 4.5 || cr_b >= 4.5,
      wcagAAA = cr_w >= 7 || cr_b >= 7;

    const [sv_h, sv_s, sv_v] = hexToHsv(baseHex);
    palEl.innerHTML += `
        <div class="palette-row">
          <div class="palette-header">
            <div class="palette-name">
                Color ${i + 1} &mdash; ${baseHex.toUpperCase()} &nbsp; 
                <span style="font-size:11px;color:#aaa;font-weight:400">
                    HSL(${Math.round(ch)}, ${Math.round(cs)}%, ${Math.round(cl)}%)
                </span>
            </div>
            <div class="palette-actions">
              <button class="pal-act" onclick="copyHex('${baseHex}')">Copy HEX</button>
              <button class="pal-act" onclick="copyShadesCSS(${JSON.stringify(shades)},${i})">Copy CSS</button>
            </div>
          </div>
          <div class="swatches">
            ${shades.map((c) => `
                <div class="swatch-item" style="background:${c}" onclick="navigator.clipboard.writeText('${c}')">
                    <div class="swatch-hover">${c}</div>
                </div>
            `).join("")}
          </div>
          <div class="shade-section">
            <div class="shade-title">Tints and Shades</div>
            <div class="shade-strip">
                ${shades.map((c, si) => `
                    <div class="shade-chip" style="background:${c};color:${getContrastText(c)}" onclick="navigator.clipboard.writeText('${c}')">
                        ${si === 0 ? "50" : si === 1 ? "100" : si * 100 + 100 > 900 ? "950" : si * 100 + 100}
                    </div>
                `).join("")}
            </div>
          </div>
          <div class="color-info">
            <div class="ci-item">
                <div class="ci-label">HEX</div>
                <div class="ci-val">${baseHex.toUpperCase()}</div>
            </div>
            <div class="ci-item">
                <div class="ci-label">RGB</div>
                <div class="ci-val">${r}, ${g}, ${b}</div>
            </div>
            <div class="ci-item">
                <div class="ci-label">HSL</div>
                <div class="ci-val">${Math.round(ch)}, ${Math.round(cs)}%, ${Math.round(cl)}%</div>
            </div>
            <div class="ci-item">
                <div class="ci-label">HSV</div>
                <div class="ci-val">${sv_h}, ${sv_s}%, ${sv_v}%</div>
            </div>
            <div class="ci-item">
                <div class="ci-label">Contrast (White)</div>
                <div class="ci-val">${cr_w.toFixed(2)}:1</div>
            </div>
            <div class="ci-item">
                <div class="ci-label">Contrast (Black)</div>
                <div class="ci-val">${cr_b.toFixed(2)}:1</div>
            </div>
          </div>
          <div class="a11y-section">
            <span style="font-size:11px;font-weight:700;color:#aaa;text-transform:uppercase;letter-spacing:0.08em">Accessibility:</span>
            <span class="a11y-badge ${wcagAA ? "a11y-pass" : "a11y-fail"}">WCAG AA ${wcagAA ? "PASS" : "FAIL"}</span>
            <span class="a11y-badge ${wcagAAA ? "a11y-pass" : "a11y-warn"}">WCAG AAA ${wcagAAA ? "PASS" : "PARTIAL"}</span>
            <span class="a11y-badge" style="background:#f1f5f9;color:#475569">Ratio: ${Math.max(cr_w, cr_b).toFixed(2)}:1</span>
          </div>
        </div>
    `;
  });
}

function copyHex(hex) {
  navigator.clipboard.writeText(hex);
}

function copyShadesCSS(shades, idx) {
  const steps = [
    "50",
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
    "950",
  ];

  const css = `:root {\n${shades.map((c, i) => `  --color-${idx + 1}-${steps[i] || i * 100}: ${c};`).join("\n")}\n}`;
  navigator.clipboard.writeText(css);
}

function exportCSS() {
  const all = document.querySelectorAll(".palette-row");
  const lines = [":root {"];

  all.forEach((_, i) => {
    const shades = Array.from(
      document.querySelectorAll(`.palette-row:nth-child(${i + 1}) .shade-chip`),
    ).map((c) => c.style.background);
  });

  navigator.clipboard.writeText("/* Palette CSS exported */");
}

function randomBase() {
  const h = Math.floor(Math.random() * 360),
    s = 50 + Math.floor(Math.random() * 40),
    l = 35 + Math.floor(Math.random() * 25);

  const hex = hslToHex(h, s, l);
  document.getElementById("baseColor").value = hex;
  generate();
}

function onHexInput(v) {
  if (/^#[0-9a-fA-F]{6}$/.test(v)) {
    document.getElementById("baseColor").value = v;
    generate();
  }
}

generate();
