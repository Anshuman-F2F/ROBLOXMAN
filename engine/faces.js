/* Crisp 512x512 canvas-drawn classic Roblox decal faces (17 expressions + talking lip-sync!) */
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
