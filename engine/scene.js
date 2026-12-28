/* Deterministic Three.js scene controller for headless rendering & live interactive preview */
(function () {
  const LIGHT_CONFIGS = {
    town_day: {
      sky: ["#2c8df2", "#75baff", "#d9efff"],
      sunColor: "#fff4d9", sunInt: 2.35, sunPos: [22, 34, 20],
      hemiSky: "#b8dcff", hemiGround: "#5a7a48", hemiInt: 1.05,
      fogColor: "#b8dcff", fogNear: 48, fogFar: 130,
      hasStars: false, hasMoon: false, exposure: 1.08,
    },
    golden_hour: {
      sky: ["#3c5a99", "#e5896e", "#ffd591"],
      sunColor: "#ffb870", sunInt: 2.5, sunPos: [-28, 16, 18],
      hemiSky: "#ffd1a3", hemiGround: "#614232", hemiInt: 0.95,
      fogColor: "#f0b88f", fogNear: 42, fogFar: 120,
      hasStars: false, hasMoon: false, exposure: 1.06,
    },
    eerie_night: {
      sky: ["#0b132b", "#18284f", "#2c4270"],
      sunColor: "#b8d0ff", sunInt: 1.85, sunPos: [-12, 24, 18],
      hemiSky: "#5d82bd", hemiGround: "#252b3d", hemiInt: 1.05,
      fogColor: "#1a2847", fogNear: 20, fogFar: 74,
      hasStars: true, hasMoon: true, exposure: 1.15,
    },
    warm_interior: {
      sky: ["#232838", "#343b52", "#4e566e"],
      sunColor: "#ffe0ad", sunInt: 1.6, sunPos: [6, 14, 14],
      hemiSky: "#ffdcb0", hemiGround: "#544032", hemiInt: 0.98,
      fogColor: "#2e2824", fogNear: 28, fogFar: 80,
      hasStars: false, hasMoon: false, exposure: 1.10,
    },
    danger_red: {
      sky: ["#21060b", "#5c1118", "#9e2323"],
      sunColor: "#ff8080", sunInt: 2.1, sunPos: [10, 20, 16],
      hemiSky: "#c44545", hemiGround: "#2d1417", hemiInt: 1.02,
      fogColor: "#421117", fogNear: 18, fogFar: 60,
      hasStars: false, hasMoon: true, exposure: 1.12,
    },
  };

  let renderer, scene, camera, hemiLight, sunLight, moonMesh;
  let episode = null;
  let timeline = null;
  let activeSceneIdx = -1;
  let activeSetObj = null;
  let actorRigs = {};
  let propObjs = [];
  let extraRigs = [];

  const fxCanvas = document.getElementById("fx-overlay");
  const fxCtx = fxCanvas.getContext("2d");

  function initThree() {
    const canvas = document.getElementById("gl-canvas");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.2, 220);

    hemiLight = new THREE.HemisphereLight("#b8dcff", "#5a7a48", 1.05);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight("#fff4d9", 2.3);
    sunLight.position.set(22, 34, 20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 110;
    const d = 28;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Moon disk visible on eerie_night / danger_red
    moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 20, 16),
      new THREE.MeshBasicMaterial({ color: "#eef4ff" })
    );
    moonMesh.position.set(-18, 30, -76);
    moonMesh.visible = false;
    scene.add(moonMesh);

    window.addEventListener("resize", () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      fxCanvas.width = window.innerWidth;
      fxCanvas.height = window.innerHeight;
    });
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
    window.__ROBLOXMAN_READY = true;
  }

  function applyLighting(name) {
    const cfg = LIGHT_CONFIGS[name] || LIGHT_CONFIGS.town_day;
    scene.background = window.RBXTextures.skyGradientTexture(cfg.sky[0], cfg.sky[1], cfg.sky[2], cfg.hasMoon, cfg.hasStars);
    scene.fog = new THREE.Fog(cfg.fogColor, cfg.fogNear, cfg.fogFar);
    hemiLight.color.set(cfg.hemiSky);
    hemiLight.groundColor.set(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiInt;
    sunLight.color.set(cfg.sunColor);
    sunLight.intensity = cfg.sunInt;
    sunLight.position.set(...cfg.sunPos);
    renderer.toneMappingExposure = cfg.exposure;
    moonMesh.visible = cfg.hasMoon;
    if (name === "danger_red") {
      moonMesh.material.color.set("#ff5e5e");
    } else {
      moonMesh.material.color.set("#eef4ff");
    }
  }

  function clearSceneObjects() {
    if (activeSetObj) { scene.remove(activeSetObj.group); activeSetObj = null; }
    Object.values(actorRigs).forEach((entry) => {
      if (entry && entry.rig && entry.rig.root) scene.remove(entry.rig.root);
    });
    actorRigs = {};
    propObjs.forEach((p) => scene.remove(p.mesh));
    propObjs = [];
    extraRigs.forEach((e) => {
      if (e && e.rig && e.rig.root) scene.remove(e.rig.root);
    });
    extraRigs = [];
  }

  function mountScene(scIdx) {
    clearSceneObjects();
    activeSceneIdx = scIdx;
    const sc = episode.scenes[scIdx];
    applyLighting(sc.lighting || episode.lighting || "town_day");

    activeSetObj = window.RBXSets.buildSet(sc.set, sc.lighting || "town_day");
    scene.add(activeSetObj.group);

    // Mount cast actors in this scene
    (sc.actors || []).forEach((a) => {
      const castSpec = episode.cast[a.id];
      const rig = window.RBXCharacters.buildR6(castSpec);
      rig.root.position.set(a.pos[0], a.pos[1], a.pos[2]);
      rig.root.rotation.y = a.rot_y || 0;
      scene.add(rig.root);
      actorRigs[a.id] = { rig, spec: a };
    });

    // Mount town background extras for lively Roblox world
    const extraCount = sc.extras_count || 0;
    const extraColors = ["#e08e45", "#5c9ead", "#8d6cab", "#d16666", "#58a55c", "#d6a43e"];
    for (let i = 0; i < extraCount; i++) {
      const rig = window.RBXCharacters.buildR6({
        skin: "#ebc09b",
        shirt: extraColors[i % extraColors.length],
        shirt_accent: "#2d323d",
        pants: "#2d3a4b",
        shoes: "#f2f2f2",
        hair: "#3c281c",
        hair_style: i % 2 === 0 ? "neat" : "fluffy",
        default_face: "neutral",
      });
      const side = i % 2 === 0 ? -1 : 1;
      const baseX = sc.set === "basketball_court"
        ? side * (11.5 + (i % 2) * 1.4)
        : (sc.set === "school_hallway" ? side * (3.6 + (i % 2) * 0.7) : side * (6.2 + (i % 2) * 1.3));
      const baseZ = sc.set === "school_hallway" ? (-1.0 + i * 5.0) : (-10 + i * 5.2);
      rig.root.position.set(baseX, 0, baseZ);
      rig.root.rotation.y = side === -1 ? Math.PI * 0.45 : -Math.PI * 0.45;
      scene.add(rig.root);
      extraRigs.push({ rig, baseX, baseZ, side, phase: i * 1.7 });
    }

    // Mount story props (basketball, growing balloon, cash stack, stopwatch, etc.)
    (sc.props || []).forEach((p) => {
      const mesh = window.RBXSets.makeStoryProp(p);
      const pos = p.pos || [0, 1.5, 0];
      mesh.position.set(pos[0], pos[1], pos[2]);
      const scale = p.scale || 1.0;
      mesh.scale.setScalar(scale);
      scene.add(mesh);
      propObjs.push({ mesh, spec: p });
    });
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function computeCameraPose(style, sc, prog, tLocal, focusPos) {
    const baseFov = sc.camera_fov || (style === "closeup_face" ? 40 : (style === "player_wide" || style === "high_drone" ? 56 : 48));
    let fov = baseFov;

    const tx = focusPos.x, ty = focusPos.y + 3.0, tz = focusPos.z;
    let cx = tx, cy = ty + 2.0, cz = tz + 12.2;
    let lookX = tx, lookY = ty + 0.1, lookZ = tz;
    let roll = 0;

    if (style === "player_medium") {
      // Classic Roblox player-camera slightly above head height showing character + town world
      cx = tx + lerp(-2.2, 2.2, prog);
      cy = ty + 2.4 + Math.sin(prog * Math.PI) * 0.4;
      cz = tz + lerp(12.2, 10.4, prog);
    } else if (style === "player_wide") {
      if (sc.set === "basketball_court") {
        // Angle slightly from sideline so the far hoop pole never crosses the lens
        cx = tx + lerp(-6.2, -3.2, prog);
        cy = ty + 4.4;
        cz = tz + lerp(11.8, 10.2, prog);
      } else {
        cx = tx + lerp(-4.8, 4.4, prog);
        cy = ty + 4.8;
        cz = tz + lerp(20.5, 17.0, prog);
      }
      lookY = ty + 0.6;
    } else if (style === "closeup_face") {
      // Clean head-and-shoulders close-up tuned for 9:16 vertical aspect
      const fScale = (sc.focus_character && episode.cast[sc.focus_character] && episode.cast[sc.focus_character].scale) || 1.0;
      cx = tx + lerp(-0.6, 0.6, prog);
      cy = ty + (fScale > 1.25 ? 3.5 : 1.55);
      cz = tz + lerp(fScale > 1.25 ? 9.4 : 6.6, fScale > 1.25 ? 7.6 : 5.2, easeOutCubic(prog));
      lookY = ty + (fScale > 1.25 ? 3.1 : 1.25);
    } else if (style === "dramatic_low") {
      const fScale = (sc.focus_character && episode.cast[sc.focus_character] && episode.cast[sc.focus_character].scale) || 1.0;
      cx = tx + lerp(2.8, 1.1, prog);
      cy = fScale > 1.25 ? 2.0 : 1.9;
      cz = tz + (fScale > 1.25 ? lerp(15.6, 13.0, prog) : lerp(12.2, 9.8, prog));
      lookY = fScale > 1.25 ? ty + 2.35 : ty + 1.1;
    } else if (style === "high_drone") {
      cx = tx + lerp(-6.5, 6.5, prog);
      cy = lerp(13.5, 10.2, prog);
      cz = tz + lerp(22.0, 16.0, prog);
      lookY = ty - 0.3;
    } else if (style === "over_shoulder") {
      cx = tx - 3.6;
      cy = ty + 2.2;
      cz = tz + lerp(9.8, 8.2, prog);
      lookX = tx + 0.8;
      lookY = ty + 0.6;
    } else if (style === "whip_push") {
      const e = easeOutCubic(Math.min(prog * 1.4, 1));
      cx = tx + lerp(5.2, 0.4, e);
      cy = ty + lerp(3.2, 1.6, e);
      cz = tz + lerp(14.0, 7.2, e);
      lookY = ty + 0.85;
    } else if (style === "slow_push_in") {
      const fScale = (sc.focus_character && episode.cast[sc.focus_character] && episode.cast[sc.focus_character].scale) || 1.0;
      cx = tx + 0.5;
      cy = ty + (fScale > 1.25 ? 3.2 : 1.8);
      cz = tz + lerp(fScale > 1.25 ? 14.4 : 13.2, fScale > 1.25 ? 8.8 : 7.6, prog);
      lookY = ty + (fScale > 1.25 ? 2.6 : 0.9);
    } else if (style === "pull_back_reveal") {
      const e = easeOutCubic(prog);
      cx = tx + lerp(0.0, 2.8, e);
      cy = ty + lerp(2.0, 5.4, e);
      cz = tz + lerp(8.5, 19.5, e);
      lookY = ty + lerp(1.0, 2.4, e);
    } else if (style === "orbit_hero") {
      const fScale = (sc.focus_character && episode.cast[sc.focus_character] && episode.cast[sc.focus_character].scale) || 1.0;
      const ang = lerp(-0.48, 0.48, prog);
      const rad = sc.set === "school_hallway" ? (fScale > 1.25 ? 13.2 : 10.8) : 12.2;
      cx = tx + Math.sin(ang) * rad;
      cz = tz + Math.cos(ang) * rad;
      cy = ty + (fScale > 1.25 ? 3.2 : 2.5);
      lookY = ty + (fScale > 1.25 ? 2.2 : 0.1);
    } else if (style === "dutch_horror") {
      cx = tx + lerp(-1.8, 1.4, prog);
      cy = ty + 1.65;
      cz = tz + lerp(11.8, 8.8, prog);
      lookY = ty + 1.4;
      roll = 0.13 * Math.sin(prog * Math.PI * 0.8 + 0.4);
    } else if (style === "pov_walk") {
      cx = tx;
      cy = 4.6 + Math.abs(Math.sin(tLocal * 7.5)) * 0.18;
      cz = tz + lerp(12.5, 5.8, prog);
    }

    return { cx, cy, cz, lookX, lookY, lookZ, roll, fov, baseFov };
  }

  function updateCamera(sc, prog, tLocal, focusPos) {
    const style = sc.camera || "player_medium";
    const fx = sc.fx || [];
    let pose = computeCameraPose(style, sc, prog, tLocal, focusPos);

    if (sc.camera_end && sc.camera_end !== style) {
      const endPose = computeCameraPose(sc.camera_end, sc, prog, tLocal, focusPos);
      const blend = easeOutCubic(Math.min(Math.max((prog - 0.15) / 0.8, 0), 1));
      pose = {
        cx: lerp(pose.cx, endPose.cx, blend),
        cy: lerp(pose.cy, endPose.cy, blend),
        cz: lerp(pose.cz, endPose.cz, blend),
        lookX: lerp(pose.lookX, endPose.lookX, blend),
        lookY: lerp(pose.lookY, endPose.lookY, blend),
        lookZ: lerp(pose.lookZ, endPose.lookZ, blend),
        roll: lerp(pose.roll, endPose.roll, blend),
        fov: lerp(pose.fov, endPose.fov, blend),
        baseFov: lerp(pose.baseFov, endPose.baseFov, blend),
      };
    }

    let { cx, cy, cz, lookX, lookY, lookZ, roll, fov, baseFov } = pose;

    // Clamp interior camera so it never clips behind walls or ceiling
    if (sc.set === "bedroom_night" || sc.set === "living_room") {
      cz = Math.min(cz, 9.2);
      cx = Math.max(Math.min(cx, 7.5), -7.5);
    } else if (sc.set === "school_hallway") {
      cx = Math.max(Math.min(cx, 5.2), -5.2);
      cy = Math.max(Math.min(cy, 8.7), 1.3);
      cz = Math.max(Math.min(cz, 22.0), -3.8);
    }

    if (fx.includes("zoom_punch")) {
      fov = baseFov - 6.0 * easeOutCubic(Math.min(prog * 2.5, 1));
    }
    if (fx.includes("shake")) {
      const amp = 0.24 * Math.exp(-tLocal * 1.4) + 0.05;
      cx += Math.sin(tLocal * 58) * amp;
      cy += Math.cos(tLocal * 47) * amp;
    }

    camera.fov = fov;
    camera.position.set(cx, cy, cz);
    camera.lookAt(lookX, lookY, lookZ);
    camera.rotation.z += roll;
    camera.updateProjectionMatrix();
  }

  function drawPostFX(sc, tGlobal, tLocal, prog) {
    const w = fxCanvas.width, h = fxCanvas.height;
    fxCtx.clearRect(0, 0, w, h);
    const fx = sc.fx || [];

    // Subtle cinematic vignette (stronger at night/horror!)
    const vigAlpha = (sc.lighting === "eerie_night" || fx.includes("vignette_heavy")) ? 0.56 : 0.24;
    const vg = fxCtx.createRadialGradient(w / 2, h / 2, w * 0.26, w / 2, h / 2, h * 0.62);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, `rgba(0,0,0,${vigAlpha})`);
    fxCtx.fillStyle = vg;
    fxCtx.fillRect(0, 0, w, h);

    if (fx.includes("rain")) {
      fxCtx.strokeStyle = "rgba(195,225,255,0.45)";
      fxCtx.lineWidth = 2.2;
      for (let i = 0; i < 65; i++) {
        const rx = ((i * 73 + tGlobal * 240) % (w + 120)) - 60;
        const ry = ((i * 197 + tGlobal * 1850) % (h + 200)) - 100;
        fxCtx.beginPath(); fxCtx.moveTo(rx, ry); fxCtx.lineTo(rx - 14, ry + 54); fxCtx.stroke();
      }
    }

    if (fx.includes("speed_lines")) {
      fxCtx.strokeStyle = sc.lighting === "danger_red" ? "rgba(255,80,50,0.48)" : "rgba(255,255,255,0.42)";
      fxCtx.lineWidth = 4;
      const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + Math.floor(tGlobal * 12) * 0.1;
        const r1 = w * 0.42 + (i % 3) * 35;
        const r2 = h * 0.66;
        fxCtx.beginPath();
        fxCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        fxCtx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        fxCtx.stroke();
      }
    }

    if (fx.includes("flash_white") && tLocal < 0.25) {
      fxCtx.fillStyle = `rgba(255,255,255,${(1 - tLocal / 0.25) * 0.72})`;
      fxCtx.fillRect(0, 0, w, h);
    }
    if (fx.includes("flash_red") && tLocal < 0.35) {
      fxCtx.fillStyle = `rgba(255,30,30,${(1 - tLocal / 0.35) * 0.48})`;
      fxCtx.fillRect(0, 0, w, h);
    }
    if (fx.includes("flicker")) {
      const f = Math.sin(tGlobal * 42) * Math.sin(tGlobal * 17);
      if (f > 0.68) {
        fxCtx.fillStyle = "rgba(0,0,0,0.42)";
        fxCtx.fillRect(0, 0, w, h);
      }
    }
    if (fx.includes("blackout_end") && prog > 0.72) {
      const a = Math.min((prog - 0.72) / 0.22, 1.0);
      fxCtx.fillStyle = `rgba(0,0,0,${a})`;
      fxCtx.fillRect(0, 0, w, h);
    }
  }

  window.__loadEpisode = function (payload) {
    episode = payload.episode;
    timeline = payload.timeline;
    activeSceneIdx = -1;
    window.__renderAt(0);
  };

  window.__renderAt = function (tGlobal) {
    if (!episode || !timeline) return;
    const timings = timeline.scene_timings || [];
    let scIdx = timings.length - 1;
    for (let i = 0; i < timings.length; i++) {
      if (tGlobal >= timings[i].start && tGlobal < timings[i].end) {
        scIdx = i;
        break;
      }
    }
    if (scIdx < 0) scIdx = 0;
    const st = timings[scIdx];
    const sc = episode.scenes[scIdx];
    if (scIdx !== activeSceneIdx) mountScene(scIdx);

    const tLocal = Math.max(tGlobal - st.start, 0);
    const prog = Math.min(tLocal / Math.max(st.duration, 0.1), 1.0);

    // Animate actors
    let focusPos = new THREE.Vector3(0, 0, 0);
    let foundFocus = false;
    (sc.actors || []).forEach((a, idx) => {
      const entry = actorRigs[a.id];
      if (!entry) return;
      const rig = entry.rig;
      if (a.move_to) {
        rig.root.position.set(
          lerp(a.pos[0], a.move_to[0], prog),
          lerp(a.pos[1], a.move_to[1], prog),
          lerp(a.pos[2], a.move_to[2], prog)
        );
      }
      const isTalking = !!a.talking && tGlobal <= st.speech_end;
      const talkOpen = isTalking && (Math.sin(tGlobal * 22.0 + idx) > 0.05);
      const blink = ((tGlobal + idx * 1.13) % 3.6) > 3.46;
      const faceExpr = (a.face_end && prog > 0.55) ? a.face_end : (a.face || episode.cast[a.id].default_face || "neutral");
      rig.setFace(faceExpr, talkOpen, blink);
      rig.applyPose(a.pose || "idle", tGlobal, tLocal, { prop: a.prop });
      if (rig.updateAura) rig.updateAura(tGlobal);

      // Terrified tremble jitter when panicked
      if (faceExpr === "panic" && (a.pose === "panic_hands" || a.pose === "hands_on_head")) {
        rig.bodyPivot.position.x += Math.sin(tGlobal * 54 + idx * 1.9) * 0.06;
        rig.bodyPivot.position.z += Math.cos(tGlobal * 48 + idx * 2.3) * 0.05;
      }

      if (a.id === sc.focus_character || (!foundFocus && idx === 0)) {
        focusPos.copy(rig.root.position);
        foundFocus = true;
      }
    });

    // Animate lively extras (stationary if extras_pose overrides walking, e.g. kneel / panic_hands)
    const extrasPose = sc.extras_pose || "walk";
    const extrasFace = sc.extras_face || "neutral";
    extraRigs.forEach((e, idx) => {
      if (extrasPose === "walk") {
        if (sc.set === "school_hallway") {
          e.rig.root.position.z = ((e.baseZ + tGlobal * 2.0 + 4) % 24) - 4;
        } else {
          e.rig.root.position.z = ((e.baseZ + tGlobal * 2.2 + 20) % 40) - 20;
        }
      } else {
        e.rig.root.position.z = sc.set === "school_hallway" ? (-3.2 + Math.floor(idx / 2) * 2.6) : e.baseZ;
        e.rig.root.rotation.y = e.side === -1 ? Math.PI * 0.22 : -Math.PI * 0.22;
      }
      e.rig.applyPose(extrasPose, tGlobal + e.phase, tLocal);
      e.rig.setFace(extrasFace, false, false);
    });

    // Animate passing car & drifting clouds
    if (activeSetObj && activeSetObj.animated.car) {
      activeSetObj.animated.car.position.z = ((tGlobal * 14 - 30) % 90) - 45;
    }
    if (activeSetObj && activeSetObj.animated.clouds) {
      activeSetObj.animated.clouds.position.x = Math.sin(tGlobal * 0.06) * 8;
    }

    // Animate Locker #0 default state + clock/bell inside school_hallway
    let lockerControlled = false;
    const isFrozenScene = (sc.props || []).some((pr) => pr.type === "school_bell") || sc.lighting === "danger_red";
    if (activeSetObj && activeSetObj.animated.clockMinHand) {
      if (!isFrozenScene) {
        activeSetObj.animated.clockMinHand.rotation.z = -tGlobal * 0.65;
        activeSetObj.animated.clockHourHand.rotation.z = -tGlobal * 0.10;
      } else {
        // Freeze clock hands mid-beat!
        activeSetObj.animated.clockMinHand.rotation.z = -0.78;
        activeSetObj.animated.clockHourHand.rotation.z = 0.42;
      }
    }
    if (activeSetObj && activeSetObj.animated.wallBell) {
      if (isFrozenScene && prog < 0.25) {
        activeSetObj.animated.wallBell.rotation.z = Math.sin(tGlobal * 62) * 0.14;
      } else {
        activeSetObj.animated.wallBell.rotation.z = isFrozenScene ? 0.11 : 0;
      }
    }

    // Animate story props (basketball arc, growing red balloon, spinning stopwatch, Locker #0, lunch_tray, chains, sandwich!)
    propObjs.forEach((p) => {
      const sp = p.spec;
      if (sp.type === "locker_open" && activeSetObj && activeSetObj.animated.setLockerState) {
        const openStart = sp.scale !== undefined ? sp.scale : 0.0;
        const openEnd = sp.grow_to !== undefined ? sp.grow_to : openStart;
        const openAmt = lerp(openStart, openEnd, easeOutCubic(prog));
        const glowAmt = Math.min(1.0, 0.55 + openAmt * 0.8 + (sc.lighting === "danger_red" ? 0.4 : 0.0));
        activeSetObj.animated.setLockerState(openAmt, glowAmt, tGlobal);
        lockerControlled = true;
      } else if (sp.type === "balloon" && sp.attach_to && actorRigs[sp.attach_to]) {
        const host = actorRigs[sp.attach_to].rig.root.position;
        const grow = sp.grow_to ? lerp(sp.scale || 1.0, sp.grow_to, easeOutCubic(prog)) : (sp.scale || 1.0);
        p.mesh.scale.setScalar(grow);
        p.mesh.position.set(
          host.x + 1.25 + Math.sin(tGlobal * 2.0) * 0.16,
          host.y + 4.35 + grow * 1.18 + Math.cos(tGlobal * 2.6) * 0.12,
          host.z + 0.4
        );
      } else if (sp.type === "basketball" && sp.label === "frozen") {
        // Suspended dead in mid-air with subtle vibrating terror tremor
        const bp = sp.pos || [0, 3.6, 0.8];
        p.mesh.position.set(
          bp[0] + Math.sin(tGlobal * 48) * 0.03,
          bp[1] + Math.cos(tGlobal * 32) * 0.04,
          bp[2]
        );
        p.mesh.rotation.x = 0.6;
      } else if (sp.type === "basketball" && sp.pos && sp.target) {
        const arc = Math.sin(prog * Math.PI) * (sp.scale && sp.scale > 1.0 ? 5.2 : 7.8);
        p.mesh.position.set(
          lerp(sp.pos[0], sp.target[0], prog),
          lerp(sp.pos[1], sp.target[1], prog) + arc,
          lerp(sp.pos[2], sp.target[2], prog)
        );
        p.mesh.rotation.x = tGlobal * 9.0;
      } else if (sp.type === "basketball") {
        // Dribble bounce
        p.mesh.position.y = 0.56 + Math.abs(Math.sin(tGlobal * 6.0)) * 2.4;
      } else if (sp.type === "lunch_tray" && sp.pos && sp.target) {
        // Shoved tray arcs out, hits the tiles with a bounce, and skids to rest
        const fallT = Math.min(prog * 1.55, 1.0);
        const dropEase = fallT < 0.65 ? Math.pow(fallT / 0.65, 1.8) : 1.0;
        const bounce = fallT >= 0.65 ? Math.abs(Math.sin(((fallT - 0.65) / 0.35) * Math.PI * 1.5)) * 0.42 * (1.0 - (fallT - 0.65) / 0.35) : 0;
        p.mesh.position.set(
          lerp(sp.pos[0], sp.target[0], fallT),
          lerp(sp.pos[1], sp.target[1], dropEase) + bounce,
          lerp(sp.pos[2], sp.target[2], fallT)
        );
        p.mesh.rotation.set(
          fallT < 0.65 ? fallT * 1.9 : 0.12 * bounce,
          lerp(0, 0.45, fallT),
          fallT < 0.65 ? Math.sin(fallT * 6) * 0.35 : 0
        );
      } else if (sp.type === "sandwich" && sp.pos && sp.target) {
        // Toss half sandwich in a smooth arc straight into Locker #0's dark void
        const tossT = Math.min(Math.max((prog - 0.22) / 0.62, 0), 1);
        const arc = Math.sin(tossT * Math.PI) * 2.6;
        p.mesh.position.set(
          lerp(sp.pos[0], sp.target[0], tossT),
          lerp(sp.pos[1], sp.target[1], tossT) + arc,
          lerp(sp.pos[2], sp.target[2], tossT)
        );
        p.mesh.rotation.set(tossT * Math.PI * 2.2, tossT * 1.8, Math.sin(tossT * Math.PI) * 0.6);
        const shrink = tossT > 0.85 ? lerp(1.0, 0.2, (tossT - 0.85) / 0.15) : 1.0;
        p.mesh.scale.setScalar((sp.scale || 1.0) * shrink);
      } else if (sp.type === "chains") {
        // Red chains violently rip outward across the tiles from Locker #0!
        const reach = easeOutCubic(Math.min(prog * 1.85, 1.0));
        const baseScale = sp.scale || 1.0;
        p.mesh.scale.set(baseScale, baseScale, Math.max(0.08, reach) * baseScale);
      } else if (sp.type === "school_bell") {
        if (prog < 0.28) {
          p.mesh.rotation.z = Math.sin(tGlobal * 64) * 0.22;
        } else {
          // Freeze abruptly mid-ring!
          p.mesh.rotation.z = 0.18;
        }
      } else if (sp.type === "stopwatch" || sp.type === "cash_stack") {
        p.mesh.rotation.y = tGlobal * 2.2;
      }
    });

    if (!lockerControlled && activeSetObj && activeSetObj.animated.setLockerState) {
      const glowAmt = sc.lighting === "danger_red" ? 0.95 : (sc.lighting === "eerie_night" ? 0.72 : 0.48);
      activeSetObj.animated.setLockerState(0.0, glowAmt, tGlobal);
    }

    updateCamera(sc, prog, tLocal, focusPos);
    renderer.render(scene, camera);
    drawPostFX(sc, tGlobal, tLocal, prog);
  };

  initThree();

  // Interactive preview mode when ?payload=... is opened in a browser
  const params = new URLSearchParams(window.location.search);
  const payloadUrl = params.get("payload");
  if (payloadUrl) {
    fetch(payloadUrl).then((r) => r.json()).then((data) => {
      window.__loadEpisode(data);
      const hud = document.getElementById("preview-hud");
      hud.style.display = "flex";
      const scrub = document.getElementById("scrub");
      const label = document.getElementById("time-label");
      scrub.max = String(data.timeline.duration || 10);
      let playing = true;
      let startTs = performance.now();
      document.getElementById("play-btn").onclick = () => {
        playing = !playing;
        startTs = performance.now() - parseFloat(scrub.value) * 1000;
      };
      scrub.oninput = () => {
        playing = false;
        const t = parseFloat(scrub.value);
        window.__renderAt(t);
        label.textContent = `${t.toFixed(1)}s / ${data.timeline.duration.toFixed(1)}s`;
      };
      function loop(now) {
        if (playing) {
          const t = ((now - startTs) / 1000) % Math.max(data.timeline.duration, 1);
          scrub.value = String(t);
          window.__renderAt(t);
          label.textContent = `${t.toFixed(1)}s / ${data.timeline.duration.toFixed(1)}s`;
        }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    });
  }
})();
