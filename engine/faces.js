/* Crisp 512x512 canvas-drawn classic Roblox decal faces (19 expressions + talking lip-sync!) */
window.RBXFaces = (function () {
  const cache = {};

  function createFaceTexture(skinHex, expression, talkOpen = false, blink = false, transparentBg = false) {
    const key = `${skinHex}_${expression}_${talkOpen ? 1 : 0}_${blink ? 1 : 0}_${transparentBg ? "T" : "O"}`;
    if (cache[key]) return cache[key];

    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    if (transparentBg) {
      ctx.clearRect(0, 0, 512, 512);
    } else {
      // Solid skin base
      ctx.fillStyle = skinHex;
      ctx.fillRect(0, 0, 512, 512);

      // Subtle soft cheek shading for depth
      const cg = ctx.createRadialGradient(256, 260, 40, 256, 260, 270);
      cg.addColorStop(0, "rgba(255,255,255,0.06)");
      cg.addColorStop(1, "rgba(0,0,0,0.10)");
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, 512, 512);
    }

    if (expression === "no_face") {
      // Baseplate eerie faceless horror!
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      cache[key] = tex;
      return tex;
    }

    const ink = "#141416";
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const exL = 178, exR = 334, ey = 225;

    function drawOvalEyes(rx = 19, ry = 30, pupilHighlight = true) {
      if (blink || expression === "sleep") {
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(exL, ey + 8, 24, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(exR, ey + 8, 24, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
        return;
      }
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.ellipse(exL, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(exR, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      if (pupilHighlight) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(exL - rx * 0.28, ey - ry * 0.28, Math.max(rx * 0.34, 5), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(exR - rx * 0.28, ey - ry * 0.28, Math.max(rx * 0.34, 5), 0, Math.PI * 2); ctx.fill();
      }
    }

    function drawBigWhiteEyes(radius = 42, pupilR = 14, offsetY = 0) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 11;
      [exL, exR].forEach((x) => {
        ctx.beginPath(); ctx.arc(x, ey + offsetY, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(x, ey + offsetY, pupilR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
      });
    }

    function drawBrows(l1, l2, r1, r2, width = 14) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); ctx.stroke();
    }

    switch (expression) {
      case "happy":
        drawOvalEyes(18, 28);
        drawBrows([146, 174], [206, 168], [306, 168], [366, 174], 11);
        ctx.lineWidth = 15;
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.beginPath(); ctx.arc(256, 300, 56, 0, Math.PI); ctx.fill();
          ctx.fillStyle = "#e05a65";
          ctx.beginPath(); ctx.ellipse(256, 338, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(256, 282, 68, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke();
        }
        break;

      case "laugh":
        ctx.lineWidth = 15;
        ctx.beginPath(); ctx.arc(exL, ey + 10, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(exR, ey + 10, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(256, 290, 74, 0, Math.PI); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f25c66";
        ctx.beginPath(); ctx.ellipse(256, 336, 42, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(194, 292, 124, 18);
        break;

      case "smug":
        drawOvalEyes(18, 24);
        drawBrows([142, 178], [206, 186], [306, 168], [368, 152], 14);
        ctx.lineWidth = 14;
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.beginPath(); ctx.ellipse(264, 316, 44, 22, -0.08, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(192, 318);
          ctx.quadraticCurveTo(268, 342, 334, 294);
          ctx.stroke();
        }
        break;

      case "shock":
        drawBigWhiteEyes(45, 11, -8);
        drawBrows([134, 148], [202, 130], [310, 130], [378, 148], 13);
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.ellipse(256, 336, talkOpen ? 46 : 38, talkOpen ? 56 : 48, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#c94c5a";
        ctx.beginPath(); ctx.ellipse(256, 360, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "panic":
        drawBigWhiteEyes(46, 9, -6);
        drawBrows([138, 132], [206, 158], [306, 158], [374, 132], 14);
        // Sweat drop
        ctx.fillStyle = "#5ad4ff";
        ctx.beginPath(); ctx.moveTo(395, 165); ctx.quadraticCurveTo(422, 205, 395, 222); ctx.quadraticCurveTo(368, 205, 395, 165); ctx.fill();
        // Wavy terrified mouth
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.roundRect(184, 304, 144, 68, 26); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(198, 312, 116, 18);
        ctx.fillRect(198, 344, 116, 16);
        break;

      case "sad":
        drawOvalEyes(19, 26);
        drawBrows([142, 186], [206, 162], [306, 162], [370, 186], 13);
        ctx.lineWidth = 14;
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.beginPath(); ctx.ellipse(256, 334, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(256, 370, 62, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
        }
        break;

      case "cry":
        drawOvalEyes(18, 22);
        drawBrows([142, 184], [208, 154], [304, 154], [370, 184], 14);
        // Tears
        ctx.fillStyle = "#56ccf2";
        ctx.fillRect(exL - 14, ey + 20, 28, 118);
        ctx.fillRect(exR - 14, ey + 20, 28, 118);
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.ellipse(256, 342, 56, 34, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "angry":
        drawOvalEyes(19, 22, false);
        drawBrows([138, 156], [216, 198], [296, 198], [374, 156], 18);
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.beginPath(); ctx.roundRect(192, 304, 128, 52, 12); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(202, 312, 108, 16);
        } else {
          ctx.lineWidth = 16;
          ctx.beginPath(); ctx.moveTo(192, 336); ctx.quadraticCurveTo(256, 304, 320, 336); ctx.stroke();
        }
        break;

      case "suspicious":
        // Narrowed side-eye
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 10;
        ctx.fillRect(exL - 36, ey - 10, 72, 26); ctx.strokeRect(exL - 36, ey - 10, 72, 26);
        ctx.fillRect(exR - 36, ey - 10, 72, 26); ctx.strokeRect(exR - 36, ey - 10, 72, 26);
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(exL + 16, ey + 3, 10, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(exR + 16, ey + 3, 10, 0, Math.PI * 2); ctx.fill();
        drawBrows([140, 184], [212, 188], [302, 178], [372, 162], 14);
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(204, 328); ctx.lineTo(308, 318); ctx.stroke();
        break;

      case "deadpan":
        drawOvalEyes(17, 16, false);
        drawBrows([146, 192], [208, 192], [304, 192], [366, 192], 12);
        ctx.lineWidth = 13;
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.fillRect(216, 316, 80, 24);
        } else {
          ctx.beginPath(); ctx.moveTo(212, 324); ctx.lineTo(300, 324); ctx.stroke();
        }
        break;

      case "wink":
        drawOvalEyes(18, 28);
        // Paint over right eye with wink
        ctx.fillStyle = skinHex;
        ctx.fillRect(exR - 34, ey - 36, 68, 72);
        ctx.strokeStyle = ink; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(exR, ey + 6, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(256, 286, 66, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke();
        break;

      case "creep":
        // Tall unblinking tiny pupils
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = ink; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(exL, ey, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(exR, ey, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(exL, ey, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(exR, ey, 7, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(154, 322); ctx.quadraticCurveTo(256, 368, 358, 322); ctx.stroke();
        break;

      case "eerie_smile":
        // Iconic Baseplate uncanny stretched smile
        ctx.fillStyle = "#08080a";
        ctx.beginPath(); ctx.ellipse(exL, ey - 10, 22, 42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey - 10, 22, 42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ff4444";
        ctx.beginPath(); ctx.arc(exL, ey - 10, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(exR, ey - 10, 6, 0, Math.PI * 2); ctx.fill();
        // Stretched grin
        ctx.fillStyle = "#08080a";
        ctx.beginPath();
        ctx.moveTo(92, 290);
        ctx.quadraticCurveTo(256, 446, 420, 290);
        ctx.quadraticCurveTo(256, 362, 92, 290);
        ctx.fill();
        ctx.fillStyle = "#f2f2f2";
        for (let tx = 136; tx <= 356; tx += 36) {
          ctx.fillRect(tx, 330, 22, 26);
        }
        break;

      case "villain_grin": {
        // Exaggerated manga/comic unhinged bully grin (@JustStudsStudios style!)
        // Dark forehead shadow arc across brow ridge for anime menace
        ctx.save();
        const sg = ctx.createLinearGradient(0, 70, 0, 220);
        sg.addColorStop(0, "rgba(18, 12, 24, 0.58)");
        sg.addColorStop(1, "rgba(18, 12, 24, 0.0)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, 512, 230);
        ctx.restore();

        // Sharp manic angled eyes
        [
          { cx: exL, dir: 1 },
          { cx: exR, dir: -1 },
        ].forEach(({ cx, dir }) => {
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.moveTo(cx - 48 * dir, ey - 26);
          ctx.lineTo(cx + 42 * dir, ey + 6);
          ctx.quadraticCurveTo(cx + 24 * dir, ey + 46, cx - 22 * dir, ey + 34);
          ctx.quadraticCurveTo(cx - 48 * dir, ey + 18, cx - 48 * dir, ey - 26);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Tiny unhinged constricted pupil with sharp crimson glint
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(cx + 6 * dir, ey + 10, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ff4d4d";
          ctx.beginPath();
          ctx.arc(cx + 8 * dir, ey + 8, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Under-eye manic stress line
          ctx.strokeStyle = "rgba(20, 14, 22, 0.72)";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(cx, ey + 30, 32, Math.PI * 0.22, Math.PI * 0.78);
          ctx.stroke();
        });

        // Thick jagged manic eyebrows
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.moveTo(108, 128);
        ctx.lineTo(226, 198);
        ctx.lineTo(212, 214);
        ctx.lineTo(102, 152);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(404, 128);
        ctx.lineTo(286, 198);
        ctx.lineTo(300, 214);
        ctx.lineTo(410, 152);
        ctx.closePath();
        ctx.fill();

        // Huge unhinged crescent grin with sharp triangular teeth
        const drop = talkOpen ? 446 : 418;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(88, 282);
        ctx.quadraticCurveTo(256, 338, 424, 282);
        ctx.quadraticCurveTo(392, drop, 256, drop + 10);
        ctx.quadraticCurveTo(120, drop, 88, 282);
        ctx.closePath();
        ctx.fillStyle = "#160a10";
        ctx.fill();
        ctx.clip();

        // Upper sharp jagged teeth
        ctx.fillStyle = "#f9fafc";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(82, 270);
        const topPts = [
          [116, 336], [148, 294], [182, 344], [218, 298], [256, 348],
          [294, 298], [330, 344], [364, 294], [396, 336], [430, 270],
        ];
        topPts.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineTo(430, 240);
        ctx.lineTo(82, 240);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lower sharp jagged teeth
        ctx.beginPath();
        ctx.moveTo(106, drop + 18);
        const botPts = [
          [144, drop - 34], [180, drop + 2], [218, drop - 36], [256, drop + 2],
          [294, drop - 36], [332, drop + 2], [368, drop - 34], [406, drop + 18],
        ];
        botPts.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineTo(406, drop + 50);
        ctx.lineTo(106, drop + 50);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Crisp heavy grin outline & cheek crease lines
        ctx.strokeStyle = ink;
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(88, 282);
        ctx.quadraticCurveTo(256, 338, 424, 282);
        ctx.quadraticCurveTo(392, drop, 256, drop + 10);
        ctx.quadraticCurveTo(120, drop, 88, 282);
        ctx.closePath();
        ctx.stroke();

        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(76, 266); ctx.quadraticCurveTo(64, 290, 82, 314); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(436, 266); ctx.quadraticCurveTo(448, 290, 430, 314); ctx.stroke();
        break;
      }

      case "demon_eyes": {
        // Pitch-black void face + blazing red-orange glowing eyes + thin jagged glowing grin
        ctx.fillStyle = "#040205";
        ctx.fillRect(0, 0, 512, 512);

        // Subtle fiery ambient bleed around eye sockets
        const glowGrad = ctx.createRadialGradient(256, 250, 18, 256, 250, 230);
        glowGrad.addColorStop(0, "rgba(255, 68, 12, 0.24)");
        glowGrad.addColorStop(0.55, "rgba(180, 20, 10, 0.10)");
        glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, 512, 512);

        // Helper for glowing demon slit eyes
        function drawDemonEye(cx, dir) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cx - 64 * dir, ey - 38);
          ctx.quadraticCurveTo(cx + 8 * dir, ey - 28, cx + 56 * dir, ey + 26);
          ctx.quadraticCurveTo(cx + 12 * dir, ey + 52, cx - 36 * dir, ey + 20);
          ctx.quadraticCurveTo(cx - 60 * dir, ey - 4, cx - 64 * dir, ey - 38);
          ctx.closePath();

          // Outer crimson blaze
          ctx.shadowColor = "#ff2200";
          ctx.shadowBlur = 34;
          ctx.fillStyle = "#ff2a08";
          ctx.fill();

          // Fiery orange mid core
          ctx.shadowColor = "#ff7a00";
          ctx.shadowBlur = 18;
          ctx.fillStyle = "#ff7a14";
          ctx.beginPath();
          ctx.moveTo(cx - 46 * dir, ey - 20);
          ctx.quadraticCurveTo(cx + 8 * dir, ey - 10, cx + 40 * dir, ey + 22);
          ctx.quadraticCurveTo(cx + 4 * dir, ey + 34, cx - 26 * dir, ey + 14);
          ctx.closePath();
          ctx.fill();

          // White-hot blazing slit core
          ctx.shadowColor = "#ffe89e";
          ctx.shadowBlur = 10;
          ctx.fillStyle = "#fff4bd";
          ctx.beginPath();
          ctx.ellipse(cx + 4 * dir, ey + 6, 15, 6, dir * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        drawDemonEye(162, 1);
        drawDemonEye(350, -1);

        // Thin jagged glowing demon grin
        const grinY = talkOpen ? 368 : 352;
        const zig = [
          [78, 304],
          [116, grinY - 12],
          [148, grinY - 30],
          [184, grinY + 8],
          [220, grinY - 14],
          [256, grinY + (talkOpen ? 22 : 12)],
          [292, grinY - 14],
          [328, grinY + 8],
          [364, grinY - 30],
          [396, grinY - 12],
          [434, 304],
        ];
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "miter";
        // Outer red-orange glow
        ctx.shadowColor = "#ff2400";
        ctx.shadowBlur = 28;
        ctx.strokeStyle = "#ff2e0a";
        ctx.lineWidth = talkOpen ? 20 : 14;
        ctx.beginPath();
        zig.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();

        // Inner fiery orange blade
        ctx.shadowColor = "#ff8800";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#ff8c1a";
        ctx.lineWidth = talkOpen ? 10 : 7;
        ctx.stroke();

        // Hot yellow-white core line
        ctx.shadowBlur = 4;
        ctx.strokeStyle = "#fff1b8";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
        break;
      }

      case "anime_smirk": {
        // Confident half-lid anime eyes with cool shadow glint + cocky diagonal smirk
        [
          { cx: exL, dir: 1 },
          { cx: exR, dir: -1 },
        ].forEach(({ cx, dir }) => {
          if (blink) {
            ctx.strokeStyle = ink;
            ctx.lineWidth = 14;
            ctx.beginPath(); ctx.moveTo(cx - 38, ey + 6); ctx.lineTo(cx + 38, ey + 2); ctx.stroke();
            return;
          }
          // Upper heavy half-lid sclera cut
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(cx - 42, ey - 10);
          ctx.lineTo(cx + 42, ey - 4 * dir - 6);
          ctx.quadraticCurveTo(cx + 28, ey + 28, cx, ey + 28);
          ctx.quadraticCurveTo(cx - 32, ey + 24, cx - 42, ey - 10);
          ctx.closePath();
          ctx.fill();

          // Sharp dark iris + tiny crisp white catchlight
          ctx.fillStyle = "#181822";
          ctx.beginPath(); ctx.ellipse(cx + 4, ey + 9, 15, 16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ff4444";
          ctx.beginPath(); ctx.arc(cx + 4, ey + 11, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(cx - 3, ey + 3, 5.5, 0, Math.PI * 2); ctx.fill();

          // Thick angled half-lid upper lash
          ctx.strokeStyle = ink;
          ctx.lineWidth = 15;
          ctx.beginPath();
          ctx.moveTo(cx - 44, ey - 12);
          ctx.lineTo(cx + 44, ey - 6 * dir - 4);
          ctx.stroke();

          // Crisp thin lower lid line
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(cx - 24, ey + 26);
          ctx.quadraticCurveTo(cx, ey + 32, cx + 24, ey + 24);
          ctx.stroke();
        });

        // Cool slightly cocked brows
        drawBrows([136, 174], [218, 186], [294, 184], [378, 154], 14);

        // Cocky diagonal smirk
        ctx.strokeStyle = ink;
        ctx.lineWidth = 14;
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.moveTo(192, 326);
          ctx.quadraticCurveTo(268, 358, 342, 296);
          ctx.quadraticCurveTo(278, 320, 192, 326);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#f9fafc";
          ctx.fillRect(228, 314, 72, 10);
        } else {
          ctx.beginPath();
          ctx.moveTo(196, 326);
          ctx.quadraticCurveTo(274, 342, 346, 286);
          ctx.stroke();
          // Tiny cheek dimple flick at corner
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(344, 274);
          ctx.lineTo(356, 294);
          ctx.stroke();
        }
        break;
      }

      case "demon_glare": {
        // Pitch-black socket face with razor glowing crimson/white slit eyes + sharp grin
        ctx.fillStyle = "#040206";
        ctx.fillRect(0, 0, 512, 512);

        // Deep crimson socket bleed
        const sg = ctx.createRadialGradient(256, 232, 16, 256, 232, 240);
        sg.addColorStop(0, "rgba(255, 32, 48, 0.28)");
        sg.addColorStop(0.55, "rgba(150, 10, 26, 0.12)");
        sg.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, 512, 512);

        function drawRazorEye(cx, dir) {
          ctx.save();
          // Outer crimson slash
          ctx.shadowColor = "#ff1828";
          ctx.shadowBlur = 32;
          ctx.fillStyle = "#ff2030";
          ctx.beginPath();
          ctx.moveTo(cx - 72 * dir, ey - 32);
          ctx.lineTo(cx + 62 * dir, ey + 18);
          ctx.lineTo(cx - 20 * dir, ey + 24);
          ctx.closePath();
          ctx.fill();

          // White-hot razor slit core
          ctx.shadowColor = "#ffffff";
          ctx.shadowBlur = 14;
          ctx.fillStyle = "#fff8f8";
          ctx.beginPath();
          ctx.moveTo(cx - 56 * dir, ey - 20);
          ctx.lineTo(cx + 48 * dir, ey + 14);
          ctx.lineTo(cx - 14 * dir, ey + 14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        drawRazorEye(168, 1);
        drawRazorEye(344, -1);

        // Sharp gleaming crescent grin
        const gY = talkOpen ? 378 : 352;
        ctx.save();
        ctx.shadowColor = "#ff2434";
        ctx.shadowBlur = 22;
        ctx.strokeStyle = "#ff2e3e";
        ctx.lineWidth = talkOpen ? 18 : 13;
        ctx.beginPath();
        ctx.moveTo(104, 312);
        ctx.quadraticCurveTo(256, gY + 34, 408, 312);
        ctx.stroke();

        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 8;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = talkOpen ? 8 : 5;
        ctx.beginPath();
        ctx.moveTo(122, 316);
        ctx.quadraticCurveTo(256, gY + 26, 390, 316);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case "amazed":
        drawBigWhiteEyes(40, 16, -4);
        drawBrows([138, 146], [206, 134], [306, 134], [374, 146], 12);
        // Sparkling highlights inside eyes
        ctx.fillStyle = "#ffe01b";
        [exL - 12, exR - 12].forEach((sx) => {
          ctx.beginPath(); ctx.arc(sx, ey - 14, 9, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.ellipse(256, 336, 42, 34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ff6b7a";
        ctx.beginPath(); ctx.ellipse(256, 354, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "relieved":
        ctx.lineWidth = 13;
        ctx.beginPath(); ctx.arc(exL, ey + 6, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(exR, ey + 6, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        drawBrows([144, 172], [206, 164], [306, 164], [368, 172], 11);
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(256, 286, 62, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke();
        // Cute blush ovals
        ctx.fillStyle = "rgba(255, 110, 130, 0.35)";
        ctx.beginPath(); ctx.ellipse(126, 280, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(386, 280, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "monster_smile":
      case "monster_talk": {
        // Big goofy bright monster eyes with cute yellow-gold ring
        [exL, exR].forEach((x) => {
          ctx.fillStyle = "#fff9c4";
          ctx.strokeStyle = "#180a2e";
          ctx.lineWidth = 12;
          ctx.beginPath(); ctx.arc(x, ey - 18, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#180a2e";
          ctx.beginPath(); ctx.arc(x, ey - 14, 24, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(x - 10, ey - 24, 10, 0, Math.PI * 2); ctx.fill();
        });
        drawBrows([130, 142], [204, 152], [308, 152], [382, 142], 14);
        // Huge goofy smiling mouth
        const mH = talkOpen ? 92 : 76;
        ctx.fillStyle = "#2d0b4e";
        ctx.strokeStyle = "#180a2e";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(256, 294, mH + 34, 0.05 * Math.PI, 0.95 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute rounded white cartoon teeth along top
        ctx.fillStyle = "#ffffff";
        for (let tx = 176; tx <= 304; tx += 36) {
          ctx.beginPath();
          ctx.roundRect(tx, 298, 28, 28, 8);
          ctx.fill();
        }
        // Happy pink tongue
        ctx.fillStyle = "#ff5c93";
        ctx.beginPath(); ctx.ellipse(256, 294 + mH - 12, 48, 24, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case "monster_peek": {
        // Mischievous glowing yellow-white eyes peeking from behind buildings
        [exL, exR].forEach((x) => {
          ctx.fillStyle = "#ffe866";
          ctx.strokeStyle = "#180a2e";
          ctx.lineWidth = 12;
          ctx.beginPath(); ctx.arc(x, ey - 16, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#180a2e";
          ctx.beginPath(); ctx.arc(x + 8, ey - 12, 18, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(x - 2, ey - 22, 8, 0, Math.PI * 2); ctx.fill();
        });
        drawBrows([128, 128], [212, 162], [300, 162], [384, 128], 15);
        // Wide cheeky toothy grin
        ctx.fillStyle = "#2d0b4e";
        ctx.strokeStyle = "#180a2e";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.roundRect(142, 304, 228, 84, 38);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        for (let tx = 166; tx <= 316; tx += 36) {
          ctx.beginPath();
          ctx.roundRect(tx, 308, 26, 28, 6);
          ctx.fill();
        }
        ctx.fillStyle = "#ff5c93";
        ctx.beginPath(); ctx.ellipse(256, 370, 56, 18, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case "monster_gulp": {
        // Cartoon giant open swallowing mouth with fun spiral interior!
        [exL, exR].forEach((x) => {
          ctx.fillStyle = "#fff9c4";
          ctx.strokeStyle = "#180a2e";
          ctx.lineWidth = 12;
          ctx.beginPath(); ctx.arc(x, ey - 46, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#180a2e";
          ctx.beginPath(); ctx.arc(x, ey - 44, 19, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(x - 8, ey - 52, 8, 0, Math.PI * 2); ctx.fill();
        });
        // Giant round cartoon mouth portal
        ctx.fillStyle = "#2c064a";
        ctx.strokeStyle = "#180a2e";
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.ellipse(256, 344, 152, 134, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Colorful swirl rings inside mouth (totally cartoonish & non-graphic!)
        const ringCols = ["#ff4da6", "#7c3aed", "#38e8ff", "#ffe01b"];
        [118, 90, 62, 36].forEach((r, idx) => {
          ctx.fillStyle = ringCols[idx];
          ctx.beginPath(); ctx.ellipse(256, 344, r, r * 0.88, 0, 0, Math.PI * 2); ctx.fill();
        });
        // Cute rounded white teeth on top rim
        ctx.fillStyle = "#ffffff";
        [176, 224, 272, 320].forEach((tx) => {
          ctx.beginPath(); ctx.roundRect(tx - 16, 214, 32, 30, 8); ctx.fill();
        });
        break;
      }

      case "monster_shock": {
        [exL, exR].forEach((x) => {
          ctx.fillStyle = "#fff9c4";
          ctx.strokeStyle = "#180a2e";
          ctx.lineWidth = 12;
          ctx.beginPath(); ctx.arc(x, ey - 16, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#180a2e";
          ctx.beginPath(); ctx.arc(x, ey - 16, 14, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = "#2d0b4e";
        ctx.strokeStyle = "#180a2e";
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(256, 344, 52, 62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }

      case "story_neutral":
        // Clean minimalist @Kipstoriess face: crisp dark dot eyes + subtle mouth line
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(exL, ey + 6, 20, 29, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey + 6, 20, 29, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#18141a";
        ctx.lineWidth = 14;
        if (talkOpen) {
          ctx.beginPath(); ctx.ellipse(256, 326, 28, 18, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(206, 328); ctx.lineTo(306, 328); ctx.stroke();
        }
        break;

      case "story_happy":
        // Bright open smile with joyful eyes (like Kipstoriess village run!)
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(exL, ey + 6, 20, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey + 6, 20, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#18141a";
        ctx.strokeStyle = "#18141a";
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.arc(256, 300, 52, 0.08 * Math.PI, 0.92 * Math.PI); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#df6e7a";
        ctx.beginPath(); ctx.ellipse(256, 334, 28, 13, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "story_squint":
        // Iconic > < squinting eyes + flat/happy mouth
        ctx.strokeStyle = "#18141a";
        ctx.lineWidth = 13;
        ctx.beginPath(); ctx.moveTo(exL - 28, ey - 16); ctx.lineTo(exL + 20, ey + 6); ctx.lineTo(exL - 28, ey + 28); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(exR + 28, ey - 16); ctx.lineTo(exR - 20, ey + 6); ctx.lineTo(exR + 28, ey + 28); ctx.stroke();
        if (talkOpen) {
          ctx.fillStyle = "#18141a";
          ctx.beginPath(); ctx.arc(256, 304, 48, 0.08 * Math.PI, 0.92 * Math.PI); ctx.closePath(); ctx.fill();
        } else {
          ctx.lineWidth = 14;
          ctx.beginPath(); ctx.moveTo(208, 326); ctx.lineTo(304, 326); ctx.stroke();
        }
        break;

      case "story_worried":
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(exL, ey + 10, 18, 25, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey + 10, 18, 25, 0, 0, Math.PI * 2); ctx.fill();
        drawBrows([142, 184], [202, 162], [310, 162], [370, 184], 12);
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.arc(256, 348, 36, Math.PI * 1.12, Math.PI * 1.88); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#e06e77";
        ctx.beginPath(); ctx.ellipse(256, 342, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "story_shock":
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(exL, ey + 2, 22, 34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey + 2, 22, 34, 0, 0, Math.PI * 2); ctx.fill();
        drawBrows([144, 150], [204, 140], [308, 140], [368, 150], 11);
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(256, 336, 26, 32, 0, 0, Math.PI * 2); ctx.fill();
        break;

      case "story_sad":
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(exL, ey + 8, 18, 24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey + 8, 18, 24, 0, 0, Math.PI * 2); ctx.fill();
        drawBrows([140, 190], [200, 168], [312, 168], [372, 190], 12);
        ctx.lineWidth = 13;
        ctx.beginPath(); ctx.arc(256, 360, 44, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
        break;

      case "story_smile_closed":
        ctx.lineWidth = 13;
        ctx.beginPath(); ctx.arc(exL, ey + 10, 24, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
        ctx.beginPath(); ctx.arc(exR, ey + 10, 24, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
        ctx.beginPath(); ctx.arc(256, 294, 48, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
        break;

      case "story_deadpan":
        ctx.fillStyle = "#18141a";
        ctx.beginPath(); ctx.ellipse(exL, ey + 8, 22, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(exR, ey + 8, 22, 22, 0, 0, Math.PI * 2); ctx.fill();
        drawBrows([144, 174], [210, 184], [302, 184], [368, 174], 11);
        ctx.lineWidth = 13;
        ctx.beginPath(); ctx.moveTo(212, 326); ctx.lineTo(300, 326); ctx.stroke();
        break;

      case "sleep":
        drawOvalEyes(18, 22);
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(256, 328, 22, 16, 0, 0, Math.PI * 2); ctx.stroke();
        break;

      case "blink":
        drawOvalEyes(18, 26, false);
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(256, 286, 56, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        break;

      default: // neutral
        drawOvalEyes(18, 28);
        drawBrows([150, 178], [206, 176], [306, 176], [362, 178], 10);
        ctx.lineWidth = 13;
        if (talkOpen) {
          ctx.fillStyle = ink;
          ctx.beginPath(); ctx.ellipse(256, 318, 36, 22, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(256, 288, 58, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        }
        break;
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  return { createFaceTexture };
})();
