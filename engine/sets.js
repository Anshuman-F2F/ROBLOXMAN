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
    } else if (setName === "classroom") {
      // Bright classic Roblox classroom with chalkboard & window for monster shadow!
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(28, 26),
        mat("#ffffff", { map: T.checkerTileTexture("#dfd8c8", "#c7bda8", 8, 8), roughness: 0.65 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      const wallM = mat("#e8eef4", { roughness: 0.85 });
      const trimM = mat("#8a6445", { map: T.woodTexture("#8a6445", 6, 1), roughness: 0.72 });
      // Back wall, side walls, front ceiling beam
      addBox(group, 28, 12, 0.7, 0, 6, -9.5, wallM);
      addBox(group, 0.7, 12, 26, -13.5, 6, 0, wallM);
      addBox(group, 0.7, 12, 26, 13.5, 6, 0, wallM);
      addBox(group, 28, 2.2, 0.8, 0, 1.1, -9.1, trimM);
      addBox(group, 0.8, 2.2, 26, -13.1, 1.1, 0, trimM);
      addBox(group, 0.8, 2.2, 26, 13.1, 1.1, 0, trimM);

      // Big green chalkboard on back wall
      addBox(group, 12.6, 5.8, 0.25, -1.8, 5.7, -9.02, mat("#6b4423"), false);
      const boardTex = T.chalkboardTexture();
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(11.9, 5.2),
        new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.85 })
      );
      board.position.set(-1.8, 5.7, -8.87);
      group.add(board);
      // Chalk tray
      addBox(group, 12.6, 0.24, 0.6, -1.8, 2.78, -8.82, mat("#59371b"), false);

      // Giant bright window on right-back wall where the monster shadow can lean in!
      addBox(group, 6.6, 5.6, 0.3, 8.6, 5.8, -9.05, mat("#f8fafc"), false);
      const winGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(5.9, 4.9),
        mat("#9dd6ff", { emissive: "#7cc8ff", emissiveIntensity: 0.55, roughness: 0.15 })
      );
      winGlass.position.set(8.6, 5.8, -8.88);
      group.add(winGlass);
      // Monster silhouette peering outside window (subtle dark shape + glowing yellow eyes!)
      const winShadow = new THREE.Group();
      winShadow.position.set(8.6, 4.6, -8.84);
      const silMat = new THREE.MeshBasicMaterial({ color: "#2d1157", transparent: true, opacity: 0.78 });
      const silHead = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 0.05), silMat);
      silHead.position.y = 1.0;
      const silBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.05), silMat);
      silBody.position.y = -1.2;
      const eyeMat = new THREE.MeshBasicMaterial({ color: "#ffe866" });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), eyeMat);
      eyeL.position.set(-0.72, 1.35, 0.05);
      const eyeR = eyeL.clone(); eyeR.position.x = 0.72;
      const hornSilL = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 8), silMat);
      hornSilL.position.set(-0.95, 2.85, 0.02); hornSilL.rotation.z = 0.25;
      const hornSilR = hornSilL.clone(); hornSilR.position.x = 0.95; hornSilR.rotation.z = -0.25;
      winShadow.add(silHead, silBody, eyeL, eyeR, hornSilL, hornSilR);
      winShadow.visible = false;
      group.add(winShadow);
      animated.winShadow = winShadow;
      // Window muntin crossbars in front of shadow
      addBox(group, 6.2, 0.16, 0.2, 8.6, 5.8, -8.78, mat("#f8fafc"), false);
      addBox(group, 0.16, 5.2, 0.2, 8.6, 5.8, -8.78, mat("#f8fafc"), false);

      // Wall clock above board
      const cRim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 20), mat("#2d323d"));
      cRim.rotation.x = Math.PI / 2; cRim.position.set(-10.0, 8.4, -8.95);
      const cFace = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 20), mat("#ffffff"));
      cFace.rotation.x = Math.PI / 2; cFace.position.set(-10.0, 8.4, -8.94);
      group.add(cRim, cFace);

      // Teacher desk (front left/center)
      addBox(group, 4.6, 0.28, 2.2, -5.6, 2.2, -4.8, mat("#a97549", { map: T.woodTexture("#a97549", 2, 1) }));
      [[-7.6, -5.6], [-3.6, -5.6], [-7.6, -4.0], [-3.6, -4.0]].forEach(([lx, lz]) => {
        addBox(group, 0.24, 2.2, 0.24, lx, 1.1, lz, mat("#5e3e24"));
      });
      const deskApple = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat("#e03131"));
      deskApple.position.set(-4.3, 2.58, -4.6);
      group.add(deskApple);

      // Student desks & chairs (spaced cleanly for clear widescreen character shots!)
      function addStudentDesk(dx, dz) {
        const dg = new THREE.Group();
        dg.position.set(dx, 0, dz);
        addBox(dg, 3.0, 0.22, 1.8, 0, 1.9, 0, mat("#d9a973", { map: T.woodTexture("#d9a973", 1, 1) }));
        [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]].forEach(([lx, lz]) => {
          addBox(dg, 0.14, 1.9, 0.14, lx, 0.95, lz, mat("#4b5563"));
        });
        // Notebook & pencil on top
        addBox(dg, 0.95, 0.06, 0.72, -0.35, 2.04, 0.05, mat("#f8fafc"), false);
        addBox(dg, 0.55, 0.06, 0.08, 0.65, 2.05, 0.15, mat("#ffd43b"), false);
        // Chair behind desk
        addBox(dg, 1.5, 0.16, 1.3, 0, 1.15, 1.45, mat("#2e86de"));
        addBox(dg, 1.5, 1.25, 0.16, 0, 1.8, 2.02, mat("#256ab8"));
        group.add(dg);
      }
      [[-6.8, 0.6], [-1.8, 0.6], [3.6, 0.6], [8.2, 0.6], [-6.8, 5.2], [3.6, 5.2], [8.2, 5.2]].forEach(([dx, dz]) => {
        addStudentDesk(dx, dz);
      });
    } else if (setName === "monster_world") {
      // ENORMOUS COLORFUL PARADISE INSIDE THE MONSTER ("NO RULES MANSION!")
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(180, 180),
        mat("#ffffff", { map: T.studsTexture("#58d67f", 42, 42, "mgrass"), roughness: 0.78 })
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      group.add(grass);

      // Pastel stepping-stone walkway leading straight to the mansion
      for (let z = 14; z >= -18; z -= 3.2) {
        addBox(group, 5.2, 0.14, 2.3, 0, 0.07, z, mat(z % 6 === 0 ? "#fde68a" : "#f9a8d4", { roughness: 0.65 }), false);
      }

      // Grand colorful "NO RULES MANSION!"
      const mansion = new THREE.Group();
      mansion.position.set(0, 0, -24);
      addBox(mansion, 28, 12.5, 12, 0, 6.25, 0, mat("#f3e8ff", { roughness: 0.55 }));
      // Accent lavender side wings
      addBox(mansion, 7.5, 10.5, 13.0, -14.5, 5.25, 0.5, mat("#ddd6fe", { roughness: 0.55 }));
      addBox(mansion, 7.5, 10.5, 13.0, 14.5, 5.25, 0.5, mat("#ddd6fe", { roughness: 0.55 }));
      // Colorful candy roof trims
      addBox(mansion, 30.2, 1.5, 13.4, 0, 12.8, 0, mat("#8b5cf6", { map: T.studsTexture("#8b5cf6", 12, 5, "mroof") }));
      addBox(mansion, 24.0, 1.8, 10.0, 0, 14.4, 0, mat("#ec4899"));
      addBox(mansion, 9.0, 1.4, 14.0, -14.5, 11.0, 0.5, mat("#38bdf8"));
      addBox(mansion, 9.0, 1.4, 14.0, 14.5, 11.0, 0.5, mat("#38bdf8"));
      // Big arched golden doorway
      addBox(mansion, 5.2, 6.2, 0.5, 0, 3.1, 6.08, mat("#fbbf24", { emissive: "#f59e0b", emissiveIntensity: 0.35 }), false);
      addBox(mansion, 4.0, 5.4, 0.6, 0, 2.7, 6.12, mat("#38bdf8", { emissive: "#0ea5e9", emissiveIntensity: 0.45 }), false);
      // Glowing happy mansion windows
      const mWin = mat("#fef08a", { emissive: "#fde047", emissiveIntensity: 0.72, roughness: 0.15 });
      [[-9, 8.2], [-4.5, 8.2], [4.5, 8.2], [9, 8.2], [-9, 3.6], [9, 3.6], [-14.5, 6.2], [14.5, 6.2]].forEach(([wx, wy]) => {
        const wz = Math.abs(wx) > 12 ? 7.12 : 6.12;
        addBox(mansion, 3.2, 2.6, 0.25, wx, wy, wz, mat("#ffffff"), false);
        addBox(mansion, 2.6, 2.1, 0.30, wx, wy, wz + 0.04, mWin, false);
      });
      // Crisp "NO RULES MANSION!" sign banner across upper facade trim
      const mSign = new THREE.Mesh(
        new THREE.PlaneGeometry(16.5, 3.2),
        new THREE.MeshBasicMaterial({ map: T.signTexture("NO RULES MANSION!", "#7c3aed", "#ffffff", "#ffe01b", "WELCOME INSIDE!") })
      );
      mSign.position.set(0, 14.1, 6.95);
      mansion.add(mSign);
      group.add(mansion);

      // Sparkling turquoise swimming pool (left side!)
      const poolGroup = new THREE.Group();
      poolGroup.position.set(-13.5, 0, -2.5);
      addBox(poolGroup, 13.5, 0.26, 11.5, 0, 0.13, 0, mat("#f8fafc", { roughness: 0.55 }), false);
      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(11.6, 9.6),
        mat("#22d3ee", { emissive: "#06b6d4", emissiveIntensity: 0.38, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.90 })
      );
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.28;
      poolGroup.add(water);
      // Cute pink donut floatie bobbing in pool
      const floatie = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.42, 12, 24), mat("#ff4da6", { roughness: 0.28 }));
      floatie.rotation.x = Math.PI / 2;
      floatie.position.set(-1.6, 0.42, 0.5);
      poolGroup.add(floatie);
      animated.floatie = floatie;
      const floatie2 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.34, 12, 24), mat("#ffe01b", { roughness: 0.28 }));
      floatie2.rotation.x = Math.PI / 2;
      floatie2.position.set(2.8, 0.40, -1.6);
      poolGroup.add(floatie2);
      // Striped beach umbrella
      addBox(poolGroup, 0.22, 4.6, 0.22, -6.2, 2.3, 4.8, mat("#ffffff"));
      const umb = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 8), mat("#fb7185", { roughness: 0.4 }));
      umb.position.set(-6.2, 4.9, 4.8);
      poolGroup.add(umb);
      group.add(poolGroup);

      // Feast table piled with giant pizzas & birthday cake (right side!)
      const feast = new THREE.Group();
      feast.position.set(11.8, 0, -2.0);
      addBox(feast, 7.2, 0.32, 3.6, 0, 1.85, 0, mat("#fff7ed", { roughness: 0.5 }));
      addBox(feast, 7.4, 0.30, 3.8, 0, 1.65, 0, mat("#ec4899"), false);
      [[-3.0, -1.3], [3.0, -1.3], [-3.0, 1.3], [3.0, 1.3]].forEach(([lx, lz]) => {
        addBox(feast, 0.28, 1.65, 0.28, lx, 0.82, lz, mat("#ffffff"));
      });
      // Giant pepperoni pizzas
      [-2.0, -0.2].forEach((px) => {
        const piz = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 16), mat("#fbbf24", { roughness: 0.5 }));
        piz.position.set(px, 2.10, 0.2);
        feast.add(piz);
        [[-0.3, 0.2], [0.25, -0.3], [0.1, 0.35], [-0.25, -0.25]].forEach(([ox, oz]) => {
          const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 10), mat("#dc2626"));
          pep.position.set(px + ox, 2.12, 0.2 + oz);
          feast.add(pep);
        });
      });
      // Frosted multi-tier birthday cake!
      const cake1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.72, 16), mat("#f472b6"));
      cake1.position.set(2.0, 2.38, -0.1);
      const cake2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.58, 16), mat("#fef08a"));
      cake2.position.set(2.0, 3.0, -0.1);
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), mat("#38e8ff"));
      candle.position.set(2.0, 3.48, -0.1);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), new THREE.MeshBasicMaterial({ color: "#ffe01b" }));
      flame.position.set(2.0, 3.75, -0.1);
      feast.add(cake1, cake2, candle, flame);
      group.add(feast);

      // Candy-bright rounded pastel trees & flower beds
      const treeCols = ["#f472b6", "#c084fc", "#38bdf8", "#fbbf24", "#4ade80"];
      [[-20, -14], [-10, -16], [10, -16], [21, -13], [-21, 5], [20, 6], [-16, 14], [15, 13]].forEach(([tx, tz], i) => {
        const tg = new THREE.Group();
        tg.position.set(tx, 0, tz);
        addBox(tg, 0.95, 4.4, 0.95, 0, 2.2, 0, mat("#f8fafc", { roughness: 0.5 }));
        const top = new THREE.Mesh(new THREE.SphereGeometry(2.6 + (i % 2) * 0.4, 16, 14), mat(treeCols[i % treeCols.length], { roughness: 0.48 }));
        top.position.y = 5.4; top.castShadow = true;
        tg.add(top);
        group.add(tg);
      });

      // Floating glowing golden orbs (fairy lights) across the sky!
      const orbs = new THREE.Group();
      const orbMat = new THREE.MeshBasicMaterial({ color: "#fff3a6" });
      for (let i = 0; i < 20; i++) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32 + (i % 3) * 0.14, 10, 8), orbMat);
        orb.position.set(-22 + (i * 2.4) % 44, 6.2 + (i % 5) * 2.2, -16 + ((i * 7) % 28));
        orbs.add(orb);
      }
      group.add(orbs);
      animated.floatingOrbs = orbs;

      animated.clouds = makeClouds(26);
      group.add(animated.clouds);
    } else if (setName === "gaming_room") {
      // Cozy neon-lit gaming lounge inside the No Rules Mansion!
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(32, 26),
        mat("#2b2640", { map: T.checkerTileTexture("#322a4e", "#26203d", 10, 8), roughness: 0.42, metalness: 0.12 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      const wallM = mat("#241b45", { roughness: 0.78 });
      addBox(group, 32, 12.5, 0.7, 0, 6.25, -9.8, wallM);
      addBox(group, 0.7, 12.5, 26, -15.5, 6.25, 0, wallM);
      addBox(group, 0.7, 12.5, 26, 15.5, 6.25, 0, wallM);

      // Glowing LED neon trim strips
      const cyanNeon = new THREE.MeshBasicMaterial({ color: "#38e8ff" });
      const pinkNeon = new THREE.MeshBasicMaterial({ color: "#ff4da6" });
      const purpleNeon = new THREE.MeshBasicMaterial({ color: "#a855f7" });
      addBox(group, 31, 0.22, 0.22, 0, 10.6, -9.35, cyanNeon, false);
      addBox(group, 31, 0.22, 0.22, 0, 0.4, -9.35, pinkNeon, false);
      addBox(group, 0.22, 0.22, 24, -15.05, 10.6, 0, pinkNeon, false);
      addBox(group, 0.22, 0.22, 24, 15.05, 10.6, 0, purpleNeon, false);

      // Huge glowing flatscreen gaming TV on the back wall
      addBox(group, 11.4, 6.5, 0.42, 0, 5.6, -9.15, mat("#111318", { metalness: 0.5, roughness: 0.25 }));
      const tvScr = new THREE.Mesh(
        new THREE.PlaneGeometry(10.6, 5.9),
        new THREE.MeshBasicMaterial({ map: T.gameScreenTexture("obby") })
      );
      tvScr.position.set(0, 5.6, -8.92);
      group.add(tvScr);

      // "BLOXTWIST  •  NO RULES GAMING" sign above TV
      const neonSign = new THREE.Mesh(
        new THREE.PlaneGeometry(9.6, 1.8),
        new THREE.MeshBasicMaterial({ map: T.signTexture("NO RULES GAMING!", "#3b0764", "#38e8ff", "#ff4da6") })
      );
      neonSign.position.set(0, 9.8, -9.32);
      group.add(neonSign);

      // Retro glowing arcade cabinets flanking the TV
      [-9.8, 9.8].forEach((ax, i) => {
        const ag = new THREE.Group();
        ag.position.set(ax, 0, -7.2);
        ag.rotation.y = i === 0 ? 0.3 : -0.3;
        addBox(ag, 3.2, 7.2, 2.6, 0, 3.6, 0, mat(i === 0 ? "#7c3aed" : "#ec4899", { roughness: 0.35 }));
        const aScr = new THREE.Mesh(
          new THREE.PlaneGeometry(2.4, 1.6),
          new THREE.MeshBasicMaterial({ map: T.gameScreenTexture("arcade") })
        );
        aScr.position.set(0, 4.9, 1.32);
        ag.add(aScr);
        // Control deck + joystick
        addBox(ag, 3.0, 0.5, 1.2, 0, 3.2, 1.65, mat("#1e1b4b"));
        addBox(ag, 0.16, 0.48, 0.16, -0.65, 3.6, 1.8, mat("#ff3b3b"), false);
        addBox(ag, 0.16, 0.48, 0.16, 0.65, 3.6, 1.8, mat("#38e8ff"), false);
        group.add(ag);
      });

      // Cozy neon-accent sofa tucked neatly along right side wall (never blocking camera!)
      const sofa = new THREE.Group();
      sofa.position.set(11.2, 0, 1.0);
      sofa.rotation.y = -Math.PI / 2;
      addBox(sofa, 7.6, 1.4, 2.8, 0, 0.7, 0, mat("#4f46e5", { roughness: 0.85 }));
      addBox(sofa, 7.6, 2.2, 0.8, 0, 1.9, -1.1, mat("#4338ca", { roughness: 0.85 }));
      addBox(sofa, 0.9, 1.8, 2.8, -3.6, 1.2, 0, mat("#4338ca", { roughness: 0.85 }));
      addBox(sofa, 0.9, 1.8, 2.8, 3.6, 1.2, 0, mat("#4338ca", { roughness: 0.85 }));
      group.add(sofa);
      // Low glowing snack coffee table with pizza box & cups
      addBox(group, 5.2, 0.24, 2.2, 0, 1.15, -3.2, mat("#1e1b4b", { roughness: 0.3 }));
      addBox(group, 5.3, 0.10, 2.3, 0, 1.04, -3.2, cyanNeon, false);
      addBox(group, 1.7, 0.22, 1.7, -1.1, 1.38, -3.2, mat("#f97316"), false); // Pizza box!
      addBox(group, 0.38, 0.60, 0.38, 1.0, 1.56, -3.0, mat("#38e8ff"), false); // Soda cup
      addBox(group, 0.38, 0.60, 0.38, 1.6, 1.56, -3.4, mat("#ff4da6"), false); // Soda cup

      // Warm + neon room lights
      const ptL = new THREE.PointLight("#ff4da6", 26, 26, 1.5);
      ptL.position.set(-8, 7.5, -2.0);
      const ptR = new THREE.PointLight("#38e8ff", 26, 26, 1.5);
      ptR.position.set(8, 7.5, -2.0);
      const ptC = new THREE.PointLight("#ffffff", 18, 24, 1.5);
      ptC.position.set(0, 8.5, 4.0);
      group.add(ptL, ptR, ptC);
    } else if (setName === "storybook_village") {
      // @Kipstoriess atmospheric cobblestone village rising toward the iron gate!
      const cobbleFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 120),
        mat("#ffffff", { map: T.cobblestoneTexture(3, 18), roughness: 0.90 })
      );
      cobbleFloor.rotation.x = -Math.PI / 2;
      cobbleFloor.receiveShadow = true;
      group.add(cobbleFloor);

      // Surrounding misty dark-slate hillsides
      const sideGrass = mat("#2b3634", { roughness: 0.96 });
      const groundL = new THREE.Mesh(new THREE.PlaneGeometry(80, 140), sideGrass);
      groundL.rotation.x = -Math.PI / 2; groundL.position.set(-48, -0.04, 0);
      const groundR = groundL.clone(); groundR.position.x = 48;
      group.add(groundL, groundR);

      // Steep cobblestone stair/ramp leading up to the monster's iron gate!
      const hillGroup = new THREE.Group();
      hillGroup.position.set(0, 0, -22);
      for (let s = 0; s < 8; s++) {
        addBox(hillGroup, 10.6, 0.85, 2.2, 0, s * 0.72 + 0.3, -s * 1.9, mat("#ffffff", { map: T.cobblestoneTexture(3, 1), roughness: 0.9 }));
      }
      // Stone pillars & wrought-iron gate at top of hill
      const gateY = 6.2;
      const gateZ = -15.5;
      [-5.2, 5.2].forEach((px) => {
        addBox(hillGroup, 2.2, 8.6, 2.2, px, gateY + 2.8, gateZ, mat("#ffffff", { map: T.cobblestoneTexture(1, 3), roughness: 0.92 }));
        // Hanging warm amber gate lantern
        addBox(hillGroup, 0.95, 1.35, 0.95, px + (px < 0 ? 1.15 : -1.15), gateY + 4.4, gateZ + 1.0, mat("#ffe6a3", { emissive: "#ffae38", emissiveIntensity: 2.2 }), false);
        const gl = new THREE.PointLight("#ffba55", 16, 18, 1.5);
        gl.position.set(px + (px < 0 ? 1.2 : -1.2), gateY + 4.3, gateZ + 1.6);
        hillGroup.add(gl);
      });
      // Wrought-iron gate bars
      const ironMat = mat("#1d1e26", { metalness: 0.55, roughness: 0.45 });
      for (let gx = -3.6; gx <= 3.6; gx += 0.9) {
        addBox(hillGroup, 0.20, 7.6, 0.20, gx, gateY + 3.2, gateZ, ironMat);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 6), ironMat);
        spike.position.set(gx, gateY + 7.2, gateZ);
        hillGroup.add(spike);
      }
      addBox(hillGroup, 8.6, 0.35, 0.26, 0, gateY + 5.8, gateZ, ironMat);
      addBox(hillGroup, 8.6, 0.35, 0.26, 0, gateY + 2.4, gateZ, ironMat);
      // Giant spooky cauldron dome silhouette behind the gate
      const dome = new THREE.Mesh(new THREE.SphereGeometry(8.5, 22, 16), mat("#23212c", { roughness: 0.8 }));
      dome.scale.set(1.1, 0.72, 0.75);
      dome.position.set(0, gateY + 8.8, gateZ - 8.5);
      hillGroup.add(dome);
      group.add(hillGroup);

      // Half-timbered medieval storybook cottages lining both sides
      function makeCottage(x, z, rotY, plasterHex, roofHex, height) {
        const cg = new THREE.Group();
        cg.position.set(x, 0, z);
        cg.rotation.y = rotY;
        addBox(cg, 9.5, height, 8.2, 0, height / 2, 0, mat("#ffffff", { map: T.timberWallTexture(plasterHex, "#422a1b", 2, 2), roughness: 0.88 }));
        // Dark slate pitched shingle roof
        const rMat = mat("#ffffff", { map: T.shingleRoofTexture(roofHex, 4, 3), roughness: 0.86 });
        addBox(cg, 10.6, 1.1, 9.4, 0, height + 0.4, 0, rMat);
        addBox(cg, 8.8, 1.5, 7.6, 0, height + 1.6, 0, rMat);
        addBox(cg, 6.2, 1.6, 5.4, 0, height + 3.0, 0, rMat);
        // Glowing warm amber windows + wooden cross frames
        const winGlow = mat("#ffd580", { emissive: "#ff9e2c", emissiveIntensity: 1.55, roughness: 0.2 });
        [[-2.5, height * 0.62], [2.5, height * 0.62]].forEach(([wx, wy]) => {
          addBox(cg, 1.9, 2.2, 0.22, wx, wy, 4.18, mat("#382315"), false);
          addBox(cg, 1.52, 1.82, 0.26, wx, wy, 4.21, winGlow, false);
          addBox(cg, 0.14, 1.86, 0.29, wx, wy, 4.23, mat("#382315"), false);
          addBox(cg, 1.56, 0.14, 0.29, wx, wy, 4.23, mat("#382315"), false);
        });
        // Warm doorway + hanging street lantern
        addBox(cg, 2.2, 3.8, 0.28, 0, 1.9, 4.18, mat("#3c2416", { map: T.woodGrainTexture("#3c2416", 1, 2) }));
        addBox(cg, 0.65, 0.95, 0.65, -2.0, 4.2, 4.75, mat("#ffe29a", { emissive: "#ffa834", emissiveIntensity: 2.0 }), false);
        const lpt = new THREE.PointLight("#ffb347", 14, 16, 1.6);
        lpt.position.set(-2.0, 4.1, 5.4);
        cg.add(lpt);
        return cg;
      }
      const cottages = [
        [-13.5, 4, Math.PI / 2, "#e8d5b5", "#2d3552", 9.6],
        [13.5, 2, -Math.PI / 2, "#dcc3a1", "#3b2c47", 10.2],
        [-13.5, -10, Math.PI / 2, "#cfc3b4", "#273049", 10.8],
        [13.5, -12, -Math.PI / 2, "#e6cfa8", "#322b44", 9.4],
        [-13.5, 17, Math.PI / 2, "#dfd0b4", "#2b334f", 9.2],
        [13.5, 16, -Math.PI / 2, "#d8c4a6", "#372e48", 9.8],
      ];
      cottages.forEach((args) => group.add(makeCottage(...args)));

      // Overhead hanging laundry line across village street (high overhead, clear of tall characters!)
      const line = addBox(group, 22, 0.08, 0.08, 0, 12.2, -4.0, mat("#2e2420"), false);
      const clothCols = ["#e8e2d5", "#a3b8d9", "#d4a6a6", "#c7d4b5", "#f0e6cc"];
      clothCols.forEach((col, i) => {
        const cloth = addBox(group, 1.8, 2.0 - (i % 2) * 0.3, 0.08, -6.2 + i * 3.1, 11.1, -4.0, mat(col, { roughness: 0.92 }), false);
        cloth.rotation.z = (i % 2 === 0 ? 0.05 : -0.04);
      });

      // Twisted bare silhouette trees behind cottages
      const bareMat = mat("#231c24", { roughness: 0.95 });
      [[-20, -24], [20, -26], [-18, -32], [19, -31]].forEach(([tx, tz]) => {
        const tg = new THREE.Group();
        tg.position.set(tx, 0, tz);
        addBox(tg, 0.95, 16, 0.95, 0, 8, 0, bareMat);
        const b1 = addBox(tg, 0.35, 6.5, 0.35, -1.8, 12.2, 0, bareMat); b1.rotation.z = 0.65;
        const b2 = addBox(tg, 0.32, 6.0, 0.32, 1.6, 13.4, 0, bareMat); b2.rotation.z = -0.58;
        group.add(tg);
      });
    } else if (setName === "storybook_classroom") {
      // Cozy warm-amber oak-wood classroom (@Kipstoriess f_04.jpg!)
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(28, 24),
        mat("#ffffff", { map: T.woodGrainTexture("#8c582e", 6, 6), roughness: 0.72 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      const wallM = mat("#e8d49c", { roughness: 0.90 });
      const beamM = mat("#4d2e18", { map: T.woodGrainTexture("#4d2e18", 4, 1), roughness: 0.80 });
      addBox(group, 28, 12, 0.7, 0, 6, -9.5, wallM);
      addBox(group, 0.7, 12, 24, -13.5, 6, 0, wallM);
      addBox(group, 0.7, 12, 24, 13.5, 6, 0, wallM);
      addBox(group, 28, 1.4, 0.85, 0, 0.7, -9.05, beamM);
      addBox(group, 28, 0.7, 0.95, 0, 10.6, -9.0, beamM);

      // Bookshelf on left packed with colorful books
      const shelf = new THREE.Group();
      shelf.position.set(-9.4, 0, -7.8);
      addBox(shelf, 5.2, 8.6, 1.6, 0, 4.3, 0, beamM);
      const bkCols = ["#c94038", "#3a8c52", "#e8a838", "#2d6ea8", "#b35842", "#d9c24c"];
      for (let sy = 1.8; sy <= 6.8; sy += 1.65) {
        addBox(shelf, 4.8, 0.16, 1.4, 0, sy, 0.1, mat("#6b4226"), false);
        for (let bi = 0; bi < 7; bi++) {
          const bk = addBox(shelf, 0.52, 1.15 + (bi % 3) * 0.12, 0.85, -1.9 + bi * 0.62, sy + 0.65, 0.25, mat(bkCols[(bi + Math.round(sy)) % bkCols.length]), false);
          bk.rotation.z = bi === 6 ? -0.22 : 0;
        }
      }
      group.add(shelf);

      // Framed town-hill painting on back wall
      addBox(group, 8.2, 4.4, 0.24, 1.5, 6.9, -9.0, mat("#5e3a1f"), false);
      addBox(group, 7.4, 3.6, 0.28, 1.5, 6.9, -8.98, mat("#b5d6c9"), false);
      const hill = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 12), mat("#5d9e48"));
      hill.position.set(1.5, 6.2, -8.82);
      group.add(hill);
      addBox(group, 1.2, 0.8, 0.15, 1.5, 7.6, -8.78, mat("#383a42"), false);

      // Row of colorful hanging coats along back wall
      const coatCols = ["#c93b2b", "#d9b436", "#8c4a6b", "#c9462b", "#e0be3a", "#a3688a"];
      coatCols.forEach((col, i) => {
        const cx = -3.8 + i * 2.2;
        addBox(group, 1.35, 3.1, 0.42, cx, 2.8, -8.65, mat(col, { roughness: 0.88 }), false);
      });

      // Detailed oak student desks with parchment & inkwells
      function addWoodDesk(dx, dz) {
        const dg = new THREE.Group();
        dg.position.set(dx, 0, dz);
        addBox(dg, 3.6, 0.28, 2.2, 0, 2.15, 0, mat("#ffffff", { map: T.woodGrainTexture("#996234", 2, 1), roughness: 0.68 }));
        [[-1.55, -0.85], [1.55, -0.85], [-1.55, 0.85], [1.55, 0.85]].forEach(([lx, lz]) => {
          addBox(dg, 0.22, 2.15, 0.22, lx, 1.07, lz, beamM);
        });
        // Parchment paper + pencil + dark inkwell
        addBox(dg, 1.3, 0.05, 0.95, -0.35, 2.31, 0.05, mat("#f5efe2"), false);
        addBox(dg, 0.72, 0.06, 0.10, 0.78, 2.32, 0.25, mat("#e8b83a"), false);
        const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.34, 12), mat("#161b26", { roughness: 0.2 }));
        ink.position.set(1.12, 2.45, -0.22);
        dg.add(ink);
        group.add(dg);
      }
      [[-4.2, -1.5], [1.4, -1.5], [6.6, -1.5], [-1.4, 3.4]].forEach(([dx, dz]) => addWoodDesk(dx, dz));

      // Hanging glowing iron lanterns + cozy amber PointLights
      [[-5.5, 9.2, -2.5], [5.5, 9.2, -2.5]].forEach(([lx, ly, lz]) => {
        addBox(group, 0.12, 2.2, 0.12, lx, ly + 1.2, lz, mat("#241b16"), false);
        addBox(group, 1.15, 1.35, 1.15, lx, ly, lz, mat("#ffe6a3", { emissive: "#ffae38", emissiveIntensity: 2.0 }), false);
        const lp = new THREE.PointLight("#ffc773", 22, 22, 1.4);
        lp.position.set(lx, ly - 0.6, lz);
        group.add(lp);
      });
    } else if (setName === "storybook_kitchen") {
      // Cozy warm hearth kitchen & pie feast room (@Kipstoriess f_19.jpg / f_21.jpg!)
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 26),
        mat("#ffffff", { map: T.woodGrainTexture("#7d4f2a", 6, 6), roughness: 0.74 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      const brickW = mat("#ffffff", { map: T.brickTexture("#b85d3b", "#6e4e3a", 6, 3), roughness: 0.88 });
      const plasterW = mat("#edd07c", { roughness: 0.90 });
      const oakM = mat("#54331b", { map: T.woodGrainTexture("#54331b", 4, 1), roughness: 0.78 });
      addBox(group, 30, 13, 0.8, 0, 6.5, -9.8, brickW);
      addBox(group, 0.8, 13, 26, -14.5, 6.5, 0, plasterW);
      addBox(group, 0.8, 13, 26, 14.5, 6.5, 0, oakM);

      // Arched stone hearth fireplace on back wall + flickering flames!
      addBox(group, 9.2, 6.4, 1.4, 0, 3.2, -9.0, mat("#a87b52", { roughness: 0.85 }));
      addBox(group, 6.8, 4.6, 1.6, 0, 2.5, -8.85, mat("#1e1210"), false);
      const fireGroup = new THREE.Group();
      fireGroup.position.set(0, 1.1, -8.6);
      const fMat = new THREE.MeshBasicMaterial({ color: "#ff9922" });
      const fCore = new THREE.MeshBasicMaterial({ color: "#ffe866" });
      [-1.8, 0.0, 1.8].forEach((fx) => {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.1, 8), fMat);
        fl.position.set(fx, 1.0, 0);
        const fc = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.3, 8), fCore);
        fc.position.set(fx, 0.7, 0.12);
        fireGroup.add(fl, fc);
      });
      group.add(fireGroup);
      animated.hearthFire = fireGroup;
      const hearthLight = new THREE.PointLight("#ff9e40", 32, 26, 1.3);
      hearthLight.position.set(0, 3.2, -6.4);
      group.add(hearthLight);

      // Pottery jars on wooden shelves on left wall
      [4.4, 6.6].forEach((sy) => {
        addBox(group, 8.6, 0.25, 1.4, -9.4, sy, -8.6, oakM, false);
        const jarCols = ["#6b9c6e", "#f5efe2", "#d97834", "#c94238", "#e8c448"];
        jarCols.forEach((jc, ji) => {
          const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 1.25, 12), mat(jc, { roughness: 0.42 }));
          jar.position.set(-12.2 + ji * 1.4, sy + 0.72, -8.6);
          group.add(jar);
        });
      });

      // Long oak banquet table laden with lattice-crust pies & warm bread loaves!
      addBox(group, 14.5, 0.42, 4.6, 0, 2.15, -0.5, mat("#ffffff", { map: T.woodGrainTexture("#9e6734", 4, 2), roughness: 0.65 }));
      [[-6.4, -2.1], [6.4, -2.1], [-6.4, 1.1], [6.4, 1.1]].forEach(([lx, lz]) => {
        addBox(group, 0.42, 2.15, 0.42, lx, 1.07, lz, oakM);
      });
      // Two detailed lattice-crust cherry/apple pies!
      const pieTopMat = new THREE.MeshStandardMaterial({ map: T.pieTexture(), roughness: 0.55 });
      [-3.4, 2.8].forEach((px) => {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.18, 0.48, 22), mat("#e6edf2", { roughness: 0.35 }));
        pan.position.set(px, 2.58, -0.2);
        const top = new THREE.Mesh(new THREE.CircleGeometry(1.36, 22), pieTopMat);
        top.rotation.x = -Math.PI / 2;
        top.position.set(px, 2.84, -0.2);
        group.add(pan, top);
      });
      // Warm bread loaves on ceramic plates
      [-0.2, 5.2].forEach((bx) => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.12, 18), mat("#f5f0e6", { roughness: 0.32 }));
        plate.position.set(bx, 2.42, 0.55);
        const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), mat("#cf8c3c", { roughness: 0.72 }));
        loaf.scale.set(1.25, 0.58, 0.82);
        loaf.position.set(bx, 2.68, 0.55);
        group.add(plate, loaf);
      });

      const warmTop = new THREE.PointLight("#ffd699", 24, 26, 1.4);
      warmTop.position.set(0, 8.8, 3.5);
      group.add(warmTop);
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
    if (type === "juice_spill") {
      const g = new THREE.Group();
      const puddle = new THREE.Mesh(
        new THREE.CylinderGeometry(1.65, 1.72, 0.06, 22),
        mat("#ff9914", { emissive: "#ff8800", emissiveIntensity: 0.28, roughness: 0.12, transparent: true, opacity: 0.92 })
      );
      puddle.position.set(0, 0.05, 0);
      g.add(puddle);
      // Dropped tipped glass
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.20, 0.68, 14),
        mat("#e8f6ff", { transparent: true, opacity: 0.58, roughness: 0.1 })
      );
      glass.rotation.z = Math.PI * 0.48;
      glass.position.set(0.95, 0.24, 0.42);
      g.add(glass);
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), mat("#ff3b3b"));
      straw.rotation.z = Math.PI * 0.42;
      straw.position.set(1.28, 0.24, 0.42);
      g.add(straw);
      return g;
    }
    if (type === "books_scatter") {
      const g = new THREE.Group();
      const cols = ["#d94848", "#2e86de", "#28a745", "#f5b700", "#9b59b6"];
      cols.forEach((col, i) => {
        const bk = addBox(g, 1.15, 0.24, 0.85, (i - 2) * 0.72, 0.14, Math.sin(i * 1.9) * 0.85, mat(col, { roughness: 0.55 }));
        bk.rotation.y = i * 0.85;
      });
      return g;
    }
    if (type === "flower_pot_break") {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.30, 0.65, 14), mat("#c45536", { roughness: 0.75 }));
      pot.rotation.z = Math.PI * 0.46;
      pot.position.set(0.2, 0.30, 0);
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.08, 14), mat("#4a3321", { roughness: 0.95 }));
      soil.position.set(-0.4, 0.06, 0.1);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 8), mat("#3aa347"));
      stem.rotation.z = -1.2; stem.position.set(-0.7, 0.22, 0.15);
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mat("#ff3b5c"));
      petal.position.set(-1.05, 0.32, 0.15);
      g.add(pot, soil, stem, petal);
      return g;
    }
    if (type === "portal_swirl") {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(2.6, 32),
        new THREE.MeshBasicMaterial({ map: T.portalSwirlTexture(), transparent: true, side: THREE.DoubleSide })
      );
      g.add(disc);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.18, 12, 32),
        new THREE.MeshBasicMaterial({ color: "#ffe01b" })
      );
      g.add(ring);
      return g;
    }
    if (type === "monster_shadow") {
      const g = new THREE.Group();
      const sh = new THREE.Mesh(
        new THREE.CircleGeometry(3.2, 28),
        new THREE.MeshBasicMaterial({ color: "#120624", transparent: true, opacity: 0.62 })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.06;
      g.add(sh);
      return g;
    }
    if (type === "pebble") {
      const g = new THREE.Group();
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mat("#6c757d", { roughness: 0.85 }));
      stone.scale.set(1.25, 0.62, 1.0);
      stone.position.y = 0.16;
      stone.castShadow = true;
      g.add(stone);
      return g;
    }
    if (type === "package_drop") {
      const g = new THREE.Group();
      const bx = addBox(g, 1.4, 1.1, 1.2, 0, 0.55, 0, mat("#c48f5a", { roughness: 0.78 }));
      bx.rotation.y = 0.35;
      addBox(g, 1.44, 0.14, 1.24, 0, 0.98, 0, mat("#e8d5a8"), false).rotation.y = 0.35;
      const tag = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 0.5),
        new THREE.MeshBasicMaterial({ map: T.signTexture("WRONG #99!", "#dc2626", "#ffffff", "#ffe01b") })
      );
      tag.position.set(0, 1.48, 0);
      g.add(tag);
      return g;
    }
    if (type === "balloon_cluster") {
      const g = new THREE.Group();
      [["#ff4da6", -0.8, 0.3], ["#38e8ff", 0.0, 0.8], ["#ffe01b", 0.85, 0.4], ["#a855f7", -0.25, 1.25]].forEach(([col, bx, by]) => {
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.68, 16, 14),
          mat(col, { emissive: col, emissiveIntensity: 0.15, roughness: 0.18 })
        );
        sp.scale.set(1.0, 1.16, 1.0);
        sp.position.set(bx, by + 3.2, 0);
        g.add(sp);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.0 + by, 6), mat("#f8fafc"));
        st.position.set(bx * 0.6, (3.0 + by) * 0.5, 0);
        g.add(st);
      });
      return g;
    }
    return new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), mat(spec.color || "#ffd447"));
  }

  return { buildSet, makeStoryProp };
})();
