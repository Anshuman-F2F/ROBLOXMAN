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
    }
  }

  function buildR6(spec) {
    const root = new THREE.Group();
    const scale = spec.scale || 1.0;
    root.scale.setScalar(scale);

    const skinHex = spec.skin || "#F2C9A0";
    const shirtHex = spec.shirt || "#D92B2B";
    const accentHex = spec.shirt_accent || "#9E1B1B";
    const pantsHex = spec.pants || "#2B3A55";
    const shoeHex = spec.shoes || "#F2F2F2";

    let shirtStyle = spec.shirt_style || "hoodie";
    if (spec.accessory === "tie") shirtStyle = "tie";
    else if (spec.accessory === "apron") shirtStyle = "apron";
    else if (spec.accessory === "top_hat") shirtStyle = "suit";
    else if (spec.accessory === "police_cap") shirtStyle = "police";
    else if (spec.accessory === "demon_hood") shirtStyle = "demon_armor";
    else if (spec.archetype === "shadow_entity") shirtStyle = "shadow";
    const isDemon = spec.accessory === "demon_hood" || spec.archetype === "demon_guard";
    const torsoFrontTex = window.RBXTextures.shirtTexture(shirtHex, accentHex, shirtStyle);
    const pantsTex = window.RBXTextures.pantsTexture(pantsHex, shoeHex);

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Boxy-roundy R6 legs (smooth rounded edges & sneakers!)
    const legGeo = getGeo("r6_leg", () => createRoundedBoxGeometry(0.96, 1.98, 0.98, 0.17, 10));
    const legMatTex = stdMat("#ffffff", { map: pantsTex, roughness: isDemon ? 0.48 : 0.36, metalness: isDemon ? 0.35 : 0.04 });
    const legMats = [legMatTex, legMatTex, stdMat(pantsHex), stdMat("#181818"), legMatTex, legMatTex];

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

    // Boxy-roundy R6 torso (beveled corners, satin hoodie sheen, soft neck collar!)
    const torsoGeo = getGeo("r6_torso", () => createRoundedBoxGeometry(2.02, 2.02, 1.06, 0.18, 10));
    const torsoSideMat = stdMat(shirtHex, { roughness: isDemon ? 0.42 : 0.35, metalness: isDemon ? 0.38 : 0.04 });
    const torsoFrontMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      map: torsoFrontTex,
      roughness: isDemon ? 0.40 : 0.35,
      metalness: isDemon ? 0.32 : 0.04,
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
    if (shirtStyle === "hoodie") {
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

    // Boxy-roundy R6 arms (rounded sleeves + plump rounded hands!)
    const sleeveGeo = getGeo("r6_sleeve", () => createRoundedBoxGeometry(0.94, 1.50, 0.94, 0.19, 8));
    const handGeo = getGeo("r6_hand", () => createRoundedBoxGeometry(0.88, 0.62, 0.88, 0.22, 8));

    function makeArm(xOffset) {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 3.70, 0);
      const sleeveColor = shirtStyle === "varsity" ? accentHex : shirtHex;
      const sleeve = new THREE.Mesh(sleeveGeo, stdMat(sleeveColor, { roughness: isDemon ? 0.42 : 0.35, metalness: isDemon ? 0.35 : 0.04 }));
      sleeve.position.y = -0.48;
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(handGeo, stdMat(skinHex, { roughness: isDemon ? 0.38 : 0.30, metalness: isDemon ? 0.25 : 0.03 }));
      hand.position.y = -1.42;
      hand.castShadow = true;
      pivot.add(sleeve, hand);
      return pivot;
    }

    const leftArmPivot = makeArm(-1.46);
    const rightArmPivot = makeArm(1.46);
    bodyPivot.add(leftArmPivot, rightArmPivot);

    // Iconic smooth rounded-cylinder Roblox head + wrapped transparent decal face!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 4.62, 0);
    const headSkinMat = stdMat(skinHex, { roughness: isDemon ? 0.48 : 0.28, metalness: isDemon ? 0.18 : 0.03 });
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
