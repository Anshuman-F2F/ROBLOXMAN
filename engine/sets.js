/* Reusable classic Roblox 3D sets & animated story props */
window.RBXSets = (function () {
  const T = window.RBXTextures;

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      map: opts.map || null,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.72,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.05,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1.0,
    });
  }

  function addBox(parent, w, h, d, x, y, z, material, shadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function makeTree(x, z, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    addBox(g, 1.1, 4.2, 1.1, 0, 2.1, 0, mat("#6E472B", { map: T.woodTexture("#6E472B", 1, 2) }));
    addBox(g, 4.2, 2.6, 4.2, 0, 4.8, 0, mat("#3E9A48", { map: T.studsTexture("#3E9A48", 3, 3, "leaf1") }));
    addBox(g, 3.0, 2.2, 3.0, 0, 6.9, 0, mat("#4BB554", { map: T.studsTexture("#4BB554", 2, 2, "leaf2") }));
    addBox(g, 1.8, 1.4, 1.8, 0, 8.4, 0, mat("#5EC963", { map: T.studsTexture("#5EC963", 1, 1, "leaf3") }));
    return g;
  }

  function makeHouse(x, z, rotY, colorHex, roofHex, nightMode = false) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    // Main walls
    addBox(g, 10, 7.2, 8.5, 0, 3.6, 0, mat("#ffffff", { map: T.sidingTexture(colorHex, 3, 2), roughness: 0.78 }));
    // Base trim
    addBox(g, 10.3, 0.7, 8.8, 0, 0.35, 0, mat("#d2d6dd", { map: T.brickTexture("#c8cdd6", "#888f9a", 4, 1) }));
    // Pitched blocky roof
    addBox(g, 11.2, 1.1, 9.6, 0, 7.5, 0, mat(roofHex, { map: T.studsTexture(roofHex, 6, 5, "roof") }));
    addBox(g, 9.4, 1.3, 7.4, 0, 8.6, 0, mat(roofHex, { roughness: 0.75 }));
    addBox(g, 7.2, 1.3, 5.2, 0, 9.8, 0, mat(roofHex, { roughness: 0.75 }));
    // Front door & porch
    addBox(g, 2.2, 3.6, 0.35, 0, 1.8, 4.3, mat("#5D3A22", { map: T.woodTexture("#5D3A22", 1, 2) }));
    addBox(g, 0.25, 0.25, 0.25, 0.72, 1.75, 4.5, mat("#FFD447", { metalness: 0.8, roughness: 0.2 }));
    addBox(g, 4.2, 0.45, 2.4, 0, 0.22, 5.3, mat("#c2c6cf"));
    addBox(g, 4.6, 0.28, 2.6, 0, 4.1, 5.2, mat(roofHex));
    addBox(g, 0.28, 3.8, 0.28, -1.9, 2.1, 6.2, mat("#f4f4f6"));
    addBox(g, 0.28, 3.8, 0.28, 1.9, 2.1, 6.2, mat("#f4f4f6"));
    // Glowing cozy windows
    const winColor = nightMode ? "#ffcf70" : "#bfe7ff";
    const winEmissive = nightMode ? "#ffae3d" : "#6ec1ff";
    const winInt = nightMode ? 1.65 : 0.22;
    const winMat = mat(winColor, { emissive: winEmissive, emissiveIntensity: winInt, roughness: 0.2 });
    const frameMat = mat("#f6f7f9");
    [[-3.0, 4.3], [3.0, 4.3], [-3.0, 2.2], [3.0, 2.2]].forEach(([wx, wy], i) => {
      if (i >= 2) return;
      addBox(g, 2.1, 2.0, 0.26, wx, wy, 4.28, frameMat, false);
      addBox(g, 1.68, 1.6, 0.32, wx, wy, 4.30, winMat, false);
      addBox(g, 0.14, 1.65, 0.36, wx, wy, 4.31, frameMat, false);
      addBox(g, 1.72, 0.14, 0.36, wx, wy, 4.31, frameMat, false);
    });
    // Chimney
    addBox(g, 1.4, 3.2, 1.4, 3.0, 9.6, -1.8, mat("#ffffff", { map: T.brickTexture("#9c4f44", "#594e4c", 1, 2) }));
    return g;
  }

  function makeStreetLamp(x, z, nightMode = false) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addBox(g, 0.45, 0.6, 0.45, 0, 0.3, 0, mat("#3a3f4a"));
    addBox(g, 0.24, 9.2, 0.24, 0, 4.9, 0, mat("#2e333d"));
    addBox(g, 1.6, 0.22, 0.22, 0.7, 9.4, 0, mat("#2e333d"));
    const bulbMat = mat("#fff4cc", {
      emissive: "#ffd27a",
      emissiveIntensity: nightMode ? 2.4 : 0.45,
      roughness: 0.15,
    });
    addBox(g, 0.68, 0.42, 0.68, 1.35, 9.15, 0, bulbMat, false);
    if (nightMode) {
      const pt = new THREE.PointLight("#ffcb74", 26, 22, 1.5);
      pt.position.set(1.35, 8.6, 0);
      g.add(pt);
    }
    return g;
  }

  function makeBlockyCar(colorHex) {
    const g = new THREE.Group();
    addBox(g, 3.6, 1.2, 7.2, 0, 1.1, 0, mat(colorHex, { roughness: 0.32, metalness: 0.18 }));
    addBox(g, 3.2, 1.15, 3.8, 0, 2.25, -0.4, mat(colorHex, { roughness: 0.32, metalness: 0.18 }));
    addBox(g, 2.95, 0.78, 3.9, 0, 2.25, -0.4, mat("#a8d8ff", { roughness: 0.1, metalness: 0.4, opacity: 0.9 }));
    const wheelMat = mat("#181b20", { roughness: 0.85 });
    [[-1.85, -2.1], [1.85, -2.1], [-1.85, 2.1], [1.85, 2.1]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.48, 14), wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.68, wz);
      g.add(w);
    });
    // Headlights
    const hlMat = mat("#fff8d6", { emissive: "#ffe99e", emissiveIntensity: 1.5 });
    addBox(g, 0.65, 0.38, 0.14, -1.1, 1.18, 3.62, hlMat, false);
    addBox(g, 0.65, 0.38, 0.14, 1.1, 1.18, 3.62, hlMat, false);
    return g;
  }

  function makeClouds(y = 26) {
    const group = new THREE.Group();
    const cm = mat("#ffffff", { roughness: 0.95, emissive: "#dce8f8", emissiveIntensity: 0.12 });
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      const px = (i - 3.5) * 18;
      const pz = -28 - (i % 3) * 16;
      cg.position.set(px, y + (i % 2) * 3.5, pz);
      addBox(cg, 9.5, 2.2, 5.2, 0, 0, 0, cm, false);
      addBox(cg, 5.4, 2.0, 4.0, -1.2, 1.5, 0, cm, false);
      addBox(cg, 4.2, 1.6, 3.6, 2.1, 1.3, 0.4, cm, false);
      group.add(cg);
    }
    return group;
  }

  function makeHoop(z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(0, 0, z);
    g.rotation.y = rotY;
    // Pole
    addBox(g, 0.55, 10.6, 0.55, 0, 5.3, -1.6, mat("#2e333d", { metalness: 0.4, roughness: 0.4 }));
    addBox(g, 0.42, 0.42, 2.0, 0, 9.8, -0.7, mat("#2e333d"));
    // Backboard
    addBox(g, 5.4, 3.5, 0.22, 0, 9.9, 0.3, mat("#e8f2fc", { roughness: 0.18, opacity: 0.92, transparent: true }));
    addBox(g, 5.5, 0.22, 0.26, 0, 11.6, 0.3, mat("#d92b2b"), false);
    addBox(g, 5.5, 0.22, 0.26, 0, 8.2, 0.3, mat("#d92b2b"), false);
    addBox(g, 1.6, 1.2, 0.26, 0, 9.4, 0.32, mat("#d92b2b"), false);
    addBox(g, 1.28, 0.9, 0.28, 0, 9.4, 0.33, mat("#f2f6fb"), false);
    // Orange rim
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.1, 10, 24), mat("#ff5e1a", { roughness: 0.3, metalness: 0.3 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 8.85, 1.22);
    g.add(rim);
    // Stylized net cylinder
    const net = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.52, 1.35, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: "#f5f5f5", wireframe: true, transparent: true, opacity: 0.8 })
    );
    net.position.set(0, 8.15, 1.22);
    g.add(net);
    return g;
  }

  function buildSet(setName, lightingName) {
    const group = new THREE.Group();
    const animated = {};
    const nightMode = lightingName === "eerie_night" || lightingName === "danger_red";

    if (setName === "town_street") {
      // Classic studded Roblox baseplate grass
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(160, 160),
        mat("#ffffff", { map: T.studsTexture(nightMode ? "#2c5434" : "#4ea84f", 38, 38, "grass"), roughness: 0.88 })
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      group.add(grass);

      // Road & sidewalks
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(11.5, 150),
        mat("#ffffff", { map: T.asphaltTexture(true), roughness: 0.86 })
      );
      road.rotation.x = -Math.PI / 2;
      road.position.y = 0.04;
      road.receiveShadow = true;
      group.add(road);

      // White crosswalk stripes
      for (let i = -4; i <= 4; i += 2) {
        addBox(group, 1.0, 0.06, 3.6, i, 0.04, 1.2, mat("#f2f4f7"), false);
      }

      [-8.2, 8.2].forEach((sx) => {
        const sw = new THREE.Mesh(
          new THREE.BoxGeometry(5.0, 0.24, 150),
          mat("#ffffff", { map: T.sidewalkTexture(2, 26), roughness: 0.82 })
        );
        sw.position.set(sx, 0.12, 0);
        sw.receiveShadow = true;
        group.add(sw);
      });

      // Colorful suburban Roblox houses lining both sides
      const leftColors = [["#d9b38c", "#7a3b2e"], ["#a8c6d8", "#354b5e"], ["#e8c8b0", "#69412f"]];
      const rightColors = [["#c7d4b5", "#4f5c41"], ["#d9a4a4", "#5e3333"], ["#c2d1e0", "#3a4959"]];
      [-22, -4, 14].forEach((z, i) => {
        group.add(makeHouse(-17.5, z, Math.PI / 2, leftColors[i][0], leftColors[i][1], nightMode));
        group.add(makeHouse(17.5, z, -Math.PI / 2, rightColors[i][0], rightColors[i][1], nightMode));
      });

      // Streetlamps
      [-18, 2, 22].forEach((z) => {
        group.add(makeStreetLamp(-7.2, z, nightMode));
        const rLamp = makeStreetLamp(7.2, z - 8, nightMode);
        rLamp.rotation.y = Math.PI;
        group.add(rLamp);
      });

      // Trees & town water tower landmark in the distance
      [[-12.5, -13], [12.5, -12], [-13, 6], [13.5, 5], [-12.5, 22], [12.5, 24], [-22, -32], [20, -34]].forEach(([x, z], idx) => {
        group.add(makeTree(x, z, 0.9 + (idx % 3) * 0.18));
      });

      // Iconic town water tower on hill behind street
      const tower = new THREE.Group();
      tower.position.set(0, 0, -48);
      [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([lx, lz]) => {
        addBox(tower, 0.7, 16, 0.7, lx, 8, lz, mat("#586170"));
      });
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 7.2, 16), mat("#b6c0cc", { metalness: 0.25, roughness: 0.45 }));
      tank.position.set(0, 19.2, 0);
      tower.add(tank);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(5.8, 3.6, 16), mat("#3f4957"));
      cone.position.set(0, 24.4, 0);
      tower.add(cone);
      group.add(tower);

      // Animated passing blocky car
      const car = makeBlockyCar("#e04a3f");
      car.position.set(-2.9, 0.05, -24);
      group.add(car);
      animated.car = car;
      animated.clouds = makeClouds(28);
      group.add(animated.clouds);
    } else if (setName === "basketball_court") {
      // Surrounding grass
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(160, 160),
        mat("#ffffff", { map: T.studsTexture(nightMode ? "#264d2d" : "#4ea84f", 38, 38, "cgrass"), roughness: 0.88 })
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      group.add(grass);

      // Iconic vibrant blue/red court surface
      const court = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 34),
        mat("#ffffff", { map: T.courtTexture(), roughness: 0.72 })
      );
      court.rotation.x = -Math.PI / 2;
      court.position.y = 0.06;
      court.receiveShadow = true;
      group.add(court);

      // Hoops
      group.add(makeHoop(-15.5, 0));
      group.add(makeHoop(15.5, Math.PI));

      // Chain-link fence posts around court perimeter
      const postMat = mat("#646d7a", { metalness: 0.45, roughness: 0.4 });
      for (let z = -17; z <= 17; z += 6.8) {
        addBox(group, 0.25, 5.2, 0.25, -10.5, 2.6, z, postMat);
        addBox(group, 0.25, 5.2, 0.25, 10.5, 2.6, z, postMat);
      }
      const meshMat = new THREE.MeshBasicMaterial({ color: "#b6c2cf", wireframe: true, transparent: true, opacity: 0.26 });
      const fenceL = new THREE.Mesh(new THREE.PlaneGeometry(34, 4.6, 12, 4), meshMat);
      fenceL.rotation.y = Math.PI / 2;
      fenceL.position.set(-10.5, 2.4, 0);
      const fenceR = fenceL.clone();
      fenceR.position.x = 10.5;
      group.add(fenceL, fenceR);

      // Wooden bleachers on right side
      for (let s = 0; s < 3; s++) {
        addBox(group, 1.4, 0.45, 12, 13.0 + s * 1.4, 0.9 + s * 1.1, 0, mat("#9e6f40", { map: T.woodTexture("#9e6f40", 1, 4) }));
      }

      // Background houses & trees so world feels alive like HussHero!
      group.add(makeHouse(-22, -16, Math.PI / 2, "#e0c29e", "#6d3b2b", nightMode));
      group.add(makeHouse(-22, 8, Math.PI / 2, "#a9c5d6", "#384c61", nightMode));
      group.add(makeHouse(24, -18, -Math.PI / 2, "#d1a8a8", "#593535", nightMode));
      [[-15, -24], [15, -25], [-16, 20], [17, 19], [0, -32]].forEach(([x, z]) => group.add(makeTree(x, z, 1.15)));

      // Stadium floodlights
      [[-10.8, -14], [10.8, -14]].forEach(([x, z]) => {
        addBox(group, 0.4, 15, 0.4, x, 7.5, z, mat("#2e333d"));
        addBox(group, 2.6, 1.0, 0.5, x, 15.2, z, mat("#fff6d4", { emissive: "#ffe49e", emissiveIntensity: nightMode ? 2.2 : 0.4 }), false);
      });

      animated.clouds = makeClouds(28);
      group.add(animated.clouds);
    } else if (setName === "living_room") {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        mat("#ffffff", { map: T.woodTexture("#966941", 6, 6), roughness: 0.65 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      const wallMat = mat("#e3d5c1", { roughness: 0.88 });
      addBox(group, 24, 12, 0.6, 0, 6, -9.5, wallMat);
      addBox(group, 0.6, 12, 24, -11.5, 6, 0, wallMat);
      addBox(group, 0.6, 12, 24, 11.5, 6, 0, wallMat);
      // Warm rug
      addBox(group, 10, 0.08, 7.5, 0, 0.04, 1.0, mat("#a8463e", { roughness: 0.95 }), false);
      // Couch
      addBox(group, 8.2, 1.6, 3.0, 0, 0.8, -5.8, mat("#44607d", { roughness: 0.88 }));
      addBox(group, 8.2, 2.4, 1.0, 0, 2.2, -7.1, mat("#385069", { roughness: 0.88 }));
      addBox(group, 0.9, 2.0, 3.0, -3.9, 1.4, -5.8, mat("#385069", { roughness: 0.88 }));
      addBox(group, 0.9, 2.0, 3.0, 3.9, 1.4, -5.8, mat("#385069", { roughness: 0.88 }));
      // Coffee table
      addBox(group, 4.8, 0.35, 2.4, 0, 1.15, -1.8, mat("#5e3e24", { map: T.woodTexture("#5e3e24", 2, 1) }));
      [[-2.0, -2.7], [2.0, -2.7], [-2.0, -0.9], [2.0, -0.9]].forEach(([lx, lz]) => {
        addBox(group, 0.28, 1.1, 0.28, lx, 0.55, lz, mat("#472e19"));
      });
      // Window with sky glow
      addBox(group, 5.2, 4.2, 0.25, -6.2, 6.2, -9.1, mat("#f5f5f5"), false);
      addBox(group, 4.4, 3.4, 0.32, -6.2, 6.2, -9.05, mat(nightMode ? "#162447" : "#87c9ff", { emissive: nightMode ? "#213c78" : "#80c8ff", emissiveIntensity: 0.8 }), false);
      // Framed picture
      addBox(group, 3.2, 2.4, 0.18, 2.2, 6.6, -9.1, mat("#3d2b1f"), false);
      addBox(group, 2.7, 1.9, 0.22, 2.2, 6.6, -9.08, mat("#f0b86e"), false);
      // Front door
      addBox(group, 3.4, 6.8, 0.3, 6.8, 3.4, -9.1, mat("#613b22", { map: T.woodTexture("#613b22", 1, 2) }));
      // Warm standing lamp
      addBox(group, 0.24, 6.2, 0.24, -5.8, 3.1, -5.6, mat("#2e3038"));
      addBox(group, 1.5, 1.2, 1.5, -5.8, 6.5, -5.6, mat("#ffefc7", { emissive: "#ffd27a", emissiveIntensity: 1.5 }), false);
      const lampPt = new THREE.PointLight("#ffd082", 20, 18, 1.6);
      lampPt.position.set(-5.8, 6.2, -5.2);
      group.add(lampPt);
    } else if (setName === "bedroom_night") {
      // Baseplate / JustStuds night bedroom!
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        mat("#ffffff", { map: T.woodTexture("#5c4330", 5, 5), roughness: 0.72 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      const wallMat = mat("#363f54", { roughness: 0.9 });
      addBox(group, 20, 11, 0.6, 0, 5.5, -8.5, wallMat);
      addBox(group, 0.6, 11, 20, -9.5, 5.5, 0, wallMat);
      addBox(group, 0.6, 11, 20, 9.5, 5.5, 0, wallMat);

      // Bed
      addBox(group, 4.6, 1.0, 6.8, -5.4, 0.5, -3.5, mat("#47301e"));
      addBox(group, 4.3, 0.9, 6.5, -5.4, 1.4, -3.5, mat("#e8ecf2"));
      addBox(group, 4.4, 0.95, 4.4, -5.4, 1.55, -2.4, mat("#2e4a7d")); // blanket
      addBox(group, 3.0, 0.55, 1.4, -5.4, 2.05, -5.8, mat("#f5f7fa")); // pillow

      // Nightstand + warm lamp
      addBox(group, 1.8, 1.8, 1.8, -1.6, 0.9, -5.8, mat("#4d3624"));
      addBox(group, 0.8, 0.9, 0.8, -1.6, 2.3, -5.8, mat("#ffe6b3", { emissive: "#ffbe55", emissiveIntensity: 2.0 }), false);
      const nl = new THREE.PointLight("#ffbe5c", 18, 14, 1.5);
      nl.position.set(-1.6, 3.0, -5.2);
      group.add(nl);

      // Moonlight window
      addBox(group, 4.4, 4.0, 0.25, 2.8, 5.8, -8.15, mat("#1e2430"), false);
      addBox(group, 3.8, 3.4, 0.30, 2.8, 5.8, -8.12, mat("#1a3566", { emissive: "#4f7ec9", emissiveIntensity: 1.25 }), false);
      addBox(group, 0.16, 3.4, 0.34, 2.8, 5.8, -8.09, mat("#1e2430"), false);
      const moonLight = new THREE.PointLight("#7aaeff", 16, 18, 1.4);
      moonLight.position.set(2.8, 5.5, -5.5);
      group.add(moonLight);

      // Desk + glowing PC monitor
      addBox(group, 4.2, 0.32, 2.0, 4.2, 2.2, -5.2, mat("#3d2d22"));
      addBox(group, 2.2, 1.4, 0.16, 4.2, 3.2, -5.6, mat("#111318"), false);
      addBox(group, 1.95, 1.15, 0.19, 4.2, 3.2, -5.58, mat("#3b82f6", { emissive: "#3b82f6", emissiveIntensity: 1.4 }), false);
    } else if (setName === "school_hallway") {
      // Bright fluorescent classic Roblox hallway framing centerpiece Locker #0 on the back wall
      const hallBright = lightingName === "town_day" || lightingName === "warm_interior" || lightingName === "golden_hour";
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 42),
        mat("#ffffff", { map: T.checkerTileTexture("#e2e7ee", "#a6b2c2", 4, 12), roughness: 0.36, metalness: 0.06 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, 0, 12);
      floor.receiveShadow = true;
      group.add(floor);

      const wallM = mat(hallBright ? "#e4eaf0" : "#cdd6e2", { roughness: 0.82 });
      const wainscotM = mat(hallBright ? "#b6c2d1" : "#8e9caf", { roughness: 0.78 });
      // Side walls + back wall + ceiling
      addBox(group, 0.6, 10, 42, -7, 5, 12, wallM);
      addBox(group, 0.6, 10, 42, 7, 5, 12, wallM);
      addBox(group, 14.6, 10, 0.8, 0, 5, -7.2, wallM);
      addBox(group, 14.6, 0.6, 42, 0, 10, 12, mat("#f3f6fa"), false);
      // Baseboard trim
      addBox(group, 0.72, 0.9, 42, -6.92, 0.45, 12, wainscotM);
      addBox(group, 0.72, 0.9, 42, 6.92, 0.45, 12, wainscotM);
      addBox(group, 14.2, 0.9, 0.92, 0, 0.45, -7.12, wainscotM);

      // Helper for normal bright colorful lockers
      function addStandardLocker(x, z, rotY, colorHex) {
        const lg = new THREE.Group();
        lg.position.set(x, 0, z);
        lg.rotation.y = rotY;
        addBox(lg, 1.85, 6.4, 1.35, 0, 3.2, 0, mat(colorHex, { roughness: 0.40, metalness: 0.25 }));
        // Recessed door seam + vents + chrome handle
        addBox(lg, 1.56, 5.8, 0.08, 0, 3.2, 0.68, mat(colorHex, { roughness: 0.34, metalness: 0.30 }), false);
        for (let vi = 0; vi < 3; vi++) {
          addBox(lg, 0.86, 0.12, 0.06, 0, 5.3 - vi * 0.26, 0.73, mat("#1e2430"), false);
        }
        addBox(lg, 0.14, 0.56, 0.12, 0.58, 3.4, 0.74, mat("#cfd6df", { metalness: 0.85, roughness: 0.2 }), false);
        // White number plate
        addBox(lg, 0.48, 0.26, 0.05, 0, 5.72, 0.73, mat("#f5f7fa"), false);
        group.add(lg);
      }

      // Side rows of blue (left) and red (right) lockers
      for (let z = -3.8; z <= 18; z += 2.4) {
        addStandardLocker(-6.15, z, Math.PI / 2, "#2e6db4");
        addStandardLocker(6.15, z, -Math.PI / 2, "#c9423a");
      }
      // Back wall flanking lockers framing Locker #0
      addStandardLocker(-5.05, -6.15, 0, "#2e6db4");
      addStandardLocker(-3.05, -6.15, 0, "#2e6db4");
      addStandardLocker(3.05, -6.15, 0, "#c9423a");
      addStandardLocker(5.05, -6.15, 0, "#c9423a");

      // Bright fluorescent ceiling panels & practical fill lights so contrast with Locker #0 pops
      const fluorIntensity = lightingName === "danger_red" ? 0.55 : (lightingName === "eerie_night" ? 0.95 : 1.75);
      const fluorColor = lightingName === "danger_red" ? "#ffd0d0" : "#f2f8ff";
      for (let z = -2.5; z <= 22; z += 6.5) {
        addBox(group, 4.2, 0.22, 1.3, 0, 9.6, z, mat("#ffffff", { emissive: fluorColor, emissiveIntensity: fluorIntensity }), false);
      }
      const hallLight1 = new THREE.PointLight(lightingName === "danger_red" ? "#ff9090" : "#eef6ff", hallBright ? 38 : 16, 28, 1.2);
      hallLight1.position.set(0, 8.8, 3.0);
      group.add(hallLight1);
      const hallLight2 = new THREE.PointLight(lightingName === "warm_interior" ? "#ffe4b8" : "#dceeff", hallBright ? 28 : 12, 24, 1.2);
      hallLight2.position.set(0, 8.8, 12.5);
      group.add(hallLight2);

      // ===== CENTERPIECE: LOCKER #0 =====
      const locker0 = new THREE.Group();
      locker0.position.set(0, 0, -6.0);

      const darkSteel = mat("#15171d", { roughness: 0.52, metalness: 0.68 });
      const frameSteel = mat("#23262f", { roughness: 0.45, metalness: 0.72 });
      const voidMat = new THREE.MeshBasicMaterial({ color: "#020103" });
      const crackMat = new THREE.MeshStandardMaterial({
        color: "#ff5514",
        emissive: "#ff2a06",
        emissiveIntensity: 2.2,
        roughness: 0.15,
      });

      // Outer steel frame (top, bottom, left, right)
      addBox(locker0, 3.36, 0.42, 1.9, 0, 7.45, 0, frameSteel); // top cap
      addBox(locker0, 3.36, 0.24, 1.9, 0, 0.12, 0, frameSteel); // base plinth
      addBox(locker0, 0.32, 7.55, 1.9, -1.52, 3.775, 0, frameSteel); // left jamb
      addBox(locker0, 0.32, 7.55, 1.9, 1.52, 3.775, 0, frameSteel); // right jamb

      // Pitch-black dungeon void interior recess
      addBox(locker0, 2.76, 7.15, 0.25, 0, 3.78, -0.78, voidMat, false);
      addBox(locker0, 0.18, 7.15, 1.65, -1.32, 3.78, -0.05, voidMat, false);
      addBox(locker0, 0.18, 7.15, 1.65, 1.32, 3.78, -0.05, voidMat, false);
      addBox(locker0, 2.76, 0.18, 1.65, 0, 7.25, -0.05, voidMat, false);
      addBox(locker0, 2.76, 0.18, 1.65, 0, 0.28, -0.05, voidMat, false);

      // Fiery dungeon portal glow strips deep inside the void
      const portalBack = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 5.2),
        new THREE.MeshBasicMaterial({ color: "#ff3308", transparent: true, opacity: 0.32 })
      );
      portalBack.position.set(0, 3.6, -0.64);
      locker0.add(portalBack);
      const innerVoidLight = new THREE.PointLight("#ff3608", 22, 16, 1.5);
      innerVoidLight.position.set(0, 3.6, -0.15);
      locker0.add(innerVoidLight);

      // Glowing red-orange seam cracks around frame
      const crackR = addBox(locker0, 0.09, 7.05, 0.14, 1.36, 3.78, 0.86, crackMat, false);
      const crackL = addBox(locker0, 0.07, 7.05, 0.14, -1.36, 3.78, 0.86, crackMat, false);
      const crackT = addBox(locker0, 2.78, 0.09, 0.14, 0, 7.26, 0.86, crackMat, false);
      const crackB = addBox(locker0, 2.78, 0.11, 0.14, 0, 0.28, 0.86, crackMat, false);

      // #0 glowing red plate canvas texture mounted prominently above door top (visible over hero head!)
      const plateCanvas = document.createElement("canvas");
      plateCanvas.width = 512;
      plateCanvas.height = 256;
      const pctx = plateCanvas.getContext("2d");
      pctx.fillStyle = "#120608";
      pctx.fillRect(0, 0, 512, 256);
      pctx.strokeStyle = "#ff2e1a";
      pctx.lineWidth = 18;
      pctx.strokeRect(12, 12, 488, 232);
      pctx.shadowColor = "#ff2400";
      pctx.shadowBlur = 28;
      pctx.fillStyle = "#ff3b24";
      pctx.font = "900 185px sans-serif";
      pctx.textAlign = "center";
      pctx.textBaseline = "middle";
      pctx.fillText("#0", 256, 136);
      const plateTex = new THREE.CanvasTexture(plateCanvas);
      plateTex.colorSpace = THREE.SRGBColorSpace;
      const plateMat = new THREE.MeshStandardMaterial({
        map: plateTex,
        emissive: "#ff2a14",
        emissiveMap: plateTex,
        emissiveIntensity: 1.55,
        roughness: 0.25,
      });
      // Mount #0 sign plate clearly above the locker door frame at y = 7.72
      addBox(locker0, 2.08, 0.98, 0.18, 0, 7.72, 0.94, plateMat, false);

      // Animatable hinged steel door pivoted on the LEFT jamb
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-1.36, 0, 0.84);
      addBox(doorPivot, 2.74, 6.96, 0.20, 1.37, 3.76, 0, darkSteel);
      // Inner matte backing & vents
      addBox(doorPivot, 2.40, 6.40, 0.06, 1.37, 3.76, 0.11, mat("#101116", { roughness: 0.62, metalness: 0.55 }), false);
      for (let vi = 0; vi < 4; vi++) {
        addBox(doorPivot, 1.55, 0.15, 0.08, 1.37, 5.75 - vi * 0.30, 0.13, mat("#050507"), false);
        addBox(doorPivot, 1.42, 0.05, 0.09, 1.37, 5.75 - vi * 0.30, 0.135, crackMat, false);
      }
      // Subtle #0 emblem plate right on door face too
      addBox(doorPivot, 1.18, 0.58, 0.08, 1.37, 6.62, 0.14, plateMat, false);
      // Handle + heavy padlock
      addBox(doorPivot, 0.18, 0.86, 0.18, 2.38, 3.25, 0.16, mat("#3d424f", { metalness: 0.85, roughness: 0.25 }), false);

      // Heavy chain wrap & padlock across lower-mid door (below character head height!)
      const doorChainGroup = new THREE.Group();
      const dChainMat = new THREE.MeshStandardMaterial({
        color: "#221d23",
        metalness: 0.88,
        roughness: 0.28,
        emissive: "#6b1206",
        emissiveIntensity: 0.45,
      });
      const dLinkGeo = new THREE.TorusGeometry(0.13, 0.044, 8, 12);
      for (let i = 0; i <= 11; i++) {
        const u = i / 11;
        const lk = new THREE.Mesh(dLinkGeo, (i >= 4 && i <= 7 && i % 2 === 0) ? crackMat : dChainMat);
        lk.position.set(0.12 + u * 2.50, 3.65 - u * 1.55 - Math.sin(u * Math.PI) * 0.22, 0.22);
        lk.rotation.set(i % 2 === 0 ? 0.15 : Math.PI * 0.45, 0.1, -0.45);
        doorChainGroup.add(lk);

        const lk2 = new THREE.Mesh(dLinkGeo, (i >= 4 && i <= 7 && i % 2 === 1) ? crackMat : dChainMat);
        lk2.position.set(0.12 + u * 2.50, 2.05 + u * 1.48 - Math.sin(u * Math.PI) * 0.18, 0.24);
        lk2.rotation.set(i % 2 === 0 ? Math.PI * 0.45 : 0.15, 0.1, 0.45);
        doorChainGroup.add(lk2);
      }
      // Heavy steel padlock at center crossing
      const padlock = new THREE.Group();
      padlock.position.set(1.37, 2.82, 0.34);
      addBox(padlock, 0.54, 0.56, 0.24, 0, 0, 0, mat("#2a2d36", { metalness: 0.9, roughness: 0.26 }), false);
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.048, 8, 16, Math.PI), mat("#7e8694", { metalness: 0.9, roughness: 0.2 }));
      shackle.position.set(0, 0.27, 0);
      padlock.add(shackle);
      const keyhole = addBox(padlock, 0.12, 0.20, 0.26, 0, -0.02, 0.02, crackMat, false);
      doorChainGroup.add(padlock);
      doorPivot.add(doorChainGroup);

      locker0.add(doorPivot);
      group.add(locker0);

      // Wall analog school clock (left above lockers)
      const clockGroup = new THREE.Group();
      clockGroup.position.set(-4.05, 8.05, -6.68);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.16, 24), mat("#242830", { metalness: 0.5, roughness: 0.35 }));
      rim.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.18, 24), mat("#f8fafc", { roughness: 0.4 }));
      face.rotation.x = Math.PI / 2;
      const handH = addBox(clockGroup, 0.07, 0.34, 0.06, 0, 0.14, 0.12, mat("#14151a"), false);
      const handM = addBox(clockGroup, 0.05, 0.48, 0.06, 0, 0.20, 0.13, mat("#d92b2b"), false);
      clockGroup.add(rim, face);
      group.add(clockGroup);

      // Wall school alarm bell (right above lockers)
      const wallBell = new THREE.Group();
      wallBell.position.set(4.05, 8.05, -6.68);
      const bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), mat("#d92b2b", { metalness: 0.45, roughness: 0.24 }));
      bellDome.rotation.x = Math.PI / 2;
      wallBell.add(bellDome);
      addBox(wallBell, 0.16, 0.42, 0.14, 0, -0.58, 0.08, mat("#cfd6df", { metalness: 0.85, roughness: 0.2 }), false);
      group.add(wallBell);

      animated.lockerDoorPivot = doorPivot;
      animated.doorChainGroup = doorChainGroup;
      animated.innerVoidLight = innerVoidLight;
      animated.portalBack = portalBack;
      animated.crackMat = crackMat;
      animated.clockMinHand = handM;
      animated.clockHourHand = handH;
      animated.wallBell = wallBell;
      animated.setLockerState = function (openAmount, glowAmount, tGlobal) {
        const op = Math.max(0, Math.min(1, openAmount));
        // Negative Y rotation swings right edge of door outward into +Z hallway!
        doorPivot.rotation.y = -op * 1.48;
        doorChainGroup.visible = op < 0.35;
        doorChainGroup.rotation.z = op * 0.35;
        const pulse = 0.85 + 0.15 * Math.sin(tGlobal * 6.5);
        crackMat.emissiveIntensity = (1.1 + glowAmount * 2.1) * pulse;
        innerVoidLight.intensity = 10 + op * 36 + glowAmount * 14;
        portalBack.material.opacity = 0.22 + op * 0.62;
      };
      // Default subtle alive pulsing seam glow (even on Frame 0!)
      animated.setLockerState(0.0, 0.55, 0);
    } else if (setName === "rooftop_dusk") {
      const deck = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        mat("#4e535e", { map: T.studsTexture("#4e535e", 10, 10, "roofdeck"), roughness: 0.88 })
      );
      deck.rotation.x = -Math.PI / 2;
      deck.receiveShadow = true;
      group.add(deck);
      // Parapet ledges
      addBox(group, 24, 1.8, 0.8, 0, 0.9, -11.6, mat("#393e47"));
      addBox(group, 0.8, 1.8, 24, -11.6, 0.9, 0, mat("#393e47"));
      addBox(group, 0.8, 1.8, 24, 11.6, 0.9, 0, mat("#393e47"));
      // AC unit
      addBox(group, 4.2, 2.8, 3.2, -6.5, 1.4, -7.2, mat("#7a828f", { metalness: 0.3, roughness: 0.5 }));
      // City skyline silhouettes
      const winEm = nightMode ? "#ffcf70" : "#ffbb6b";
      for (let i = -5; i <= 5; i++) {
        const h = 16 + ((i * 19 + 40) % 24);
        const bx = i * 9.5;
        addBox(group, 7.6, h, 7.6, bx, h / 2 - 14, -36 - (Math.abs(i) % 3) * 8, mat("#1e2330", { emissive: "#10141f" }), false);
        for (let wy = 2; wy < h - 3; wy += 4.2) {
          if ((i + wy) % 3 !== 0) {
            addBox(group, 1.1, 1.1, 0.2, bx - 1.5, wy - 14, -32.1 - (Math.abs(i) % 3) * 8, mat(winEm, { emissive: winEm, emissiveIntensity: 1.3 }), false);
          }
        }
      }
    } else if (setName === "dark_alley") {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 50),
        mat("#272b33", { map: T.asphaltTexture(false), roughness: 0.65 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);
      addBox(group, 1.2, 16, 50, -6.8, 8, 0, mat("#ffffff", { map: T.brickTexture("#4a3634", "#211b1a", 8, 5) }));
      addBox(group, 1.2, 16, 50, 6.8, 8, 0, mat("#ffffff", { map: T.brickTexture("#3c434d", "#1d2026", 8, 5) }));
      // Dumpster
      addBox(group, 3.6, 2.8, 5.2, 4.1, 1.4, -7.5, mat("#2e5940", { roughness: 0.65 }));
      // Overhead eerie lamp
      addBox(group, 1.2, 0.4, 1.2, 0, 10.2, -3.0, mat("#fff4cc", { emissive: "#ffcf70", emissiveIntensity: 2.2 }), false);
      const pt = new THREE.PointLight("#ffbf66", 28, 22, 1.4);
      pt.position.set(0, 9.5, -3.0);
      group.add(pt);
    }

    return { group, animated };
  }

  function makeHalfSandwich() {
    const sg = new THREE.Group();
    const breadMat = mat("#e3b671", { roughness: 0.75 });
    const crustMat = mat("#9e6b32", { roughness: 0.85 });
    const lettuceMat = mat("#42b549", { roughness: 0.65 });
    const cheeseMat = mat("#ffd43b", { roughness: 0.45 });
    const meatMat = mat("#c2524c", { roughness: 0.55 });
    // Triangular half-sandwich layers using rotated extruded shape
    const shape = new THREE.Shape();
    shape.moveTo(-0.46, -0.32);
    shape.lineTo(0.46, -0.32);
    shape.lineTo(-0.46, 0.36);
    shape.closePath();
    const breadGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
    const bot = new THREE.Mesh(breadGeo, breadMat);
    bot.rotation.x = -Math.PI / 2;
    const top = new THREE.Mesh(breadGeo, breadMat);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.20;
    const fillGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
    const lettuce = new THREE.Mesh(fillGeo, lettuceMat);
    lettuce.rotation.x = -Math.PI / 2;
    lettuce.position.y = 0.09;
    const meat = new THREE.Mesh(fillGeo, meatMat);
    meat.rotation.x = -Math.PI / 2;
    meat.position.y = 0.13;
    const cheese = new THREE.Mesh(fillGeo, cheeseMat);
    cheese.rotation.x = -Math.PI / 2;
    cheese.position.y = 0.16;
    const crust = addBox(sg, 0.94, 0.28, 0.06, 0, 0.14, 0.32, crustMat, false);
    sg.add(bot, lettuce, meat, cheese, top, crust);
    return sg;
  }

  function makeStoryProp(spec) {
    const type = spec.type;
    if (type === "basketball") {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.56, 20, 16),
        mat("#e86f24", { roughness: 0.52 })
      );
      m.castShadow = true;
      return m;
    }
    if (type === "balloon") {
      const g = new THREE.Group();
      const color = spec.color || "#ff2e3b";
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 24, 20),
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.16,
          metalness: 0.08,
          emissive: color,
          emissiveIntensity: 0.12,
        })
      );
      sphere.scale.set(1.0, 1.18, 1.0);
      sphere.castShadow = true;
      g.add(sphere);
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 8), mat(color));
      knot.position.y = -1.16;
      g.add(knot);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.2, 6), mat("#f2f2f2", { roughness: 0.6 }));
      str.position.y = -2.75;
      g.add(str);
      return g;
    }
    if (type === "cash_stack") {
      const g = new THREE.Group();
      addBox(g, 1.1, 0.48, 0.58, 0, 0.24, 0, mat("#3ba55d", { roughness: 0.6 }));
      addBox(g, 0.22, 0.50, 0.62, 0, 0.25, 0, mat("#f2c14e"), false);
      return g;
    }
    if (type === "stopwatch") {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 20), mat("#f2c14e", { metalness: 0.75, roughness: 0.2 }));
      disc.rotation.x = Math.PI / 2;
      g.add(disc);
      return g;
    }
    if (type === "lunch_tray") {
      const g = new THREE.Group();
      const metalM = mat("#cfd6e0", { metalness: 0.78, roughness: 0.24 });
      addBox(g, 2.0, 0.10, 1.35, 0, 0.05, 0, metalM);
      // Raised rim around tray
      addBox(g, 2.06, 0.14, 0.08, 0, 0.10, -0.66, metalM);
      addBox(g, 2.06, 0.14, 0.08, 0, 0.10, 0.66, metalM);
      addBox(g, 0.08, 0.14, 1.36, -1.0, 0.10, 0, metalM);
      addBox(g, 0.08, 0.14, 1.36, 1.0, 0.10, 0, metalM);
      // Half sandwich on tray
      const sw = makeHalfSandwich();
      sw.position.set(-0.34, 0.12, 0.08);
      sw.scale.setScalar(0.85);
      g.add(sw);
      // Small milk carton + apple
      addBox(g, 0.36, 0.52, 0.36, 0.58, 0.36, -0.26, mat("#f5f7fa", { roughness: 0.45 }));
      addBox(g, 0.38, 0.14, 0.38, 0.58, 0.52, -0.26, mat("#3b82f6"), false);
      const apple = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat("#e03131", { roughness: 0.32 }));
      apple.position.set(0.54, 0.26, 0.34);
      g.add(apple);
      return g;
    }
    if (type === "sandwich") {
      return makeHalfSandwich();
    }
    if (type === "chains") {
      const g = new THREE.Group();
      const glowMat = new THREE.MeshStandardMaterial({
        color: "#ff5514",
        emissive: "#ff2a06",
        emissiveIntensity: 2.1,
        metalness: 0.72,
        roughness: 0.22,
      });
      const darkSteelMat = new THREE.MeshStandardMaterial({
        color: "#2a2024",
        metalness: 0.85,
        roughness: 0.32,
        emissive: "#9e1c08",
        emissiveIntensity: 0.75,
      });
      const linkGeo = new THREE.TorusGeometry(0.24, 0.075, 8, 14);
      // Two dramatic jagged chains ripping outward along +Z from Locker #0
      [-0.85, 0.85].forEach((offsetX, strand) => {
        for (let i = 0; i < 18; i++) {
          const z = i * 0.58;
          const sway = Math.sin(i * 0.7 + strand * 2.1) * 0.36;
          const lift = Math.max(0.16, 1.35 * Math.exp(-i * 0.24) + Math.abs(Math.sin(i * 0.9)) * 0.18);
          const link = new THREE.Mesh(linkGeo, i % 2 === 0 ? glowMat : darkSteelMat);
          link.position.set(offsetX + sway, lift, z);
          link.rotation.set(i % 2 === 0 ? Math.PI * 0.48 : 0.12, sway * 0.6, 0.18);
          link.castShadow = true;
          g.add(link);
        }
      });
      return g;
    }
    if (type === "school_bell") {
      const g = new THREE.Group();
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
        mat("#e03131", { metalness: 0.55, roughness: 0.20, emissive: "#5c0b0b", emissiveIntensity: 0.35 })
      );
      dome.rotation.x = Math.PI / 2;
      g.add(dome);
      const striker = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat("#f2f4f7", { metalness: 0.9, roughness: 0.18 }));
      striker.position.set(0, -0.78, 0.18);
      g.add(striker);
      addBox(g, 0.10, 0.38, 0.10, 0, -0.56, 0.16, mat("#b0b7c2", { metalness: 0.85 }), false);
      return g;
    }
    if (type === "locker_open") {
      // Controller marker (invisible mesh) used by scene.js to animate Locker #0 door & glow
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshBasicMaterial({ visible: false }));
      return m;
    }
    if (type === "box") {
      return addBox(new THREE.Group(), 1.8, 1.8, 1.8, 0, 0.9, 0, mat("#b58453", { map: T.woodTexture("#b58453", 1, 1) }));
    }
    return new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), mat(spec.color || "#ffd447"));
  }

  return { buildSet, makeStoryProp };
})();
