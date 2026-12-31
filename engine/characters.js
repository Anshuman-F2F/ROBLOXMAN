/* Authentic boxy-yet-roundy R6 Roblox character builder & animation rig
 *
 * Matches the smooth beveled R6 silhouettes seen on @ItsBaseplate, @husshero,
 * @inthistown991, @HenreeeBlox, @RoStoriezYT, @Wuiby, @DroxRobloxs, @JustStudsStudios:
 *  - Smooth rounded-cylinder classic Roblox head (LatheGeometry with generous fillets)
 *  - Transparent decal face wrapped directly onto the curved head (zero square seams!)
 *  - Watertight beveled boxy-roundy torso, arms, legs (all 12 edges + 8 corners smoothly rounded!)
 *  - Plump rounded hoodie hair, curved backward cap, beveled hats, and satin plastic sheen
 */
window.RBXCharacters = (function () {
  function stdMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.34,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.04,
      map: opts.map || null,
    });
  }

  /**
   * Build a true boxy-roundy beveled block (flat boxy centers + silky smooth
   * uniform radius across all 12 edges & 8 corners, preserving per-face material slots
   * and crisp undistorted UVs for hoodie/pants decals!).
   */
  function createRoundedBoxGeometry(w, h, d, radius, segs = 10) {
    const r = Math.min(radius, w * 0.46, h * 0.46, d * 0.46);
    const geo = new THREE.BoxGeometry(w, h, d, segs, segs, segs);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const ix = Math.max(w * 0.5 - r, 0);
    const iy = Math.max(h * 0.5 - r, 0);
    const iz = Math.max(d * 0.5 - r, 0);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // Push boundary positions smoothly onto the rounded-box shell
      // using per-axis ratio mapped onto the inner core + sphere offset
      const cx = Math.max(-ix, Math.min(ix, x));
      const cy = Math.max(-iy, Math.min(iy, y));
      const cz = Math.max(-iz, Math.min(iz, z));

      let dx = x - cx;
      let dy = y - cy;
      let dz = z - cz;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (len > 1e-6) {
        const s = r / len;
        dx *= s; dy *= s; dz *= s;
        pos.setXYZ(i, cx + dx, cy + dy, cz + dz);
        norm.setXYZ(i, dx / r, dy / r, dz / r);
      }
    }
    pos.needsUpdate = true;
    norm.needsUpdate = true;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }

  /**
   * Iconic classic Roblox rounded-cylinder head with smooth top/bottom bevel curves.
   */
  function createRobloxHeadGeometry(radius = 0.63, height = 1.24, fillet = 0.28, radialSegs = 36) {
    const pts = [];
    const halfH = height * 0.5;
    const f = Math.min(fillet, radius * 0.65, halfH * 0.65);
    const bodyR = radius;
    const coreR = bodyR - f;
    const arcSteps = 8;

    // Bottom center -> bottom flat -> bottom rounded curve
    pts.push(new THREE.Vector2(0.001, -halfH));
    pts.push(new THREE.Vector2(coreR * 0.85, -halfH));
    for (let i = 0; i <= arcSteps; i++) {
      const a = -Math.PI * 0.5 + (i / arcSteps) * (Math.PI * 0.5);
      pts.push(new THREE.Vector2(coreR + Math.cos(a) * f, -halfH + f + Math.sin(a) * f));
    }
    // Slight plump vertical wall
    pts.push(new THREE.Vector2(bodyR, 0));
    // Top rounded curve -> top cap center
    for (let i = 0; i <= arcSteps; i++) {
      const a = (i / arcSteps) * (Math.PI * 0.5);
      pts.push(new THREE.Vector2(coreR + Math.cos(a) * f, halfH - f + Math.sin(a) * f));
    }
    pts.push(new THREE.Vector2(coreR * 0.85, halfH));
    pts.push(new THREE.Vector2(0.001, halfH));

    const geo = new THREE.LatheGeometry(pts, radialSegs);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Curved cylindrical decal patch hugging the front of the rounded Roblox head.
   */
  function createFacePatchGeometry(radius = 0.638, height = 0.94, arcRadians = 1.72) {
    const geo = new THREE.CylinderGeometry(
      radius, radius, height,
      28, 1, true,
      -arcRadians * 0.5, arcRadians
    );
    return geo;
  }

  const sharedGeos = {};
  function getGeo(key, builder) {
    if (!sharedGeos[key]) sharedGeos[key] = builder();
    return sharedGeos[key];
  }

  function addHair(headPivot, style, colorHex) {
    if (!style || style === "none") return;
    const mat = stdMat(colorHex, { roughness: 0.48 });
    const g = new THREE.Group();

    // Smooth plump helmet crown wrapping around the rounded head
    const crown = new THREE.Mesh(
      getGeo("hair_crown", () => createRoundedBoxGeometry(1.38, 0.52, 1.38, 0.22, 8)),
      mat
    );
    crown.position.set(0, 0.49, -0.04);
    crown.castShadow = true;
    g.add(crown);

    const back = new THREE.Mesh(
      getGeo("hair_back", () => createRoundedBoxGeometry(1.34, 0.94, 0.54, 0.22, 8)),
      mat
    );
    back.position.set(0, 0.14, -0.44);
    back.castShadow = true;
    g.add(back);

    if (style === "messy" || style === "fluffy") {
      const tuftGeo = getGeo("hair_tuft", () => createRoundedBoxGeometry(0.46, 0.34, 0.42, 0.14, 6));
      const bangs = [
        [-0.36, 0.40, 0.46, 1.0, 1.0, 0.95, -0.22, 0.18],
        [0.02, 0.46, 0.52, 1.12, 0.92, 1.0, 0.08, 0.20],
        [0.39, 0.38, 0.46, 0.92, 0.96, 0.95, 0.26, 0.16],
        [-0.56, 0.46, 0.12, 0.78, 0.90, 1.15, 0.32, 0.0],
        [0.56, 0.46, 0.12, 0.78, 0.90, 1.15, -0.32, 0.0],
      ];
      bangs.forEach(([x, y, z, sx, sy, sz, rz, rx]) => {
        const m = new THREE.Mesh(tuftGeo, mat);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        m.rotation.set(rx, 0, rz);
        m.castShadow = true;
        g.add(m);
      });
      if (style === "fluffy") {
        const sideGeo = getGeo("hair_side", () => createRoundedBoxGeometry(0.38, 0.72, 0.98, 0.16, 6));
        const puffL = new THREE.Mesh(sideGeo, mat);
        puffL.position.set(-0.56, 0.22, -0.02);
        const puffR = puffL.clone();
        puffR.position.x = 0.56;
        g.add(puffL, puffR);
      }
    } else if (style === "messy_anime") {
      // Distinct spiky dark anime silhouette for recurring hero mascot
      const spikeGeo = getGeo("hair_anime_spike", () => new THREE.ConeGeometry(0.24, 0.62, 6));
      const spikes = [
        [-0.42, 0.44, 0.50, 0.95, 0.95, 0.95, 2.35, 0.0, 0.42],
        [-0.12, 0.48, 0.56, 1.05, 1.10, 0.95, 2.45, 0.0, 0.14],
        [0.18, 0.45, 0.54, 1.0, 1.02, 0.95, 2.40, 0.0, -0.18],
        [0.44, 0.42, 0.46, 0.9, 0.9, 0.9, 2.30, 0.0, -0.46],
        [-0.58, 0.56, 0.08, 1.0, 1.15, 1.0, 0.20, 0.0, 0.78],
        [0.58, 0.56, 0.08, 1.0, 1.15, 1.0, 0.20, 0.0, -0.78],
        [-0.30, 0.80, 0.05, 1.1, 1.05, 1.0, -0.18, 0.0, 0.34],
        [0.24, 0.84, -0.04, 1.15, 1.2, 1.05, -0.25, 0.0, -0.28],
        [0.0, 0.82, -0.34, 1.1, 1.15, 1.0, -0.82, 0.0, 0.06],
      ];
      spikes.forEach(([x, y, z, sx, sy, sz, rx, ry, rz]) => {
        const s = new THREE.Mesh(spikeGeo, mat);
        s.position.set(x, y, z);
        s.scale.set(sx, sy, sz);
        s.rotation.set(rx, ry, rz);
        s.castShadow = true;
        g.add(s);
      });
      const sideGeo = getGeo("hair_anime_side", () => createRoundedBoxGeometry(0.32, 0.72, 0.86, 0.12, 5));
      const sideL = new THREE.Mesh(sideGeo, mat);
      sideL.position.set(-0.56, 0.16, -0.04);
      const sideR = sideL.clone();
      sideR.position.x = 0.56;
      g.add(sideL, sideR);
    } else if (style === "bun") {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), mat);
      bun.position.set(0, 0.52, -0.78);
      bun.scale.set(1.06, 0.95, 0.95);
      bun.castShadow = true;
      const sideGeo = getGeo("hair_bun_side", () => createRoundedBoxGeometry(0.32, 0.80, 0.92, 0.14, 6));
      const sideL = new THREE.Mesh(sideGeo, mat);
      sideL.position.set(-0.58, 0.16, -0.02);
      const sideR = sideL.clone();
      sideR.position.x = 0.58;
      g.add(bun, sideL, sideR);
    } else if (style === "neat") {
      const fringe = new THREE.Mesh(
        getGeo("hair_neat", () => createRoundedBoxGeometry(1.34, 0.28, 0.44, 0.11, 6)),
        mat
      );
      fringe.position.set(0, 0.46, 0.46);
      fringe.rotation.x = 0.14;
      const sideGeo = getGeo("hair_neat_side", () => createRoundedBoxGeometry(0.24, 0.56, 0.88, 0.10, 5));
      const sideL = new THREE.Mesh(sideGeo, mat);
      sideL.position.set(-0.56, 0.24, -0.08);
      const sideR = sideL.clone();
      sideR.position.x = 0.56;
      g.add(fringe, sideL, sideR);
    } else if (style === "messy_layers") {
      // Feathery multi-layered spiky hair (iconic @Kipstoriess red-haired hero silhouette!)
      crown.scale.set(0.88, 0.82, 0.90);
      crown.position.set(0, 0.44, -0.06);
      const strandGeo = getGeo("hair_layer_strand", () => new THREE.ConeGeometry(0.24, 0.72, 6));
      const bangs = [
        [-0.48, 0.34, 0.56, 0.85, 0.95, 0.75, 2.72, 0.0, 0.25],
        [-0.22, 0.32, 0.62, 0.92, 1.08, 0.75, 2.82, 0.0, 0.12],
        [0.06, 0.34, 0.64, 0.96, 1.05, 0.75, 2.78, 0.0, -0.05],
        [0.32, 0.32, 0.60, 0.88, 1.0, 0.75, 2.76, 0.0, -0.18],
        [0.52, 0.36, 0.50, 0.82, 0.92, 0.72, 2.66, 0.0, -0.32],
      ];
      bangs.forEach(([x, y, z, sx, sy, sz, rx, ry, rz]) => {
        const m = new THREE.Mesh(strandGeo, mat);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        m.rotation.set(rx, ry, rz);
        m.castShadow = true;
        g.add(m);
      });
      // Outer crown fluff spikes radiating around top & sides
      const ringSpikes = [
        [-0.64, 0.56, 0.18, 0.2, 0.92], [0.64, 0.56, 0.18, 0.2, -0.92],
        [-0.58, 0.72, -0.18, -0.35, 0.78], [0.58, 0.72, -0.18, -0.35, -0.78],
        [-0.28, 0.84, 0.18, 0.38, 0.38], [0.28, 0.86, 0.12, 0.28, -0.42],
        [0.0, 0.88, -0.18, -0.48, 0.08], [-0.42, 0.76, -0.48, -0.95, 0.36],
        [0.42, 0.76, -0.48, -0.95, -0.36],
      ];
      ringSpikes.forEach(([x, y, z, rx, rz]) => {
        const m = new THREE.Mesh(strandGeo, mat);
        m.position.set(x, y, z);
        m.scale.set(1.05, 1.0, 0.92);
        m.rotation.set(rx, 0, rz);
        m.castShadow = true;
        g.add(m);
      });
    } else if (style === "twin_buns") {
      // Cute twin top buns + long flowing front tendrils (little sister silhouette!)
      [-0.54, 0.54].forEach((bx, i) => {
        const side = i === 0 ? -1 : 1;
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), mat);
        bun.position.set(bx, 0.76, -0.04);
        bun.scale.set(1.0, 0.95, 0.95);
        bun.castShadow = true;
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), stdMat("#e53935"));
        tie.position.set(bx, 0.58, -0.04);
        tie.rotation.x = Math.PI / 2;
        const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.04, 1.25, 8), mat);
        lock.position.set(side * 0.58, -0.08, 0.42);
        lock.rotation.z = side * 0.14;
        lock.castShadow = true;
        g.add(bun, tie, lock);
      });
      const bang = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.28, 0.32), mat);
      bang.position.set(0, 0.42, 0.52);
      g.add(bang);
    } else if (style === "side_part_long") {
      // Warm cozy bangs + cheek-framing strands (storybook baker/teacher look!)
      const frontL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.32), mat);
      frontL.position.set(-0.32, 0.42, 0.50); frontL.rotation.z = 0.14;
      const frontR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.32), mat);
      frontR.position.set(0.32, 0.42, 0.50); frontR.rotation.z = -0.14;
      const drapeGeo = new THREE.CylinderGeometry(0.14, 0.08, 1.05, 8);
      const drapeL = new THREE.Mesh(drapeGeo, mat);
      drapeL.position.set(-0.58, 0.02, 0.34); drapeL.rotation.z = 0.10;
      const drapeR = new THREE.Mesh(drapeGeo, mat);
      drapeR.position.set(0.58, 0.02, 0.34); drapeR.rotation.z = -0.10;
      g.add(frontL, frontR, drapeL, drapeR);
    }

    headPivot.add(g);
  }

  function addAccessory(headPivot, acc, colorHex) {
    if (!acc || acc === "none" || acc === "tie" || acc === "apron") return;
    const mat = stdMat(colorHex || "#D92B2B", { roughness: 0.32 });

    if (acc === "cap_backwards") {
      // Smooth rounded baseball cap dome + curved rounded brim seated snugly above bangs
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.73, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
        mat
      );
      dome.position.set(0, 0.27, -0.02);
      dome.scale.set(1.06, 0.88, 1.06);
      dome.castShadow = true;
      // Clean cap band
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.74, 0.76, 0.16, 24),
        mat
      );
      band.position.set(0, 0.35, -0.02);
      // Smooth rounded brim facing backwards
      const brim = new THREE.Mesh(
        getGeo("cap_brim", () => createRoundedBoxGeometry(1.12, 0.11, 0.74, 0.05, 6)),
        stdMat("#f4f4f6", { roughness: 0.42 })
      );
      brim.position.set(0, 0.34, -0.82);
      brim.rotation.x = 0.14;
      brim.castShadow = true;
      // Cute top button
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), stdMat("#f4f4f6"));
      btn.position.set(0, 0.90, -0.02);
      headPivot.add(dome, band, brim, btn);
    } else if (acc === "top_hat") {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.13, 28), mat);
      brim.position.set(0, 0.58, 0);
      brim.castShadow = true;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.90, 28), mat);
      body.position.set(0, 1.08, 0);
      body.castShadow = true;
      const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.25), mat);
      topCap.position.set(0, 1.04, 0);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.64, 0.17, 28), stdMat("#F2C14E", { roughness: 0.24 }));
      band.position.set(0, 0.72, 0);
      headPivot.add(brim, body, topCap, band);
    } else if (acc === "police_cap") {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.48, 24), mat);
      crown.position.set(0, 0.74, 0);
      crown.castShadow = true;
      const visor = new THREE.Mesh(
        getGeo("pol_visor", () => createRoundedBoxGeometry(1.04, 0.10, 0.58, 0.04, 5)),
        stdMat("#111318")
      );
      visor.position.set(0, 0.50, 0.58);
      visor.rotation.x = 0.20;
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12), stdMat("#FFD447", { metalness: 0.6, roughness: 0.22 }));
      badge.rotation.x = Math.PI / 2;
      badge.position.set(0, 0.76, 0.78);
      headPivot.add(crown, visor, badge);
    } else if (acc === "glasses") {
      const frameMat = stdMat("#22252b", { metalness: 0.4, roughness: 0.28 });
      const rimGeo = new THREE.TorusGeometry(0.19, 0.036, 10, 20);
      const lensL = new THREE.Mesh(rimGeo, frameMat);
      lensL.position.set(-0.24, 0.06, 0.62);
      const lensR = lensL.clone();
      lensR.position.x = 0.24;
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), frameMat);
      bridge.rotation.z = Math.PI / 2;
      bridge.position.set(0, 0.08, 0.64);
      headPivot.add(lensL, lensR, bridge);
    } else if (acc === "demon_hood") {
      // Spiked obsidian hood + curved glowing horns — all mounted inside headPivot
      const hoodMat = new THREE.MeshStandardMaterial({
        color: "#0e0b13",
        roughness: 0.55,
        metalness: 0.28,
        emissive: "#240505",
        emissiveIntensity: 0.35,
      });
      const hornMat = new THREE.MeshStandardMaterial({
        color: "#150e17",
        roughness: 0.28,
        metalness: 0.45,
        emissive: "#ff2a08",
        emissiveIntensity: 0.22,
      });
      const emberMat = new THREE.MeshStandardMaterial({
        color: "#ff5a14",
        emissive: "#ff3308",
        emissiveIntensity: 1.9,
        roughness: 0.2,
      });

      const hoodGroup = new THREE.Group();
      // Main cowl shell around top, back & sides (leaves front open for blazing demon_eyes!)
      const topCowl = new THREE.Mesh(
        getGeo("demon_hood_top", () => createRoundedBoxGeometry(1.56, 0.56, 1.48, 0.22, 8)),
        hoodMat
      );
      topCowl.position.set(0, 0.52, -0.10);
      topCowl.castShadow = true;
      hoodGroup.add(topCowl);

      const backCowl = new THREE.Mesh(
        getGeo("demon_hood_back", () => createRoundedBoxGeometry(1.52, 1.42, 0.66, 0.20, 8)),
        hoodMat
      );
      backCowl.position.set(0, 0.02, -0.48);
      backCowl.castShadow = true;
      hoodGroup.add(backCowl);

      const sideCowlGeo = getGeo("demon_hood_side", () => createRoundedBoxGeometry(0.32, 1.36, 1.18, 0.14, 6));
      const sideL = new THREE.Mesh(sideCowlGeo, hoodMat);
      sideL.position.set(-0.66, 0.04, -0.04);
      sideL.castShadow = true;
      const sideR = sideL.clone();
      sideR.position.x = 0.66;
      hoodGroup.add(sideL, sideR);

      // Subtle glowing crimson brow rim along front cowl overhang
      const browRim = new THREE.Mesh(
        getGeo("demon_hood_rim", () => createRoundedBoxGeometry(1.42, 0.07, 0.14, 0.03, 4)),
        emberMat
      );
      browRim.position.set(0, 0.44, 0.62);
      hoodGroup.add(browRim);

      // Spiked crown peaks on top/back of hood
      const spikeGeo = getGeo("demon_hood_spike", () => new THREE.ConeGeometry(0.14, 0.52, 6));
      [
        [0, 0.96, -0.05, 0.08, 0],
        [-0.38, 0.88, -0.22, -0.22, 0.35],
        [0.38, 0.88, -0.22, -0.22, -0.35],
        [0, 0.72, -0.78, -0.92, 0],
      ].forEach(([x, y, z, rx, rz]) => {
        const sp = new THREE.Mesh(spikeGeo, hoodMat);
        sp.position.set(x, y, z);
        sp.rotation.set(rx, 0, rz);
        hoodGroup.add(sp);
      });

      // Curved towering devil horns (segmented arcs) on left & right of head
      [-1, 1].forEach((side) => {
        const hornBase = new THREE.Group();
        hornBase.position.set(side * 0.58, 0.54, 0.12);
        const segs = [
          { pos: [0, 0, 0], r1: 0.16, r2: 0.13, h: 0.34, rotZ: -side * 0.62, rotX: 0.18 },
          { pos: [side * 0.22, 0.22, 0.05], r1: 0.13, r2: 0.10, h: 0.36, rotZ: -side * 0.32, rotX: 0.06 },
          { pos: [side * 0.30, 0.52, 0.04], r1: 0.10, r2: 0.06, h: 0.38, rotZ: side * 0.05, rotX: -0.10 },
          { pos: [side * 0.26, 0.82, -0.02], r1: 0.06, r2: 0.015, h: 0.34, rotZ: side * 0.24, rotX: -0.18 },
        ];
        segs.forEach((sg, idx) => {
          const m = new THREE.Mesh(
            new THREE.CylinderGeometry(sg.r2, sg.r1, sg.h, 10),
            idx === segs.length - 1 ? emberMat : hornMat
          );
          m.position.set(sg.pos[0], sg.pos[1], sg.pos[2]);
          m.rotation.set(sg.rotX, 0, sg.rotZ);
          m.castShadow = true;
          hornBase.add(m);
        });
        // Glowing collar ring near horn root
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 16), emberMat);
        ring.position.set(side * 0.08, 0.08, 0.02);
        ring.rotation.set(Math.PI * 0.45, side * 0.5, 0);
        hornBase.add(ring);
        hoodGroup.add(hornBase);
      });

      headPivot.add(hoodGroup);
    } else if (acc === "delivery_cap") {
      // Forward blue baseball cap for delivery guy (matches reference panel 13)
      const capMat = stdMat(colorHex || "#1E5AA8", { roughness: 0.34 });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.73, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
        capMat
      );
      dome.position.set(0, 0.28, 0.0);
      dome.scale.set(1.06, 0.88, 1.06);
      dome.castShadow = true;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.74, 0.76, 0.16, 24),
        capMat
      );
      band.position.set(0, 0.36, 0.0);
      const brim = new THREE.Mesh(
        getGeo("cap_brim_fwd", () => createRoundedBoxGeometry(1.12, 0.11, 0.74, 0.05, 6)),
        stdMat("#15437E", { roughness: 0.4 })
      );
      brim.position.set(0, 0.35, 0.78);
      brim.rotation.x = -0.10;
      brim.castShadow = true;
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.06), stdMat("#FFD447", { roughness: 0.3 }));
      badge.position.set(0, 0.56, 0.71);
      headPivot.add(dome, band, brim, badge);
    }
  }

  function buildPurpleMonster(spec) {
    const root = new THREE.Group();
    const scale = spec.scale || 1.0;
    root.scale.setScalar(scale);

    const bodyHex = spec.shirt || "#742BD9";
    const darkHex = spec.shirt_accent || "#5B1FB3";
    const bellyHex = "#B794F4";
    const hornHex = "#FF9F1C";
    const earInnerHex = "#A78BFA";

    const bodyMat = stdMat(bodyHex, { roughness: 0.36, metalness: 0.04 });
    const darkMat = stdMat(darkHex, { roughness: 0.42, metalness: 0.04 });
    const bellyMat = stdMat(bellyHex, { roughness: 0.46, metalness: 0.02 });
    const hornMat = stdMat(hornHex, { roughness: 0.30, metalness: 0.08 });
    const earInnerMat = stdMat(earInnerHex, { roughness: 0.46 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Chunky rounded purple legs
    const legGeo = getGeo("mon_leg", () => createRoundedBoxGeometry(1.18, 2.05, 1.24, 0.28, 8));
    const footGeo = getGeo("mon_foot", () => createRoundedBoxGeometry(1.30, 0.46, 1.56, 0.16, 6));
    function makeMonLeg(xOff) {
      const p = new THREE.Group();
      p.position.set(xOff, 2.1, 0);
      const leg = new THREE.Mesh(legGeo, bodyMat);
      leg.position.y = -1.0;
      leg.castShadow = true;
      leg.receiveShadow = true;
      const foot = new THREE.Mesh(footGeo, darkMat);
      foot.position.set(0, -1.86, 0.18);
      foot.castShadow = true;
      p.add(leg, foot);
      return p;
    }
    const leftLegPivot = makeMonLeg(-0.76);
    const rightLegPivot = makeMonLeg(0.76);
    bodyPivot.add(leftLegPivot, rightLegPivot);

    // Big friendly boxy-roundy purple torso
    const torso = new THREE.Mesh(
      getGeo("mon_torso", () => createRoundedBoxGeometry(2.96, 2.68, 1.84, 0.42, 10)),
      bodyMat
    );
    torso.position.set(0, 3.26, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyPivot.add(torso);

    // Cute lavender belly patch
    const belly = new THREE.Mesh(
      getGeo("mon_belly", () => createRoundedBoxGeometry(2.08, 1.94, 0.26, 0.28, 8)),
      bellyMat
    );
    belly.position.set(0, 3.12, 0.86);
    belly.receiveShadow = true;
    bodyPivot.add(belly);

    // Playful tiny dorsal bumps along back
    const bumpGeo = getGeo("mon_bump", () => new THREE.SphereGeometry(0.24, 12, 10));
    [3.85, 3.25, 2.65].forEach((by) => {
      const b = new THREE.Mesh(bumpGeo, hornMat);
      b.position.set(0, by, -0.94);
      b.scale.set(0.85, 0.9, 1.15);
      bodyPivot.add(b);
    });

    // Chunky articulated arms with cute lavender palm pads
    const armGeo = getGeo("mon_arm", () => createRoundedBoxGeometry(1.06, 2.28, 1.08, 0.30, 8));
    const handGeo = getGeo("mon_hand", () => createRoundedBoxGeometry(1.12, 0.86, 1.12, 0.30, 8));
    function makeMonArm(xOff) {
      const p = new THREE.Group();
      p.position.set(xOff, 4.10, 0);
      const arm = new THREE.Mesh(armGeo, bodyMat);
      arm.position.y = -0.92;
      arm.castShadow = true;
      const hand = new THREE.Mesh(handGeo, darkMat);
      hand.position.y = -1.96;
      hand.castShadow = true;
      // Cute rounded finger/claw nubs
      const pad = new THREE.Mesh(getGeo("mon_pad", () => new THREE.SphereGeometry(0.26, 10, 8)), earInnerMat);
      pad.position.set(0, -1.96, 0.44);
      pad.scale.set(1.2, 0.9, 0.45);
      p.add(arm, hand, pad);
      return p;
    }
    const leftArmPivot = makeMonArm(-1.98);
    const rightArmPivot = makeMonArm(1.98);
    bodyPivot.add(leftArmPivot, rightArmPivot);

    // Big goofy rounded head + orange horns + floppy ears
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 5.42, 0.06);
    const headMesh = new THREE.Mesh(
      getGeo("mon_head", () => createRoundedBoxGeometry(2.34, 1.98, 1.94, 0.48, 10)),
      bodyMat
    );
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headPivot.add(headMesh);

    // Cute rounded orange-gold horns on top
    [-0.64, 0.64].forEach((hx, idx) => {
      const side = idx === 0 ? -1 : 1;
      const horn = new THREE.Mesh(
        getGeo("mon_horn", () => new THREE.ConeGeometry(0.26, 0.78, 14)),
        hornMat
      );
      horn.position.set(hx, 1.18, 0.04);
      horn.rotation.z = -side * 0.28;
      horn.castShadow = true;
      headPivot.add(horn);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hornMat);
      tip.position.set(hx + side * 0.11, 1.52, 0.04);
      headPivot.add(tip);
    });

    // Cute rounded side ears
    [-1.24, 1.24].forEach((ex, idx) => {
      const side = idx === 0 ? -1 : 1;
      const ear = new THREE.Mesh(
        getGeo("mon_ear", () => createRoundedBoxGeometry(0.42, 0.68, 0.54, 0.18, 6)),
        darkMat
      );
      ear.position.set(ex, 0.22, -0.05);
      ear.rotation.z = -side * 0.22;
      ear.castShadow = true;
      headPivot.add(ear);
      const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), earInnerMat);
      earIn.position.set(ex, 0.22, 0.16);
      earIn.scale.set(0.65, 1.0, 0.45);
      headPivot.add(earIn);
    });

    // Flat curved decal plane on front of monster head (clean, crisp, expressive!)
    const initExpr = spec.default_face || "monster_smile";
    const initTex = window.RBXFaces.createFaceTexture(bodyHex, initExpr, false, false, true);
    const headFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: initTex,
      transparent: true,
      depthWrite: false,
      roughness: 0.25,
      metalness: 0.0,
    });
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.72), headFaceMat);
    facePlane.position.set(0, -0.02, 0.99);
    headPivot.add(facePlane);

    bodyPivot.add(headPivot);

    const rig = {
      root,
      bodyPivot,
      headPivot,
      headFaceMat,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      skinHex: bodyHex,
      currentFaceKey: "",
      isMonster: true,
    };

    rig.setFace = function (expr, talkOpen = false, blink = false) {
      let mExpr = expr;
      if (!mExpr.startsWith("monster_")) {
        if (mExpr === "happy" || mExpr === "laugh" || mExpr === "smug") mExpr = "monster_smile";
        else if (mExpr === "shock" || mExpr === "panic") mExpr = "monster_shock";
        else if (mExpr === "creep" || mExpr === "eerie_smile" || mExpr === "suspicious") mExpr = "monster_peek";
        else mExpr = "monster_smile";
      }
      const key = `${mExpr}_${talkOpen ? 1 : 0}_${blink ? 1 : 0}`;
      if (this.currentFaceKey === key) return;
      this.currentFaceKey = key;
      const tex = window.RBXFaces.createFaceTexture(this.skinHex, mExpr, talkOpen, blink, true);
      this.headFaceMat.map = tex;
      if (mExpr === "monster_peek" || mExpr === "monster_gulp") {
        this.headFaceMat.emissive.set("#3a1066");
        this.headFaceMat.emissiveMap = tex;
        this.headFaceMat.emissiveIntensity = 0.25;
      } else {
        this.headFaceMat.emissive.set("#000000");
        this.headFaceMat.emissiveMap = null;
        this.headFaceMat.emissiveIntensity = 0.0;
      }
      this.headFaceMat.needsUpdate = true;
    };

    rig.applyPose = function (pose, tGlobal, tLocal) {
      this.bodyPivot.position.set(0, 0, 0);
      this.bodyPivot.rotation.set(0, 0, 0);
      this.headPivot.rotation.set(0, 0, 0);
      this.leftArmPivot.rotation.set(0, 0, 0);
      this.rightArmPivot.rotation.set(0, 0, 0);
      this.leftLegPivot.rotation.set(0, 0, 0);
      this.rightLegPivot.rotation.set(0, 0, 0);

      // Friendly alive monster breathing bounce
      this.bodyPivot.position.y = Math.sin(tGlobal * 2.6) * 0.08;

      switch (pose) {
        case "walk": {
          const s = Math.sin(tGlobal * 6.0);
          this.leftLegPivot.rotation.x = s * 0.52;
          this.rightLegPivot.rotation.x = -s * 0.52;
          this.leftArmPivot.rotation.x = -s * 0.45;
          this.rightArmPivot.rotation.x = s * 0.45;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 6.0)) * 0.18;
          this.bodyPivot.rotation.z = s * 0.06;
          break;
        }
        case "monster_swallow": {
          const p = Math.min(tLocal * 1.4, 1.0);
          this.leftArmPivot.rotation.x = -2.0 - Math.sin(tGlobal * 5) * 0.14;
          this.rightArmPivot.rotation.x = -2.0 - Math.sin(tGlobal * 5) * 0.14;
          this.leftArmPivot.rotation.z = -0.35;
          this.rightArmPivot.rotation.z = 0.35;
          this.bodyPivot.rotation.x = 0.14 * p;
          this.headPivot.rotation.x = -0.06;
          break;
        }
        case "monster_peek": {
          this.bodyPivot.rotation.z = -0.22 + Math.sin(tGlobal * 2.2) * 0.06;
          this.headPivot.rotation.z = 0.14;
          this.leftArmPivot.rotation.x = -0.7;
          this.rightArmPivot.rotation.x = -1.25;
          this.rightArmPivot.rotation.z = 0.25;
          break;
        }
        case "wave":
        case "cheer_wave": {
          this.rightArmPivot.rotation.x = -2.35;
          this.rightArmPivot.rotation.z = 0.35 + Math.sin(tGlobal * 9.0) * 0.42;
          this.leftArmPivot.rotation.x = pose === "cheer_wave" ? -2.25 : -0.25;
          this.leftArmPivot.rotation.z = pose === "cheer_wave" ? -0.35 - Math.sin(tGlobal * 9.0) * 0.38 : -0.15;
          this.bodyPivot.position.y = Math.abs(Math.sin(tGlobal * 4.5)) * 0.18;
          break;
        }
        case "talk": {
          this.headPivot.rotation.x = Math.sin(tGlobal * 5.2) * 0.07;
          this.headPivot.rotation.y = Math.sin(tGlobal * 2.6) * 0.10;
          this.rightArmPivot.rotation.x = -0.75 + Math.sin(tGlobal * 5.5) * 0.24;
          this.rightArmPivot.rotation.z = 0.28;
          this.leftArmPivot.rotation.x = -0.45 + Math.cos(tGlobal * 4.8) * 0.18;
          this.leftArmPivot.rotation.z = -0.22;
          break;
        }
        case "dance": {
          const s = Math.sin(tGlobal * 8.0);
          this.bodyPivot.position.y = Math.abs(s) * 0.34;
          this.bodyPivot.rotation.z = s * 0.12;
          this.leftArmPivot.rotation.x = -1.6 + s * 0.6;
          this.rightArmPivot.rotation.x = -1.6 - s * 0.6;
          break;
        }
        default: {
          this.leftArmPivot.rotation.z = -0.12 + Math.sin(tGlobal * 1.9) * 0.04;
          this.rightArmPivot.rotation.z = 0.12 - Math.sin(tGlobal * 1.9) * 0.04;
          break;
        }
      }
    };

    return rig;
  }

  function buildStorybookOgre(spec) {
    // Organic sculpted giant green frog/ogre chef monster (@Kipstoriess style!)
    const root = new THREE.Group();
    const scale = spec.scale || 1.0;
    root.scale.setScalar(scale);

    const skinHex = spec.shirt || "#1f6b5c";
    const lightHex = spec.shirt_accent || "#3f8d73";
    const bellyHex = "#d8d1b8";

    const skinMat = stdMat(skinHex, { roughness: 0.58, metalness: 0.02 });
    const lightMat = stdMat(lightHex, { roughness: 0.52, metalness: 0.02 });
    const bellyMat = stdMat(bellyHex, { roughness: 0.72, metalness: 0.0 });
    const apronTex = window.RBXTextures.ogreApronTexture();
    const apronMat = stdMat("#ffffff", { map: apronTex, roughness: 0.85, metalness: 0.0 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Chubby rounded legs
    const legGeo = getGeo("ogre_leg", () => new THREE.SphereGeometry(0.95, 18, 14));
    function makeOgreLeg(xOff) {
      const p = new THREE.Group();
      p.position.set(xOff, 1.85, 0);
      const leg = new THREE.Mesh(legGeo, skinMat);
      leg.scale.set(0.88, 1.15, 0.92);
      leg.position.y = -0.78;
      leg.castShadow = true;
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), lightMat);
      foot.scale.set(1.0, 0.52, 1.35);
      foot.position.set(0, -1.58, 0.25);
      foot.castShadow = true;
      p.add(leg, foot);
      return p;
    }
    const leftLegPivot = makeOgreLeg(-1.05);
    const rightLegPivot = makeOgreLeg(1.05);
    bodyPivot.add(leftLegPivot, rightLegPivot);

    // Big rounded pot-belly torso
    const torso = new THREE.Mesh(
      getGeo("ogre_torso", () => new THREE.SphereGeometry(2.35, 24, 20)),
      skinMat
    );
    torso.scale.set(1.12, 1.02, 0.92);
    torso.position.set(0, 3.35, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyPivot.add(torso);

    // Cream chest + brown sauce-splattered chef apron
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.75, 20, 16), bellyMat);
    chest.scale.set(0.98, 0.96, 0.65);
    chest.position.set(0, 3.32, 1.24);
    bodyPivot.add(chest);

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.98, 2.55, 18, 1, false, -0.95, 1.9),
      apronMat
    );
    apron.position.set(0, 2.58, 0.55);
    apron.rotation.x = -0.05;
    apron.castShadow = true;
    bodyPivot.add(apron);

    // Cute garlic bulb garland strung cleanly across the front of the apron!
    const garlicMat = stdMat("#f2efe6", { roughness: 0.68 });
    [-0.95, -0.48, 0.0, 0.48, 0.95].forEach((gx) => {
      const gz = 2.40 - Math.abs(gx) * 0.16;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), garlicMat);
      bulb.position.set(gx, 3.74, gz);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), garlicMat);
      tip.position.set(gx, 4.06, gz);
      bodyPivot.add(bulb, tip);
    });

    // Rounded thick arms & pale-green mittens
    const armGeo = new THREE.CylinderGeometry(0.55, 0.68, 2.35, 14);
    function makeOgreArm(xOff) {
      const p = new THREE.Group();
      p.position.set(xOff, 4.35, 0.05);
      const arm = new THREE.Mesh(armGeo, skinMat);
      arm.position.y = -1.0;
      arm.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), lightMat);
      hand.position.set(0, -2.18, 0.08);
      hand.castShadow = true;
      p.add(arm, hand);
      return p;
    }
    const leftArmPivot = makeOgreArm(-2.65);
    const rightArmPivot = makeOgreArm(2.65);
    bodyPivot.add(leftArmPivot, rightArmPivot);

    // Sculpted wide frog/ogre head + raised amber glowing eyes!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 5.55, 0.22);
    const headMain = new THREE.Mesh(new THREE.SphereGeometry(1.98, 24, 18), skinMat);
    headMain.scale.set(1.26, 0.72, 0.96);
    headMain.castShadow = true;
    headPivot.add(headMain);

    // Lower jaw lip + pink smiling mouth cavity
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 18, 12),
      new THREE.MeshBasicMaterial({ color: "#140c10" })
    );
    mouthCavity.scale.set(1.24, 0.34, 0.75);
    mouthCavity.position.set(0, -0.34, 1.05);
    headPivot.add(mouthCavity);

    const lipPink = new THREE.Mesh(
      new THREE.TorusGeometry(1.26, 0.14, 10, 24, Math.PI),
      stdMat("#e06c88", { roughness: 0.55 })
    );
    lipPink.rotation.x = -0.38;
    lipPink.rotation.z = Math.PI;
    lipPink.scale.set(1.18, 0.52, 1.0);
    lipPink.position.set(0, -0.36, 1.72);
    headPivot.add(lipPink);

    // Cute dark nostrils
    [-0.28, 0.28].forEach((nx) => {
      const nos = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: "#0b241f" }));
      nos.position.set(nx, 0.38, 1.84);
      headPivot.add(nos);
    });

    // Raised bulbous frog eye sockets + glowing amber irises + crisp dark slit pupils!
    const eyeMat = new THREE.MeshStandardMaterial({
      color: "#ffcc33",
      emissive: "#ff9900",
      emissiveIntensity: 1.15,
      roughness: 0.18,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: "#120c10" });
    const glintMat = new THREE.MeshBasicMaterial({ color: "#fffce6" });
    const eyeBulbs = [];
    [-1.08, 1.08].forEach((ex, i) => {
      const side = i === 0 ? -1 : 1;
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 14), lightMat);
      socket.position.set(ex, 1.02, 0.76);
      socket.castShadow = true;
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.18, 8, 18, Math.PI), skinMat);
      brow.position.set(ex, 1.14, 0.88);
      brow.rotation.z = -side * 0.22;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.54, 16, 12), eyeMat);
      eye.position.set(ex, 0.98, 1.22);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), pupilMat);
      pupil.scale.set(0.68, 1.25, 0.42);
      pupil.position.set(ex, 0.98, 1.73);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), glintMat);
      glint.position.set(ex + 0.08, 1.14, 1.81);
      headPivot.add(socket, brow, eye, pupil, glint);
      eyeBulbs.push(eye);
    });

    bodyPivot.add(headPivot);

    const rig = {
      root,
      bodyPivot,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      mouthCavity,
      skinHex,
      isMonster: true,
    };

    rig.setFace = function (expr, talkOpen = false) {
      const openScale = expr === "monster_gulp" ? 1.55 : (talkOpen ? 1.18 : 0.75);
      this.mouthCavity.scale.y = 0.34 * openScale;
      const glow = expr === "monster_peek" ? 1.85 : 1.15;
      eyeMat.emissiveIntensity = glow;
    };

    rig.applyPose = function (pose, tGlobal) {
      this.bodyPivot.position.set(0, Math.sin(tGlobal * 2.1) * 0.08, 0);
      this.bodyPivot.rotation.set(0, 0, 0);
      this.headPivot.rotation.set(0, 0, 0);
      this.leftArmPivot.rotation.set(0, 0, -0.14);
      this.rightArmPivot.rotation.set(0, 0, 0.14);
      this.leftLegPivot.rotation.set(0, 0, 0);
      this.rightLegPivot.rotation.set(0, 0, 0);
      if (pose === "walk") {
        const s = Math.sin(tGlobal * 4.8);
        this.leftLegPivot.rotation.x = s * 0.40;
        this.rightLegPivot.rotation.x = -s * 0.40;
        this.leftArmPivot.rotation.x = -s * 0.32;
        this.rightArmPivot.rotation.x = s * 0.32;
      } else if (pose === "wave" || pose === "cheer_wave") {
        this.rightArmPivot.rotation.x = -2.1;
        this.rightArmPivot.rotation.z = 0.3 + Math.sin(tGlobal * 6.5) * 0.3;
      } else if (pose === "talk") {
        this.headPivot.rotation.x = Math.sin(tGlobal * 4.2) * 0.06;
        this.rightArmPivot.rotation.x = -0.8 + Math.sin(tGlobal * 5.0) * 0.2;
      } else if (pose === "monster_peek") {
        this.bodyPivot.rotation.x = 0.14;
        this.headPivot.rotation.z = Math.sin(tGlobal * 1.8) * 0.08;
      } else if (pose === "monster_swallow") {
        this.leftArmPivot.rotation.x = -1.65;
        this.rightArmPivot.rotation.x = -1.65;
        this.bodyPivot.rotation.x = 0.16;
      } else if (pose === "dance") {
        const s = Math.sin(tGlobal * 6.0);
        this.bodyPivot.rotation.z = s * 0.09;
        this.bodyPivot.position.y = Math.abs(s) * 0.22;
      }
    };

    return rig;
  }

  function buildR6(spec) {
    if (spec.archetype === "purple_monster") {
      return buildPurpleMonster(spec);
    }
    if (spec.archetype === "storybook_ogre") {
      return buildStorybookOgre(spec);
    }
    const root = new THREE.Group();
    const scale = spec.scale || 1.0;
    root.scale.setScalar(scale);

    const isSharp = spec.r6_style === "sharp";
    const skinHex = spec.skin || "#F2C9A0";
    const shirtHex = spec.shirt || "#D92B2B";
    const accentHex = spec.shirt_accent || "#9E1B1B";
    const pantsHex = spec.pants || "#2B3A55";
    const shoeHex = spec.shoes || "#F2F2F2";

    let shirtStyle = spec.shirt_style || "hoodie";
    if (spec.accessory === "tie" && !spec.shirt_style) shirtStyle = "tie";
    else if (spec.accessory === "apron" && !spec.shirt_style) shirtStyle = "apron";
    else if (spec.accessory === "top_hat" && !spec.shirt_style) shirtStyle = "suit";
    else if (spec.accessory === "police_cap" && !spec.shirt_style) shirtStyle = "police";
    else if (spec.accessory === "demon_hood" && !spec.shirt_style) shirtStyle = "demon_armor";
    else if (spec.archetype === "shadow_entity" && !spec.shirt_style) shirtStyle = "shadow";
    const isDemon = spec.accessory === "demon_hood" || spec.archetype === "demon_guard";
    const torsoFrontTex = window.RBXTextures.shirtTexture(shirtHex, accentHex, shirtStyle);
    const pantsTex = window.RBXTextures.pantsTexture(pantsHex, shoeHex);
    const bodyRough = isSharp ? 0.72 : (isDemon ? 0.42 : 0.35);
    const bodyMetal = isSharp ? 0.01 : (isDemon ? 0.35 : 0.04);

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Classic sharp R6 vs smooth rounded-bevel R6 legs
    const legGeo = isSharp
      ? getGeo("r6_leg_sharp", () => new THREE.BoxGeometry(0.98, 2.0, 0.98))
      : getGeo("r6_leg", () => createRoundedBoxGeometry(0.96, 1.98, 0.98, 0.17, 10));
    const legMatTex = stdMat("#ffffff", { map: pantsTex, roughness: bodyRough, metalness: bodyMetal });
    const legMats = [legMatTex, legMatTex, stdMat(pantsHex, { roughness: bodyRough }), stdMat("#181818"), legMatTex, legMatTex];

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.5, 2.0, 0);
    const leftLeg = new THREE.Mesh(legGeo, legMats);
    leftLeg.position.y = -0.99;
    leftLeg.castShadow = true;
    leftLeg.receiveShadow = true;
    leftLegPivot.add(leftLeg);
    bodyPivot.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.5, 2.0, 0);
    const rightLeg = new THREE.Mesh(legGeo, legMats);
    rightLeg.position.y = -0.99;
    rightLeg.castShadow = true;
    rightLeg.receiveShadow = true;
    rightLegPivot.add(rightLeg);
    bodyPivot.add(rightLegPivot);

    // Classic sharp R6 vs rounded-bevel R6 torso
    const torsoGeo = isSharp
      ? getGeo("r6_torso_sharp", () => new THREE.BoxGeometry(2.0, 2.0, 1.0))
      : getGeo("r6_torso", () => createRoundedBoxGeometry(2.02, 2.02, 1.06, 0.18, 10));
    const torsoSideMat = (shirtStyle === "striped_sweater")
      ? stdMat("#ffffff", { map: torsoFrontTex, roughness: bodyRough, metalness: bodyMetal })
      : stdMat(shirtHex, { roughness: bodyRough, metalness: bodyMetal });
    const torsoFrontMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      map: torsoFrontTex,
      roughness: bodyRough,
      metalness: bodyMetal,
      emissive: isDemon ? "#ff3808" : "#000000",
      emissiveMap: isDemon ? torsoFrontTex : null,
      emissiveIntensity: isDemon ? 0.85 : 0.0,
    });
    const torsoMats = [torsoSideMat, torsoSideMat, torsoSideMat, torsoSideMat, torsoFrontMat, torsoSideMat];
    const torsoMesh = new THREE.Mesh(torsoGeo, torsoMats);
    torsoMesh.position.set(0, 3.0, 0);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    bodyPivot.add(torsoMesh);

    // Soft rounded hoodie hood/collar behind neck for hoodie outfits
    if (shirtStyle === "hoodie" && !isSharp) {
      const collar = new THREE.Mesh(
        getGeo("hood_collar", () => new THREE.TorusGeometry(0.46, 0.16, 12, 22)),
        stdMat(accentHex, { roughness: 0.44 })
      );
      collar.rotation.x = Math.PI * 0.52;
      collar.position.set(0, 4.00, -0.06);
      bodyPivot.add(collar);
    }

    // Demon Guard armor pauldrons, draped glowing metallic chains, and dark ember rim
    if (isDemon) {
      const armorMat = new THREE.MeshStandardMaterial({
        color: "#15101a",
        roughness: 0.34,
        metalness: 0.58,
        emissive: "#240404",
        emissiveIntensity: 0.45,
      });
      const emberChainMat = new THREE.MeshStandardMaterial({
        color: "#3b1714",
        metalness: 0.78,
        roughness: 0.25,
        emissive: "#ff3c0e",
        emissiveIntensity: 1.55,
      });
      const darkChainMat = new THREE.MeshStandardMaterial({
        color: "#2a232e",
        metalness: 0.82,
        roughness: 0.30,
        emissive: "#8a1808",
        emissiveIntensity: 0.55,
      });

      // Heavy spiked pauldrons on both shoulders
      [-1.42, 1.42].forEach((px, sIdx) => {
        const side = sIdx === 0 ? -1 : 1;
        const pauldron = new THREE.Mesh(
          getGeo("demon_pauldron", () => createRoundedBoxGeometry(1.18, 0.62, 1.24, 0.18, 6)),
          armorMat
        );
        pauldron.position.set(px, 3.88, 0);
        pauldron.rotation.z = -side * 0.18;
        pauldron.castShadow = true;
        bodyPivot.add(pauldron);

        const trim = new THREE.Mesh(
          getGeo("demon_pauldron_trim", () => createRoundedBoxGeometry(1.22, 0.09, 1.28, 0.03, 4)),
          emberChainMat
        );
        trim.position.set(px, 3.64, 0);
        trim.rotation.z = -side * 0.18;
        bodyPivot.add(trim);

        const spk = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), armorMat);
        spk.position.set(px + side * 0.42, 4.24, 0);
        spk.rotation.z = -side * 0.52;
        bodyPivot.add(spk);
      });

      // Draped glowing metallic chains crisscrossing chest & shoulders
      const linkGeo = getGeo("demon_chain_link", () => new THREE.TorusGeometry(0.125, 0.042, 8, 12));
      function addChainArc(p0, p1, sag, links, glowEvery = 2) {
        for (let i = 0; i <= links; i++) {
          const u = i / links;
          const x = p0[0] + (p1[0] - p0[0]) * u;
          const y = p0[1] + (p1[1] - p0[1]) * u - Math.sin(u * Math.PI) * sag;
          const z = p0[2] + (p1[2] - p0[2]) * u + Math.sin(u * Math.PI) * 0.16;
          const link = new THREE.Mesh(linkGeo, i % glowEvery === 0 ? emberChainMat : darkChainMat);
          link.position.set(x, y, z);
          link.rotation.set(i % 2 === 0 ? 0.2 : Math.PI * 0.48, 0.15, (p1[1] - p0[1]) * 0.25);
          bodyPivot.add(link);
        }
      }
      // Front diagonal sash chains
      addChainArc([-1.28, 3.92, 0.56], [1.15, 2.38, 0.58], 0.34, 10, 2);
      addChainArc([1.28, 3.92, 0.56], [-1.15, 2.38, 0.58], 0.34, 10, 2);
      // Heavy chest swag chain
      addChainArc([-1.22, 3.70, 0.56], [1.22, 3.70, 0.56], 0.58, 9, 2);
      // Back shoulder loop
      addChainArc([-1.24, 3.85, -0.58], [1.24, 3.85, -0.58], 0.52, 9, 3);

      // Subtle dark ember rim light so silhouette reads against dark void
      const emberLight = new THREE.PointLight("#ff4518", 12, 10, 1.8);
      emberLight.position.set(0, 4.4, 1.8);
      bodyPivot.add(emberLight);
    }

    // Classic sharp R6 vs boxy-roundy R6 arms
    const sleeveGeo = isSharp
      ? getGeo("r6_sleeve_sharp", () => new THREE.BoxGeometry(0.98, 1.48, 0.98))
      : getGeo("r6_sleeve", () => createRoundedBoxGeometry(0.94, 1.50, 0.94, 0.19, 8));
    const handGeo = isSharp
      ? getGeo("r6_hand_sharp", () => new THREE.BoxGeometry(0.98, 0.56, 0.98))
      : getGeo("r6_hand", () => createRoundedBoxGeometry(0.88, 0.62, 0.88, 0.22, 8));

    function makeArm(xOffset) {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 3.70, 0);
      const sleeveColor = shirtStyle === "varsity" ? accentHex : shirtHex;
      const sleeveMat = (shirtStyle === "striped_sweater")
        ? stdMat("#ffffff", { map: torsoFrontTex, roughness: bodyRough, metalness: bodyMetal })
        : stdMat(sleeveColor, { roughness: bodyRough, metalness: bodyMetal });
      const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
      sleeve.position.y = -0.44;
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(handGeo, stdMat(skinHex, { roughness: isSharp ? 0.68 : (isDemon ? 0.38 : 0.30), metalness: isSharp ? 0.01 : (isDemon ? 0.25 : 0.03) }));
      hand.position.y = isSharp ? -1.44 : -1.42;
      hand.castShadow = true;
      pivot.add(sleeve, hand);
      return pivot;
    }

    const leftArmPivot = makeArm(isSharp ? -1.49 : -1.46);
    const rightArmPivot = makeArm(isSharp ? 1.49 : 1.46);
    bodyPivot.add(leftArmPivot, rightArmPivot);

    // Iconic smooth rounded-cylinder Roblox head + wrapped transparent decal face!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 4.62, 0);
    const headSkinMat = stdMat(skinHex, { roughness: isSharp ? 0.62 : (isDemon ? 0.48 : 0.28), metalness: isSharp ? 0.01 : (isDemon ? 0.18 : 0.03) });
    const headMesh = new THREE.Mesh(
      getGeo("r6_head", () => createRobloxHeadGeometry(0.63, 1.24, 0.28, 36)),
      headSkinMat
    );
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headPivot.add(headMesh);

    const initExpr = spec.default_face || "neutral";
    const initFaceTex = window.RBXFaces.createFaceTexture(skinHex, initExpr, false, false, true);
    const isGlowingFace = initExpr === "demon_eyes" || initExpr === "demon_glare";
    const glowHex = initExpr === "demon_glare" ? "#ff2438" : "#ff5522";
    const headFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: initFaceTex,
      transparent: true,
      depthWrite: false,
      roughness: 0.30,
      metalness: 0.0,
      emissive: isGlowingFace ? glowHex : "#000000",
      emissiveMap: isGlowingFace ? initFaceTex : null,
      emissiveIntensity: isGlowingFace ? 2.1 : 0.0,
    });
    const facePatch = new THREE.Mesh(
      getGeo("r6_face_patch", () => createFacePatchGeometry(0.638, 0.94, 1.72)),
      headFaceMat
    );
    facePatch.position.set(0, -0.02, 0);
    headPivot.add(facePatch);

    addHair(headPivot, spec.hair_style, spec.hair);
    addAccessory(headPivot, spec.accessory, spec.accessory_color);
    bodyPivot.add(headPivot);

    // Subtle deterministic dark aura / smoke wisps for shadow_entity (pure function of t)
    const auraWisps = [];
    if (spec.archetype === "shadow_entity") {
      const auraGroup = new THREE.Group();
      const wispMatDark = new THREE.MeshBasicMaterial({
        color: "#14091a",
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      });
      const wispMatRim = new THREE.MeshBasicMaterial({
        color: "#ff2438",
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      });
      const wispGeo = getGeo("shadow_wisp", () => new THREE.SphereGeometry(0.42, 10, 8));
      for (let i = 0; i < 12; i++) {
        const isRim = i % 3 === 0;
        const m = new THREE.Mesh(wispGeo, isRim ? wispMatRim.clone() : wispMatDark.clone());
        auraGroup.add(m);
        auraWisps.push({ mesh: m, idx: i, isRim });
      }
      // Subtle crimson rim light behind silhouette so pitch-black form pops against hallway
      const rimLight = new THREE.PointLight("#ff2638", 16, 12, 1.7);
      rimLight.position.set(0, 4.3, -1.6);
      auraGroup.add(rimLight);
      bodyPivot.add(auraGroup);
    }

    // Optional rounded handheld glowing phone prop
    const phoneProp = new THREE.Mesh(
      getGeo("phone_prop", () => createRoundedBoxGeometry(0.32, 0.56, 0.07, 0.025, 4)),
      new THREE.MeshStandardMaterial({ color: "#151820", emissive: "#4da3ff", emissiveIntensity: 0.95 })
    );
    phoneProp.position.set(0, -1.50, 0.50);
    phoneProp.visible = false;
    rightArmPivot.add(phoneProp);

    // Optional handheld Royal Guard sword prop
    const swordProp = new THREE.Group();
    const blade = new THREE.Mesh(
      getGeo("sword_blade", () => createRoundedBoxGeometry(0.14, 2.35, 0.06, 0.02, 4)),
      new THREE.MeshStandardMaterial({ color: "#dce4f0", metalness: 0.88, roughness: 0.16, emissive: "#283448", emissiveIntensity: 0.25 })
    );
    blade.position.set(0, 1.28, 0);
    const guardBar = new THREE.Mesh(
      getGeo("sword_guard", () => createRoundedBoxGeometry(0.68, 0.12, 0.16, 0.03, 4)),
      new THREE.MeshStandardMaterial({ color: "#f2c14e", metalness: 0.82, roughness: 0.22 })
    );
    guardBar.position.set(0, 0.08, 0);
    const hilt = new THREE.Mesh(
      getGeo("sword_hilt", () => createRoundedBoxGeometry(0.14, 0.48, 0.14, 0.03, 4)),
      stdMat("#1a202c", { roughness: 0.55 })
    );
    hilt.position.set(0, -0.22, 0);
    swordProp.add(blade, guardBar, hilt);
    swordProp.position.set(0, -1.48, 0.36);
    swordProp.rotation.x = Math.PI * 0.46;
    swordProp.visible = false;
    rightArmPivot.add(swordProp);

    // Handheld clear glass of bright orange juice
    const juiceProp = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.20, 0.66, 16),
      new THREE.MeshStandardMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.48, roughness: 0.12 })
    );
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.18, 0.50, 16),
      new THREE.MeshStandardMaterial({ color: "#ff9914", emissive: "#ff8800", emissiveIntensity: 0.22, roughness: 0.2 })
    );
    liquid.position.y = -0.04;
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.45, 8),
      stdMat("#ff3b3b", { roughness: 0.4 })
    );
    straw.position.set(0.08, 0.42, 0);
    straw.rotation.z = -0.22;
    juiceProp.add(liquid, cup, straw);
    juiceProp.position.set(0, -1.52, 0.56);
    juiceProp.visible = false;
    rightArmPivot.add(juiceProp);

    // Handheld stack of colorful textbooks (for teacher!)
    const booksProp = new THREE.Group();
    [["#d94848", 0.0], ["#2e86de", 0.22], ["#28a745", 0.44], ["#f5b700", 0.66]].forEach(([col, by], idx) => {
      const bk = new THREE.Mesh(
        createRoundedBoxGeometry(1.15 - idx * 0.04, 0.20, 0.85, 0.03, 3),
        stdMat(col, { roughness: 0.55 })
      );
      bk.position.set((idx % 2 === 0 ? 0.04 : -0.04), by, 0);
      bk.rotation.y = (idx - 1.5) * 0.08;
      bk.castShadow = true;
      booksProp.add(bk);
    });
    booksProp.position.set(0, 2.75, 1.08);
    booksProp.visible = false;
    bodyPivot.add(booksProp);

    // Handheld cardboard package box (for delivery guy!)
    const packageProp = new THREE.Group();
    const pkgBox = new THREE.Mesh(
      createRoundedBoxGeometry(1.26, 0.96, 1.05, 0.05, 4),
      stdMat("#c48f5a", { roughness: 0.78 })
    );
    pkgBox.castShadow = true;
    const tape = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.16, 1.07), stdMat("#e8d5a8", { roughness: 0.65 }));
    tape.position.y = 0.44;
    const label = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.04), stdMat("#ffffff"));
    label.position.set(0.18, 0.06, 0.54);
    packageProp.add(pkgBox, tape, label);
    packageProp.position.set(0, 2.68, 1.15);
    packageProp.visible = false;
    bodyPivot.add(packageProp);

    // Handheld gaming controller
    const controllerProp = new THREE.Group();
    const cBody = new THREE.Mesh(
      createRoundedBoxGeometry(0.92, 0.36, 0.24, 0.08, 4),
      stdMat("#f4f6f8", { roughness: 0.3 })
    );
    const gripL = new THREE.Mesh(createRoundedBoxGeometry(0.24, 0.42, 0.22, 0.08, 3), stdMat("#222831"));
    gripL.position.set(-0.36, -0.14, 0); gripL.rotation.z = 0.28;
    const gripR = gripL.clone(); gripR.position.x = 0.36; gripR.rotation.z = -0.28;
    const btnDot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: "#38e8ff" }));
    btnDot.position.set(0.22, 0.04, 0.13);
    const btnDot2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: "#ff4da6" }));
    btnDot2.position.set(-0.22, 0.04, 0.13);
    controllerProp.add(cBody, gripL, gripR, btnDot, btnDot2);
    controllerProp.position.set(0, 2.72, 1.10);
    controllerProp.rotation.x = -0.45;
    controllerProp.visible = false;
    bodyPivot.add(controllerProp);

    // Handheld pepperoni pizza slice
    const pizzaProp = new THREE.Group();
    const pShape = new THREE.Shape();
    pShape.moveTo(0, 0.55); pShape.lineTo(-0.34, -0.28); pShape.lineTo(0.34, -0.28); pShape.closePath();
    const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.08, bevelEnabled: false });
    const pCheese = new THREE.Mesh(pGeo, stdMat("#ffc93c", { roughness: 0.48 }));
    pCheese.rotation.x = -Math.PI * 0.42;
    const pCrust = new THREE.Mesh(createRoundedBoxGeometry(0.74, 0.16, 0.16, 0.06, 3), stdMat("#c9823c", { roughness: 0.8 }));
    pCrust.position.set(0, -0.1, 0.28);
    pizzaProp.add(pCheese, pCrust);
    pizzaProp.position.set(0, -1.48, 0.52);
    pizzaProp.visible = false;
    rightArmPivot.add(pizzaProp);

    // Handheld flower pot (for Mr. Green!)
    const potProp = new THREE.Group();
    const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.52, 14), stdMat("#c45536", { roughness: 0.72 }));
    const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.12, 14), stdMat("#d46644", { roughness: 0.7 }));
    rimMesh.position.y = 0.24;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.52, 8), stdMat("#3aa347"));
    stem.position.y = 0.52;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), stdMat("#ff3b5c", { roughness: 0.4 }));
    bloom.position.y = 0.82;
    potProp.add(potMesh, rimMesh, stem, bloom);
    potProp.position.set(0, 2.55, 1.05);
    potProp.visible = false;
    bodyPivot.add(potProp);

    const rig = {
      root,
      bodyPivot,
      headPivot,
      headFaceMat,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      phoneProp,
      swordProp,
      juiceProp,
      booksProp,
      packageProp,
      controllerProp,
      pizzaProp,
      potProp,
      auraWisps,
      skinHex,
      currentFaceKey: "",
    };

    rig.updateAura = function (tGlobal) {
      if (!this.auraWisps || this.auraWisps.length === 0) return;
      this.auraWisps.forEach(({ mesh, idx, isRim }) => {
        const speed = isRim ? 1.15 : 0.78;
        const cycle = (tGlobal * speed + idx * 0.29) % 1.0;
        const ang = (idx / 12) * Math.PI * 2 + tGlobal * (isRim ? 1.1 : -0.7);
        const rad = (isRim ? 1.35 : 1.55) + Math.sin(tGlobal * 2.2 + idx * 1.4) * 0.28;
        mesh.position.set(
          Math.cos(ang) * rad,
          0.9 + cycle * 4.8,
          Math.sin(ang) * 0.65 - 0.55
        );
        const s = (isRim ? 0.55 : 0.95) * (1.0 - cycle * 0.65) + 0.22;
        mesh.scale.set(s, s * 1.45, s * 0.75);
        mesh.material.opacity = (isRim ? 0.34 : 0.46) * Math.sin(cycle * Math.PI);
      });
    };

    rig.setFace = function (expr, talkOpen = false, blink = false) {
      const key = `${expr}_${talkOpen ? 1 : 0}_${blink ? 1 : 0}`;
      if (this.currentFaceKey === key) return;
      this.currentFaceKey = key;
      const tex = window.RBXFaces.createFaceTexture(this.skinHex, expr, talkOpen, blink, true);
      this.headFaceMat.map = tex;
      if (expr === "demon_eyes" || expr === "demon_glare") {
        this.headFaceMat.emissive.set(expr === "demon_glare" ? "#ff2438" : "#ff5522");
        this.headFaceMat.emissiveMap = tex;
        this.headFaceMat.emissiveIntensity = expr === "demon_glare" ? 2.15 : 1.85;
      } else {
        this.headFaceMat.emissive.set("#000000");
        this.headFaceMat.emissiveMap = null;
        this.headFaceMat.emissiveIntensity = 0.0;
      }
      this.headFaceMat.needsUpdate = true;
    };

    rig.applyPose = function (pose, tGlobal, tLocal, opts = {}) {
      this.bodyPivot.position.set(0, 0, 0);
      this.bodyPivot.rotation.set(0, 0, 0);
      this.headPivot.rotation.set(0, 0, 0);
      this.leftArmPivot.rotation.set(0, 0, 0);
      this.rightArmPivot.rotation.set(0, 0, 0);
      this.leftLegPivot.rotation.set(0, 0, 0);
      this.rightLegPivot.rotation.set(0, 0, 0);
      this.phoneProp.visible = opts.prop === "phone" || pose === "hold_phone";
      this.swordProp.visible = opts.prop === "sword";
      this.juiceProp.visible = opts.prop === "juice_glass" || pose === "carry_juice";
      this.booksProp.visible = opts.prop === "textbook_stack" || pose === "carry_books";
      this.packageProp.visible = opts.prop === "package_box" || pose === "carry_box";
      this.controllerProp.visible = opts.prop === "controller" || pose === "play_game";
      this.pizzaProp.visible = opts.prop === "pizza_slice" || pose === "eat_pizza";
      this.potProp.visible = opts.prop === "flower_pot";

      // Subtle living breath
      this.bodyPivot.position.y = Math.sin(tGlobal * 2.4) * 0.035;

      switch (pose) {
        case "walk": {
          const s = Math.sin(tGlobal * 7.8);
          this.leftLegPivot.rotation.x = s * 0.68;
          this.rightLegPivot.rotation.x = -s * 0.68;
          this.leftArmPivot.rotation.x = -s * 0.56;
          this.rightArmPivot.rotation.x = s * 0.56;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 7.8)) * 0.14;
          this.bodyPivot.rotation.z = Math.sin(tGlobal * 7.8) * 0.04;
          break;
        }
        case "tiptoe": {
          // Ultra-careful balanced sneaking walk so townspeople look terrified of making a mistake!
          const s = Math.sin(tGlobal * 5.0);
          this.leftLegPivot.rotation.x = s * 0.42;
          this.rightLegPivot.rotation.x = -s * 0.42;
          this.leftArmPivot.rotation.z = -0.58 - Math.abs(s) * 0.16;
          this.rightArmPivot.rotation.z = 0.58 + Math.abs(s) * 0.16;
          this.leftArmPivot.rotation.x = -0.35;
          this.rightArmPivot.rotation.x = -0.35;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 5.0)) * 0.22;
          this.headPivot.rotation.x = 0.26;
          this.headPivot.rotation.y = Math.sin(tGlobal * 2.8) * 0.35;
          break;
        }
        case "carry_juice": {
          // Careful walk carrying glass of orange juice out in front!
          const s = Math.sin(tGlobal * 6.2);
          this.leftLegPivot.rotation.x = s * 0.48;
          this.rightLegPivot.rotation.x = -s * 0.48;
          this.rightArmPivot.rotation.x = -1.18 + Math.sin(tGlobal * 6.2) * 0.03;
          this.rightArmPivot.rotation.z = 0.08;
          this.leftArmPivot.rotation.z = -0.42;
          this.leftArmPivot.rotation.x = -0.25;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 6.2)) * 0.08;
          this.headPivot.rotation.x = 0.12;
          this.juiceProp.visible = true;
          break;
        }
        case "slip_fall": {
          // Cartoonish banana-peel / pebble slip: flail legs & arms backward!
          const p = Math.min(tLocal * 1.9, 1.0);
          const kick = Math.sin(Math.min(p * 1.4, 1.0) * Math.PI * 0.5);
          this.bodyPivot.rotation.x = -0.95 * kick;
          this.bodyPivot.position.y = 0.9 * Math.sin(p * Math.PI) - 0.18 * p;
          this.bodyPivot.rotation.z = Math.sin(tGlobal * 18) * 0.08;
          this.leftArmPivot.rotation.x = -2.4 * kick;
          this.rightArmPivot.rotation.x = -2.2 * kick;
          this.leftArmPivot.rotation.z = -0.45 * kick;
          this.rightArmPivot.rotation.z = 0.45 * kick;
          this.leftLegPivot.rotation.x = -0.95 * kick;
          this.rightLegPivot.rotation.x = -0.45 * kick;
          this.headPivot.rotation.x = 0.25 * kick;
          break;
        }
        case "carry_books": {
          const s = Math.sin(tGlobal * 5.2);
          this.leftLegPivot.rotation.x = s * 0.42;
          this.rightLegPivot.rotation.x = -s * 0.42;
          this.leftArmPivot.rotation.x = -1.12;
          this.rightArmPivot.rotation.x = -1.12;
          this.leftArmPivot.rotation.z = 0.18;
          this.rightArmPivot.rotation.z = -0.18;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 5.2)) * 0.10;
          this.bodyPivot.rotation.z = Math.sin(tGlobal * 5.2) * 0.06;
          this.booksProp.visible = true;
          break;
        }
        case "drop_books":
        case "drop_pot": {
          // Jolts back in total shock, arms flying out!
          const p = Math.min(tLocal * 2.5, 1.0);
          this.bodyPivot.rotation.x = -0.18 * p;
          this.leftArmPivot.rotation.x = -1.85 - Math.sin(tGlobal * 14) * 0.12;
          this.rightArmPivot.rotation.x = -1.85 + Math.sin(tGlobal * 14) * 0.12;
          this.leftArmPivot.rotation.z = -0.65;
          this.rightArmPivot.rotation.z = 0.65;
          this.headPivot.rotation.x = 0.24 * p;
          this.booksProp.visible = false;
          this.potProp.visible = false;
          break;
        }
        case "carry_box": {
          const s = Math.sin(tGlobal * 6.0);
          this.leftLegPivot.rotation.x = s * 0.50;
          this.rightLegPivot.rotation.x = -s * 0.50;
          this.leftArmPivot.rotation.x = -1.08;
          this.rightArmPivot.rotation.x = -1.08;
          this.leftArmPivot.rotation.z = 0.16;
          this.rightArmPivot.rotation.z = -0.16;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 6.0)) * 0.12;
          this.packageProp.visible = true;
          break;
        }
        case "cheer_wave": {
          const bounce = Math.abs(Math.sin(tGlobal * 6.5));
          this.bodyPivot.position.y = bounce * 0.48;
          this.leftArmPivot.rotation.x = -2.45;
          this.rightArmPivot.rotation.x = -2.45;
          this.leftArmPivot.rotation.z = -0.32 - Math.sin(tGlobal * 10) * 0.28;
          this.rightArmPivot.rotation.z = 0.32 + Math.sin(tGlobal * 10) * 0.28;
          break;
        }
        case "play_game": {
          // Leaning into controller, excited micro-bob!
          this.bodyPivot.rotation.x = 0.10 + Math.sin(tGlobal * 5.0) * 0.04;
          this.bodyPivot.rotation.z = Math.sin(tGlobal * 3.8) * 0.07;
          this.bodyPivot.position.y = Math.abs(Math.sin(tGlobal * 4.5)) * 0.12;
          this.leftArmPivot.rotation.x = -1.05 + Math.sin(tGlobal * 14) * 0.05;
          this.rightArmPivot.rotation.x = -1.05 - Math.sin(tGlobal * 14) * 0.05;
          this.leftArmPivot.rotation.z = 0.24;
          this.rightArmPivot.rotation.z = -0.24;
          this.controllerProp.visible = true;
          break;
        }
        case "swim_float": {
          this.bodyPivot.position.y = -0.95 + Math.sin(tGlobal * 3.2) * 0.16;
          this.leftArmPivot.rotation.z = -1.25 + Math.sin(tGlobal * 4.2) * 0.25;
          this.rightArmPivot.rotation.z = 1.25 - Math.sin(tGlobal * 4.2) * 0.25;
          this.leftLegPivot.rotation.x = Math.sin(tGlobal * 7.0) * 0.22;
          this.rightLegPivot.rotation.x = -Math.sin(tGlobal * 7.0) * 0.22;
          break;
        }
        case "eat_pizza": {
          const bite = Math.abs(Math.sin(tGlobal * 4.6));
          this.rightArmPivot.rotation.x = -1.45 - bite * 0.35;
          this.rightArmPivot.rotation.z = 0.16;
          this.leftArmPivot.rotation.z = -0.18;
          this.bodyPivot.position.y = bite * 0.08;
          this.headPivot.rotation.x = bite * 0.14;
          this.pizzaProp.visible = true;
          break;
        }
        case "look_around": {
          this.headPivot.rotation.y = Math.sin(tGlobal * 2.1) * 0.62;
          this.headPivot.rotation.x = -0.10 + Math.sin(tGlobal * 1.4) * 0.06;
          this.leftArmPivot.rotation.z = -0.16;
          this.rightArmPivot.rotation.z = 0.16;
          this.bodyPivot.position.y = Math.sin(tGlobal * 2.6) * 0.05;
          break;
        }
        case "run": {
          const s = Math.sin(tGlobal * 13.5);
          this.leftLegPivot.rotation.x = s * 1.05;
          this.rightLegPivot.rotation.x = -s * 1.05;
          this.leftArmPivot.rotation.x = -s * 0.95;
          this.rightArmPivot.rotation.x = s * 0.95;
          this.bodyPivot.rotation.x = 0.22;
          this.bodyPivot.position.y = Math.abs(Math.cos(tGlobal * 13.5)) * 0.24;
          break;
        }
        case "talk": {
          this.headPivot.rotation.x = Math.sin(tGlobal * 6.5) * 0.08;
          this.headPivot.rotation.y = Math.sin(tGlobal * 3.1) * 0.1;
          this.rightArmPivot.rotation.x = -0.55 + Math.sin(tGlobal * 7.2) * 0.22;
          this.rightArmPivot.rotation.z = 0.18;
          this.leftArmPivot.rotation.x = -0.22 + Math.cos(tGlobal * 5.8) * 0.14;
          this.leftArmPivot.rotation.z = -0.1;
          break;
        }
        case "jump": {
          this.bodyPivot.position.y = Math.abs(Math.sin(tGlobal * 5.0)) * 1.65;
          this.leftArmPivot.rotation.x = -2.4;
          this.rightArmPivot.rotation.x = -2.4;
          this.leftLegPivot.rotation.x = -0.35;
          this.rightLegPivot.rotation.x = 0.35;
          break;
        }
        case "shoot_ball": {
          const p = Math.min(Math.max(tLocal / 0.9, 0), 1);
          this.bodyPivot.position.y = Math.sin(p * Math.PI) * 1.1;
          const armRaise = -0.8 - Math.min(p * 1.6, 1.0) * 1.9;
          this.rightArmPivot.rotation.x = armRaise;
          this.leftArmPivot.rotation.x = armRaise * 0.9;
          this.headPivot.rotation.x = -0.24;
          break;
        }
        case "dribble": {
          const b = Math.abs(Math.sin(tGlobal * 6.0));
          this.rightArmPivot.rotation.x = -0.55 - b * 0.35;
          this.rightArmPivot.rotation.z = 0.15;
          this.leftArmPivot.rotation.x = -0.35;
          this.bodyPivot.position.y = (1 - b) * -0.12;
          this.bodyPivot.rotation.x = 0.12;
          break;
        }
        case "wave": {
          this.rightArmPivot.rotation.x = -2.4;
          this.rightArmPivot.rotation.z = 0.35 + Math.sin(tGlobal * 10.0) * 0.38;
          this.headPivot.rotation.z = -0.08;
          break;
        }
        case "point": {
          this.rightArmPivot.rotation.x = -1.55;
          this.rightArmPivot.rotation.z = 0.08;
          this.leftArmPivot.rotation.x = 0.15;
          this.bodyPivot.rotation.x = 0.08;
          break;
        }
        case "shrug": {
          this.leftArmPivot.rotation.z = -0.85;
          this.rightArmPivot.rotation.z = 0.85;
          this.leftArmPivot.rotation.x = -0.38;
          this.rightArmPivot.rotation.x = -0.38;
          this.headPivot.rotation.z = 0.12;
          break;
        }
        case "panic_hands": {
          this.leftArmPivot.rotation.x = -2.45 + Math.sin(tGlobal * 16) * 0.18;
          this.rightArmPivot.rotation.x = -2.45 - Math.sin(tGlobal * 16) * 0.18;
          this.leftArmPivot.rotation.z = -0.35;
          this.rightArmPivot.rotation.z = 0.35;
          this.headPivot.rotation.y = Math.sin(tGlobal * 18) * 0.14;
          break;
        }
        case "hands_on_head": {
          this.leftArmPivot.rotation.x = -2.75;
          this.rightArmPivot.rotation.x = -2.75;
          this.leftArmPivot.rotation.z = 0.32;
          this.rightArmPivot.rotation.z = -0.32;
          this.headPivot.rotation.x = 0.18;
          break;
        }
        case "sad_slump": {
          this.bodyPivot.rotation.x = 0.22;
          this.headPivot.rotation.x = 0.34;
          this.leftArmPivot.rotation.x = 0.18;
          this.rightArmPivot.rotation.x = 0.18;
          this.leftArmPivot.rotation.z = -0.06;
          this.rightArmPivot.rotation.z = 0.06;
          break;
        }
        case "look_back": {
          this.headPivot.rotation.y = 0.95 + Math.sin(tGlobal * 2.5) * 0.12;
          this.leftArmPivot.rotation.x = -0.2;
          break;
        }
        case "sit": {
          this.bodyPivot.position.y = -0.82;
          this.leftLegPivot.rotation.x = -1.45;
          this.rightLegPivot.rotation.x = -1.45;
          this.leftArmPivot.rotation.x = -0.3;
          this.rightArmPivot.rotation.x = -0.3;
          break;
        }
        case "dance": {
          const s = Math.sin(tGlobal * 9.0);
          this.bodyPivot.position.y = Math.abs(s) * 0.28;
          this.bodyPivot.rotation.z = s * 0.14;
          this.leftArmPivot.rotation.x = -1.6 + s * 0.7;
          this.rightArmPivot.rotation.x = -1.6 - s * 0.7;
          this.leftLegPivot.rotation.z = -0.18 * s;
          this.rightLegPivot.rotation.z = 0.18 * s;
          break;
        }
        case "fall": {
          const p = Math.min(tLocal * 2.2, 1.0);
          this.bodyPivot.rotation.x = -1.35 * p;
          this.bodyPivot.position.y = 0.55 * (1 - p);
          this.leftArmPivot.rotation.x = -2.2 * p;
          this.rightArmPivot.rotation.x = -1.8 * p;
          break;
        }
        case "creep_reach": {
          this.bodyPivot.rotation.x = 0.18;
          this.leftArmPivot.rotation.x = -1.48 + Math.sin(tGlobal * 3.0) * 0.08;
          this.rightArmPivot.rotation.x = -1.48 - Math.sin(tGlobal * 3.0) * 0.08;
          this.headPivot.rotation.z = 0.22;
          break;
        }
        case "hold_phone": {
          this.rightArmPivot.rotation.x = -1.18;
          this.rightArmPivot.rotation.z = 0.18;
          this.headPivot.rotation.x = 0.22;
          this.phoneProp.visible = true;
          break;
        }
        case "hold_balloon": {
          this.rightArmPivot.rotation.x = -0.95;
          this.rightArmPivot.rotation.z = 0.14;
          this.headPivot.rotation.x = -0.15 + Math.sin(tGlobal * 2.0) * 0.05;
          break;
        }
        case "kneel": {
          // Both knees bent low, shins tucked behind, torso slightly bowed, head down
          this.bodyPivot.position.y = -0.92 + Math.sin(tGlobal * 2.2) * 0.025;
          this.bodyPivot.rotation.x = 0.14;
          this.leftLegPivot.rotation.x = 1.24;
          this.rightLegPivot.rotation.x = 1.24;
          this.leftArmPivot.rotation.x = -0.28;
          this.rightArmPivot.rotation.x = -0.28;
          this.leftArmPivot.rotation.z = -0.06;
          this.rightArmPivot.rotation.z = 0.06;
          this.headPivot.rotation.x = 0.34;
          break;
        }
        case "parry_catch": {
          // Tall dominant guard stance, right arm extended forward catching a strike
          this.bodyPivot.position.y = Math.sin(tGlobal * 2.2) * 0.03;
          this.bodyPivot.rotation.y = -0.18;
          this.rightArmPivot.rotation.x = -1.62;
          this.rightArmPivot.rotation.z = -0.10;
          this.leftArmPivot.rotation.x = -0.45;
          this.leftArmPivot.rotation.z = -0.22;
          this.leftLegPivot.rotation.x = -0.16;
          this.rightLegPivot.rotation.x = 0.18;
          this.headPivot.rotation.y = 0.16;
          this.headPivot.rotation.x = -0.06;
          break;
        }
        default: {
          this.leftArmPivot.rotation.z = -0.05 + Math.sin(tGlobal * 1.8) * 0.02;
          this.rightArmPivot.rotation.z = 0.05 - Math.sin(tGlobal * 1.8) * 0.02;
          break;
        }
      }
    };

    return rig;
  }

  return { buildR6, createRoundedBoxGeometry, createRobloxHeadGeometry };
})();
