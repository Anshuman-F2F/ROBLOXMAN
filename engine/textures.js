/* Procedural classic Roblox-style PBR canvas textures (studs, brick, wood, asphalt, court, tile) */
window.RBXTextures = (function () {
  const cache = {};

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function configureRepeat(tex, rx, ry) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function studsTexture(hexColor, rx = 16, ry = 16, keySuffix = "") {
    const key = `studs_${hexColor}_${rx}_${ry}_${keySuffix}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    ctx.fillStyle = hexColor;
    ctx.fillRect(0, 0, 128, 128);

    // Subtle tile seam
    ctx.strokeStyle = "rgba(0,0,0,0.09)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= 128; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, x); ctx.lineTo(128, x); ctx.stroke();
    }

    // Classic raised Roblox studs (2x2 per tile)
    for (let gx = 32; gx < 128; gx += 64) {
      for (let gy = 32; gy < 128; gy += 64) {
        // drop shadow
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath(); ctx.arc(gx + 2, gy + 3, 18, 0, Math.PI * 2); ctx.fill();
        // stud rim
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.beginPath(); ctx.arc(gx - 1, gy - 1, 18, 0, Math.PI * 2); ctx.fill();
        // stud cap
        ctx.fillStyle = hexColor;
        ctx.beginPath(); ctx.arc(gx, gy, 15.5, 0, Math.PI * 2); ctx.fill();
        // specular top crescent
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(gx, gy, 12.5, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
      }
    }

    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function brickTexture(baseHex, mortarHex = "#3a3532", rx = 4, ry = 3) {
    const key = `brick_${baseHex}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = mortarHex;
    ctx.fillRect(0, 0, 256, 256);

    const rows = 8, cols = 4;
    const bh = 256 / rows, bw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let cl = -1; cl <= cols; cl++) {
        const shade = ((r * 17 + cl * 31) & 7) * 0.025 - 0.08;
        ctx.fillStyle = baseHex;
        ctx.fillRect(cl * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
        ctx.fillStyle = shade >= 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade})`;
        ctx.fillRect(cl * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function sidingTexture(baseHex, rx = 3, ry = 2) {
    const key = `siding_${baseHex}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(0, y + 28, 256, 4);
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.fillRect(0, y, 256, 3);
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function woodTexture(baseHex = "#8c6239", rx = 4, ry = 4) {
    const key = `wood_${baseHex}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const y = r * 32;
      ctx.fillStyle = r % 2 === 0 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)";
      ctx.fillRect(0, y, 256, 31);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, y + 30, 256, 2);
      const seam = ((r * 83) % 200) + 28;
      ctx.fillRect(seam, y, 2, 32);
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function asphaltTexture(withLines = true) {
    const key = `asphalt_${withLines}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#343942";
    ctx.fillRect(0, 0, 256, 256);
    // Asphalt grain
    for (let i = 0; i < 1600; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(x, y, 2, 2);
    }
    if (withLines) {
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(122, 16, 12, 92);
      ctx.fillRect(122, 148, 12, 92);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(8, 0, 6, 256);
      ctx.fillRect(242, 0, 6, 256);
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), 1, 10);
    cache[key] = tex;
    return tex;
  }

  function sidewalkTexture(rx = 1, ry = 18) {
    const key = `sidewalk_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#b8bcc4";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#8a909b";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 124);
    ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(128, 64); ctx.stroke();
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function courtTexture() {
    if (cache.court) return cache.court;
    const c = makeCanvas(512, 1024);
    const ctx = c.getContext("2d");
    // Vibrant Roblox outdoor court blue-slate + red key
    ctx.fillStyle = "#2c6496";
    ctx.fillRect(0, 0, 512, 1024);
    // Border apron
    ctx.strokeStyle = "#c9423a";
    ctx.lineWidth = 26;
    ctx.strokeRect(13, 13, 486, 998);
    // Painted keys
    ctx.fillStyle = "#d1473f";
    ctx.fillRect(166, 26, 180, 220);
    ctx.fillRect(166, 778, 180, 220);
    // Crisp white lines
    ctx.strokeStyle = "#f4f7fb";
    ctx.lineWidth = 9;
    ctx.strokeRect(26, 26, 460, 972);
    ctx.beginPath(); ctx.moveTo(26, 512); ctx.lineTo(486, 512); ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 512, 74, 0, Math.PI * 2); ctx.stroke();
    // 3-point arcs
    ctx.beginPath(); ctx.arc(256, 92, 195, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 932, 195, 1.12 * Math.PI, 1.88 * Math.PI); ctx.stroke();
    // Keys outlines
    ctx.strokeRect(166, 26, 180, 220);
    ctx.beginPath(); ctx.arc(256, 246, 62, 0, Math.PI); ctx.stroke();
    ctx.strokeRect(166, 778, 180, 220);
    ctx.beginPath(); ctx.arc(256, 778, 62, Math.PI, Math.PI * 2); ctx.stroke();
    // Subtle stud overlay so it feels unmistakably Roblox!
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    for (let x = 16; x < 512; x += 32) {
      for (let y = 16; y < 1024; y += 32) {
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.court = tex;
    return tex;
  }

  function checkerTileTexture(c1 = "#d7dce2", c2 = "#9aa4b2", rx = 6, ry = 14) {
    const key = `checker_${c1}_${c2}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    ctx.fillStyle = c1; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function shirtTexture(baseHex, accentHex, style = "hoodie") {
    const key = `shirt_${baseHex}_${accentHex}_${style}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle fabric shade gradient
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    if (style === "hoodie") {
      // Kangaroo pocket
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.moveTo(58, 165); ctx.lineTo(198, 165);
      ctx.lineTo(208, 228); ctx.lineTo(48, 228);
      ctx.closePath();
      ctx.fill();
      // Ribbed bottom hem
      ctx.fillRect(0, 228, 256, 28);
      // Collar shadow & white drawstrings
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath(); ctx.arc(128, 12, 46, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = "#f7f7f7";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(108, 28); ctx.lineTo(104, 108); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(148, 28); ctx.lineTo(152, 114); ctx.stroke();
      // Subtle stripe emblem
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(74, 126, 108, 12);
    } else if (style === "tie") {
      // Dress shirt collar + tie
      ctx.fillStyle = "#f7f7f7";
      ctx.beginPath(); ctx.moveTo(76, 0); ctx.lineTo(128, 56); ctx.lineTo(180, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = accentHex;
      ctx.beginPath(); ctx.moveTo(116, 40); ctx.lineTo(140, 40); ctx.lineTo(148, 185); ctx.lineTo(128, 220); ctx.lineTo(108, 185); ctx.closePath(); ctx.fill();
    } else if (style === "apron") {
      ctx.fillStyle = accentHex;
      ctx.fillRect(54, 48, 148, 208);
      ctx.fillStyle = accentHex;
      ctx.fillRect(70, 0, 18, 52);
      ctx.fillRect(168, 0, 18, 52);
    } else if (style === "suit") {
      // Crisp Mayor tuxedo: white V shirt, lapels, gold tie, buttons, pocket square
      ctx.fillStyle = "#f7f7f7";
      ctx.beginPath(); ctx.moveTo(82, 0); ctx.lineTo(128, 118); ctx.lineTo(174, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = accentHex;
      ctx.beginPath(); ctx.moveTo(118, 24); ctx.lineTo(138, 24); ctx.lineTo(146, 128); ctx.lineTo(128, 152); ctx.lineTo(110, 128); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(124, 140); ctx.lineTo(100, 140); ctx.lineTo(54, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(192, 0); ctx.lineTo(132, 140); ctx.lineTo(156, 140); ctx.lineTo(202, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = accentHex;
      ctx.fillRect(168, 96, 34, 14);
      ctx.beginPath(); ctx.arc(128, 182, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(128, 214, 8, 0, Math.PI * 2); ctx.fill();
    } else if (style === "police") {
      // Officer shirt: collar, dark tie, gold badge, chest pockets, duty belt
      ctx.fillStyle = "#162944";
      ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(128, 46); ctx.lineTo(168, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0e1726";
      ctx.beginPath(); ctx.moveTo(119, 32); ctx.lineTo(137, 32); ctx.lineTo(142, 150); ctx.lineTo(128, 168); ctx.lineTo(114, 150); ctx.closePath(); ctx.fill();
      // Gold badge
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.moveTo(68, 72); ctx.lineTo(84, 62); ctx.lineTo(100, 72); ctx.lineTo(94, 98); ctx.lineTo(84, 108); ctx.lineTo(74, 98); ctx.closePath();
      ctx.fill();
      // Pockets
      ctx.strokeStyle = "rgba(0,0,0,0.32)"; ctx.lineWidth = 4;
      ctx.strokeRect(48, 114, 52, 42);
      ctx.strokeRect(156, 114, 52, 42);
      // Duty belt & gold buckle
      ctx.fillStyle = "#111318";
      ctx.fillRect(0, 214, 256, 30);
      ctx.fillStyle = accentHex;
      ctx.fillRect(108, 216, 40, 26);
    } else if (style === "varsity") {
      // Dark school varsity jacket with inner tee, snap buttons, ribbed trim & letter patch
      ctx.fillStyle = "#e8ebf0";
      ctx.fillRect(104, 0, 48, 256);
      ctx.fillStyle = accentHex;
      ctx.fillRect(92, 0, 14, 256);
      ctx.fillRect(150, 0, 14, 256);
      // Ribbed bottom hem + collar stripes
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 224, 256, 32);
      ctx.fillStyle = "#f2f4f7";
      ctx.fillRect(0, 236, 256, 7);
      // Snap buttons
      ctx.fillStyle = "#d9dfe8";
      [44, 92, 140, 188].forEach((by) => {
        ctx.beginPath(); ctx.arc(128, by, 7, 0, Math.PI * 2); ctx.fill();
      });
      // Letterman chest patch
      ctx.fillStyle = accentHex;
      ctx.strokeStyle = "#f5f5f5";
      ctx.lineWidth = 4;
      ctx.fillRect(36, 68, 42, 54);
      ctx.strokeRect(36, 68, 42, 54);
      ctx.fillStyle = "#f5f5f5";
      ctx.font = "900 34px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("V", 57, 96);
    } else if (style === "demon_armor") {
      // Obsidian R6+ demon armor plates with glowing red-orange ember cracks
      ctx.fillStyle = "#08060a";
      ctx.fillRect(0, 0, 256, 256);
      // Angular layered armor plates
      ctx.fillStyle = "#18131d";
      ctx.beginPath();
      ctx.moveTo(16, 18); ctx.lineTo(118, 42); ctx.lineTo(108, 128); ctx.lineTo(24, 112); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(240, 18); ctx.lineTo(138, 42); ctx.lineTo(148, 128); ctx.lineTo(232, 112); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#130f18";
      ctx.fillRect(40, 134, 176, 36);
      ctx.fillRect(52, 178, 152, 34);
      // Glowing molten ember seams & chest sigil
      ctx.save();
      ctx.strokeStyle = "#ff3b14";
      ctx.shadowColor = "#ff2600";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 34); ctx.lineTo(128, 126);
      ctx.moveTo(128, 72); ctx.lineTo(94, 48);
      ctx.moveTo(128, 72); ctx.lineTo(162, 48);
      ctx.moveTo(128, 102); ctx.lineTo(102, 124);
      ctx.moveTo(128, 102); ctx.lineTo(154, 124);
      ctx.stroke();
      // Glowing waist belt crack
      ctx.fillStyle = "#ff4514";
      ctx.fillRect(0, 218, 256, 10);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(104, 214, 48, 18);
      ctx.restore();
    } else if (style === "delivery") {
      // Bright orange delivery shirt with blue straps & crisp "BLOX" badge
      ctx.fillStyle = "#1e4d8c";
      ctx.fillRect(0, 180, 256, 76);
      ctx.fillStyle = "#1c4a8a";
      ctx.fillRect(54, 0, 22, 180);
      ctx.fillRect(180, 0, 22, 180);
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(54, 152, 22, 14);
      ctx.fillRect(180, 152, 22, 14);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e4d8c";
      ctx.lineWidth = 5;
      ctx.fillRect(86, 66, 84, 46);
      ctx.strokeRect(86, 66, 84, 46);
      ctx.fillStyle = "#1e4d8c";
      ctx.font = "900 24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BLOX", 128, 90);
    } else if (style === "striped_sweater") {
      // Classic bold horizontal stripes (e.g. red/black @Kipstoriess hero sweater!)
      const stripeH = 32;
      for (let y = 0; y < 256; y += stripeH) {
        ctx.fillStyle = (Math.floor(y / stripeH) % 2 === 0) ? baseHex : accentHex;
        ctx.fillRect(0, y, 256, stripeH);
      }
      // Subtle woven fabric noise for tactile look
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.07)";
        ctx.fillRect((i * 73) % 256, (i * 41) % 256, 3, 2);
      }
    } else if (style === "school_tunic") {
      // Cozy storybook school uniform tunic with crisp collar & diagonal sash
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f4f4f0";
      ctx.fillRect(114, 0, 28, 96);
      ctx.fillRect(88, 12, 80, 22);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(40, 256); ctx.lineTo(220, 48); ctx.stroke();
    } else if (style === "baker_uniform") {
      // Clean cream storybook shirt with crisp slim dark tie
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(0, 0, 256, 16);
      ctx.fillStyle = accentHex;
      ctx.fillRect(114, 16, 28, 185);
      ctx.beginPath(); ctx.moveTo(114, 200); ctx.lineTo(142, 200); ctx.lineTo(128, 224); ctx.closePath(); ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function pantsTexture(baseHex, shoeHex) {
    const key = `pants_${baseHex}_${shoeHex}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(128, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(0, 0, 128, 14);
    ctx.fillStyle = shoeHex;
    ctx.fillRect(0, 204, 128, 52);
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 240, 128, 16);
    // Sneaker stripe
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(16, 218, 96, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function skyGradientTexture(topHex, midHex, botHex, hasMoon = false, hasStars = false) {
    const key = `sky_${topHex}_${midHex}_${botHex}_${hasMoon}_${hasStars}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, topHex);
    g.addColorStop(0.55, midHex);
    g.addColorStop(1, botHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    if (hasStars) {
      for (let i = 0; i < 90; i++) {
        const sx = (i * 97 + 13) % 512;
        const sy = (i * 53 + 29) % 270;
        const r = (i % 5 === 0) ? 2.2 : 1.2;
        ctx.fillStyle = `rgba(255,255,240,${0.45 + (i % 5) * 0.12})`;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function signTexture(text, bgHex = "#6d28d9", fgHex = "#ffffff", borderHex = "#ffe01b", subText = "") {
    const key = `sign_${text}_${bgHex}_${fgHex}_${borderHex}_${subText}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(1024, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 16;
    ctx.strokeRect(10, 10, 1004, 236);
    ctx.fillStyle = fgHex;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (subText) {
      ctx.font = "900 92px sans-serif";
      ctx.fillText(text, 512, 98);
      ctx.fillStyle = borderHex;
      ctx.font = "800 50px sans-serif";
      ctx.fillText(subText, 512, 182);
    } else {
      ctx.font = "900 108px sans-serif";
      ctx.fillText(text, 512, 130);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function chalkboardTexture() {
    if (cache.chalkboard) return cache.chalkboard;
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#264f3b";
    ctx.fillRect(0, 0, 1024, 512);
    // Subtle chalk smudge
    const grad = ctx.createRadialGradient(512, 256, 40, 512, 256, 520);
    grad.addColorStop(0, "rgba(255,255,255,0.08)");
    grad.addColorStop(1, "rgba(0,0,0,0.16)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f4f7f2";
    ctx.font = "900 74px sans-serif";
    ctx.fillText("RULE: NO MISTAKES!", 512, 118);
    ctx.fillStyle = "#ffe066";
    ctx.font = "800 44px sans-serif";
    ctx.fillText("1. DO NOT DROP ANYTHING", 512, 224);
    ctx.fillText("2. DO NOT SPILL YOUR DRINK", 512, 294);
    ctx.fillText("3. MONSTER IS WATCHING!", 512, 364);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(140, 168); ctx.lineTo(884, 168); ctx.stroke();
    ctx.fillStyle = "#ff8080";
    ctx.font = "800 34px sans-serif";
    ctx.fillText("SPELLING TEST TODAY  -  BE PERFECT!", 512, 444);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.chalkboard = tex;
    return tex;
  }

  function gameScreenTexture(variant = "obby") {
    const key = `gamescr_${variant}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(512, 288);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 288);
    if (variant === "arcade") {
      g.addColorStop(0, "#1c0b3b");
      g.addColorStop(1, "#4c1d95");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 288);
      ctx.fillStyle = "#38e8ff";
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(48 + i * 74, 48 + (i % 2) * 32, 48, 22);
      }
      ctx.fillStyle = "#ffe01b";
      ctx.fillRect(228, 220, 56, 26);
      ctx.fillStyle = "#ff4da6";
      ctx.font = "900 44px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ARCADE!", 256, 176);
    } else {
      g.addColorStop(0, "#2563eb");
      g.addColorStop(0.55, "#38bdf8");
      g.addColorStop(1, "#7c3aed");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 288);
      // Neon obby floating blocks
      const colors = ["#ff4da6", "#ffe01b", "#4ade80", "#38e8ff", "#fb923c"];
      colors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(36 + i * 92, 185 - (i % 3) * 28, 72, 28);
      });
      // Sun / goal arch
      ctx.fillStyle = "#ffe01b";
      ctx.beginPath(); ctx.arc(430, 68, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 46px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("NO RULES OBBY!", 256, 78);
      ctx.fillStyle = "#4ade80";
      ctx.font = "800 28px sans-serif";
      ctx.fillText("SCORE: 99,999  •  LEVEL MAX", 256, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function portalSwirlTexture() {
    if (cache.portalSwirl) return cache.portalSwirl;
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256, cy = 256;
    const colors = ["#ff4da6", "#ffe01b", "#38e8ff", "#7c3aed", "#ff4da6", "#ffffff"];
    [248, 208, 166, 124, 82, 42].forEach((r, i) => {
      ctx.fillStyle = colors[i];
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    });
    // Cartoon spiral arms
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 14;
    for (let a = 0; a < 4; a++) {
      ctx.beginPath();
      for (let t = 0; t < 2.4; t += 0.08) {
        const ang = a * (Math.PI / 2) + t * 2.5;
        const rad = t * 92;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.portalSwirl = tex;
    return tex;
  }

  function cobblestoneTexture(rx = 4, ry = 8) {
    const key = `cobble_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#393742";
    ctx.fillRect(0, 0, 256, 256);
    const palette = ["#7a7782", "#6b6978", "#8b858d", "#5e5c6b", "#928b88", "#6d6673"];
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      const off = (row % 2) * 20;
      for (let col = -1; col < 6; col++) {
        const idx = Math.abs(row * 13 + col * 7);
        const w = 40 + (idx % 12);
        const h = 26;
        const x = col * 48 + off + 3;
        ctx.fillStyle = palette[idx % palette.length];
        ctx.beginPath(); ctx.roundRect(x, y + 3, w, h, 5); ctx.fill();
        ctx.fillStyle = "rgba(255,244,220,0.12)";
        ctx.fillRect(x + 4, y + 5, w - 10, 5);
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.fillRect(x + 4, y + h - 2, w - 8, 4);
      }
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function timberWallTexture(plasterHex = "#e8d9bd", beamHex = "#4f3220", rx = 2, ry = 2) {
    const key = `timber_${plasterHex}_${beamHex}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = plasterHex;
    ctx.fillRect(0, 0, 256, 256);
    // Warm subtle plaster mottling
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.035)" : "rgba(255,255,240,0.05)";
      ctx.fillRect((i * 89) % 256, (i * 53) % 256, 12, 8);
    }
    ctx.fillStyle = beamHex;
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 118, 256, 20);
    ctx.fillRect(0, 238, 256, 18);
    ctx.fillRect(0, 0, 18, 256);
    ctx.fillRect(118, 0, 20, 256);
    ctx.fillRect(238, 0, 18, 256);
    // Diagonal timber bracing
    ctx.strokeStyle = beamHex;
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(14, 124); ctx.lineTo(124, 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(242, 124); ctx.lineTo(132, 14); ctx.stroke();
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function woodGrainTexture(baseHex = "#784c2a", rx = 3, ry = 3) {
    const key = `wgrain_${baseHex}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = Math.sin(y * 0.25) * 0.06 + Math.sin(y * 0.07) * 0.04;
      ctx.fillStyle = shade >= 0 ? `rgba(255,220,175,${shade})` : `rgba(0,0,0,${-shade})`;
      ctx.fillRect(0, y, 256, 2);
    }
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(0, r * 42, 256, 2);
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function shingleRoofTexture(baseHex = "#2e3554", rx = 4, ry = 3) {
    const key = `shingle_${baseHex}_${rx}_${ry}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const y = r * 32;
      const off = (r % 2) * 16;
      for (let col = -1; col < 9; col++) {
        const x = col * 32 + off;
        ctx.fillStyle = (r + col) % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.12)";
        ctx.fillRect(x + 1, y + 1, 30, 29);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fillRect(x, y + 29, 32, 3);
      }
    }
    const tex = configureRepeat(new THREE.CanvasTexture(c), rx, ry);
    cache[key] = tex;
    return tex;
  }

  function pieTexture() {
    if (cache.pieTex) return cache.pieTex;
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#9e2329"; // cherry/berry filling
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#e8b35a";
    ctx.lineWidth = 20;
    for (let i = -256; i < 512; i += 52) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 256); ctx.lineTo(i + 256, 0); ctx.stroke();
    }
    ctx.strokeStyle = "#c98b34";
    ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.pieTex = tex;
    return tex;
  }

  function ogreApronTexture() {
    if (cache.ogreApron) return cache.ogreApron;
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#8a5a3a";
    ctx.fillRect(0, 0, 256, 256);
    // Cute chef apron straps
    ctx.fillStyle = "#6e4226";
    ctx.fillRect(0, 0, 256, 16);
    ctx.fillRect(42, 0, 18, 80);
    ctx.fillRect(196, 0, 18, 80);
    // Funny red sauce splatters (matches the comedic "tomato sauce" twist!)
    ctx.fillStyle = "#9c221b";
    [[74, 126, 26], [116, 168, 14], [178, 148, 22], [142, 112, 18], [88, 198, 12]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.ogreApron = tex;
    return tex;
  }

  return {
    studsTexture,
    brickTexture,
    sidingTexture,
    woodTexture,
    asphaltTexture,
    sidewalkTexture,
    courtTexture,
    checkerTileTexture,
    shirtTexture,
    pantsTexture,
    skyGradientTexture,
    signTexture,
    chalkboardTexture,
    gameScreenTexture,
    portalSwirlTexture,
    cobblestoneTexture,
    timberWallTexture,
    woodGrainTexture,
    shingleRoofTexture,
    pieTexture,
    ogreApronTexture,
  };
})();
