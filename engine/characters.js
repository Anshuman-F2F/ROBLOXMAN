/* Authentic classic R6 blocky Roblox character builder & procedural animation rig */
window.RBXCharacters = (function () {
  function stdMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.42,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.04,
      map: opts.map || null,
    });
  }

  function addHair(headPivot, style, colorHex) {
    if (!style || style === "none") return;
    const mat = stdMat(colorHex, { roughness: 0.65 });
    const g = new THREE.Group();

    // Base cap covering top/back
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 1.32), mat);
    top.position.set(0, 0.56, -0.02);
    top.castShadow = true;
    g.add(top);

    const back = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.96, 0.42), mat);
    back.position.set(0, 0.12, -0.48);
    back.castShadow = true;
    g.add(back);

    if (style === "messy" || style === "fluffy") {
      const bangs = [
        [-0.36, 0.42, 0.56, 0.42, 0.34, 0.34, -0.18],
        [0.05, 0.48, 0.60, 0.46, 0.28, 0.34, 0.1],
        [0.42, 0.39, 0.55, 0.34, 0.30, 0.30, 0.24],
      ];
      bangs.forEach(([x, y, z, w, h, d, rz]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.rotation.z = rz;
        m.castShadow = true;
        g.add(m);
      });
      if (style === "fluffy") {
        const puffL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.95), mat);
        puffL.position.set(-0.62, 0.26, -0.02);
        const puffR = puffL.clone();
        puffR.position.x = 0.62;
        g.add(puffL, puffR);
      }
    } else if (style === "bun") {
      const bun = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.62), mat);
      bun.position.set(0, 0.56, -0.78);
      bun.castShadow = true;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.85), mat);
      sideL.position.set(-0.62, 0.16, 0.0);
      const sideR = sideL.clone();
      sideR.position.x = 0.62;
      g.add(bun, sideL, sideR);
    } else if (style === "neat") {
      const fringe = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 0.32), mat);
      fringe.position.set(0, 0.48, 0.52);
      g.add(fringe);
    }

    headPivot.add(g);
  }

  function addAccessory(headPivot, acc, colorHex) {
    if (!acc || acc === "none" || acc === "tie" || acc === "apron") return;
    const mat = stdMat(colorHex || "#D92B2B", { roughness: 0.35 });

    if (acc === "cap_backwards") {
      const dome = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.44, 1.36), mat);
      dome.position.set(0, 0.66, 0);
      dome.castShadow = true;
      const brim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.72), stdMat("#f2f2f2", { roughness: 0.5 }));
      brim.position.set(0, 0.50, -0.82);
      brim.rotation.x = 0.12;
      headPivot.add(dome, brim);
    } else if (acc === "top_hat") {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.12, 20), mat);
      brim.position.set(0, 0.62, 0);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.92, 20), mat);
      body.position.set(0, 1.12, 0);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.64, 0.16, 20), stdMat("#F2C14E", { roughness: 0.28 }));
      band.position.set(0, 0.76, 0);
      headPivot.add(brim, body, band);
    } else if (acc === "police_cap") {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.48, 16), mat);
      crown.position.set(0, 0.78, 0);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.10, 0.62), stdMat("#111318"));
      visor.position.set(0, 0.55, 0.62);
      visor.rotation.x = 0.18;
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), stdMat("#FFD447", { metalness: 0.6, roughness: 0.25 }));
      badge.position.set(0, 0.80, 0.76);
      headPivot.add(crown, visor, badge);
    } else if (acc === "glasses") {
      const frameMat = stdMat("#22252b", { metalness: 0.4, roughness: 0.3 });
      const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.08), frameMat);
      lensL.position.set(-0.26, 0.06, 0.61);
      const lensR = lensL.clone();
      lensR.position.x = 0.26;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), frameMat);
      bridge.position.set(0, 0.08, 0.62);
      headPivot.add(lensL, lensR, bridge);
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

    const shirtStyle = spec.accessory === "tie" ? "tie" : (spec.accessory === "apron" ? "apron" : "hoodie");
    const torsoFrontTex = window.RBXTextures.shirtTexture(shirtHex, accentHex, shirtStyle);
    const pantsTex = window.RBXTextures.pantsTexture(pantsHex, shoeHex);

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Classic R6 dimensions: feet at y=0, legs 2 tall, torso 2 tall (y=2..4), head 1.2 tall (y=4..5.2)
    const legGeo = new THREE.BoxGeometry(0.96, 1.98, 0.96);
    const legMats = [
      stdMat("#000000"), stdMat("#000000"), stdMat(pantsHex), stdMat("#181818"),
      stdMat("#ffffff", { map: pantsTex }), stdMat("#ffffff", { map: pantsTex }),
    ];
    // tint sides cleanly
    legMats[0] = stdMat("#ffffff", { map: pantsTex });
    legMats[1] = stdMat("#ffffff", { map: pantsTex });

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

    // Torso (2 x 2 x 1)
    const torsoSideMat = stdMat(shirtHex);
    const torsoFrontMat = stdMat("#ffffff", { map: torsoFrontTex });
    const torsoMats = [torsoSideMat, torsoSideMat, torsoSideMat, torsoSideMat, torsoFrontMat, torsoSideMat];
    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.98, 0.98), torsoMats);
    torsoMesh.position.set(0, 3.0, 0);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    bodyPivot.add(torsoMesh);

    // Arms (sleeve + skin hand!)
    function makeArm(xOffset) {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 3.72, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.48, 0.92), stdMat(shirtHex));
      sleeve.position.y = -0.52;
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.52, 0.88), stdMat(skinHex));
      hand.position.y = -1.50;
      hand.castShadow = true;
      pivot.add(sleeve, hand);
      return pivot;
    }

    const leftArmPivot = makeArm(-1.46);
    const rightArmPivot = makeArm(1.46);
    bodyPivot.add(leftArmPivot, rightArmPivot);

    // Head (classic Roblox rounded cube/bevel silhouette with crisp decal front face!)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 4.62, 0);
    const faceTex = window.RBXFaces.createFaceTexture(skinHex, spec.default_face || "neutral", false, false);
    const headSkinMat = stdMat(skinHex, { roughness: 0.36 });
    const headFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: faceTex,
      roughness: 0.36,
      metalness: 0.02,
    });
    const headMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 1.22, 1.22),
      [headSkinMat, headSkinMat, headSkinMat, headSkinMat, headFaceMat, headSkinMat]
    );
    headMesh.castShadow = true;
    headPivot.add(headMesh);

    // Slight top rounding bevel like classic Roblox head
    const capRound = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.14, 18), headSkinMat);
    capRound.position.y = 0.62;
    headPivot.add(capRound);

    addHair(headPivot, spec.hair_style, spec.hair);
    addAccessory(headPivot, spec.accessory, spec.accessory_color);
    bodyPivot.add(headPivot);

    // Optional handheld prop slots
    const phoneProp = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.56, 0.07),
      new THREE.MeshStandardMaterial({ color: "#151820", emissive: "#4da3ff", emissiveIntensity: 0.9 })
    );
    phoneProp.position.set(0, -1.55, 0.48);
    phoneProp.visible = false;
    rightArmPivot.add(phoneProp);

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
      skinHex,
      currentFaceKey: "",
    };

    rig.setFace = function (expr, talkOpen = false, blink = false) {
      const key = `${expr}_${talkOpen ? 1 : 0}_${blink ? 1 : 0}`;
      if (this.currentFaceKey === key) return;
      this.currentFaceKey = key;
      this.headFaceMat.map = window.RBXFaces.createFaceTexture(this.skinHex, expr, talkOpen, blink);
      this.headFaceMat.needsUpdate = true;
    };

    rig.applyPose = function (pose, tGlobal, tLocal, opts = {}) {
      // Reset base transforms smoothly
      this.bodyPivot.position.set(0, 0, 0);
      this.bodyPivot.rotation.set(0, 0, 0);
      this.headPivot.rotation.set(0, 0, 0);
      this.leftArmPivot.rotation.set(0, 0, 0);
      this.rightArmPivot.rotation.set(0, 0, 0);
      this.leftLegPivot.rotation.set(0, 0, 0);
      this.rightLegPivot.rotation.set(0, 0, 0);
      this.phoneProp.visible = opts.prop === "phone" || pose === "hold_phone";

      // Subtle living breath
      const breath = Math.sin(tGlobal * 2.4) * 0.035;
      this.bodyPivot.position.y = breath;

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
          const nod = Math.sin(tGlobal * 6.5) * 0.08;
          this.headPivot.rotation.x = nod;
          this.headPivot.rotation.y = Math.sin(tGlobal * 3.1) * 0.1;
          this.rightArmPivot.rotation.x = -0.55 + Math.sin(tGlobal * 7.2) * 0.22;
          this.rightArmPivot.rotation.z = 0.18;
          this.leftArmPivot.rotation.x = -0.22 + Math.cos(tGlobal * 5.8) * 0.14;
          this.leftArmPivot.rotation.z = -0.1;
          break;
        }
        case "jump": {
          const arc = Math.abs(Math.sin(tGlobal * 5.0));
          this.bodyPivot.position.y = arc * 1.65;
          this.leftArmPivot.rotation.x = -2.4;
          this.rightArmPivot.rotation.x = -2.4;
          this.leftLegPivot.rotation.x = -0.35;
          this.rightLegPivot.rotation.x = 0.35;
          break;
        }
        case "shoot_ball": {
          const p = Math.min(Math.max(tLocal / 0.9, 0), 1);
          const hop = Math.sin(p * Math.PI) * 1.1;
          this.bodyPivot.position.y = hop;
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
        default: {
          this.leftArmPivot.rotation.z = -0.05 + Math.sin(tGlobal * 1.8) * 0.02;
          this.rightArmPivot.rotation.z = 0.05 - Math.sin(tGlobal * 1.8) * 0.02;
          break;
        }
      }
    };

    return rig;
  }

  return { buildR6 };
})();
