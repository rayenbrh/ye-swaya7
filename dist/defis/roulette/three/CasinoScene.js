import * as THREE from 'three';
import {
  createWoodTexture,
  createFeltBumpTexture,
  createCarpetTexture,
  createNeonSignTexture,
  createRouletteFeltTexture,
  createRouletteWheelTexture,
  createBlackjackFeltTexture,
  createUnderChipsPlaque,
  drawUnderChipsPlaque,
  createCardTexture,
  createCardBackTexture,
  createSlotReelTexture,
  EUROPEAN_WHEEL_ORDER,
  SLOT_SYMBOLS,
} from './textures.js';
import { CHIP_VALUES } from '../data/quests.js';

export class CasinoScene {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#09070d');
    this.scene.fog = new THREE.FogExp2('#09070d', 0.024);

    this.camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.interactives = [];
    this.pointerAnchors = {};

    this.currentStation = 'room';
    this.camPos = new THREE.Vector3(0, 5.2, 9.8);
    this.camTarget = new THREE.Vector3(0, 1.4, -1.8);
    this.camLookCurrent = new THREE.Vector3(0, 1.4, -1.8);
    this.roomOrbitOffset = { x: 0, y: 0 };
    this.isDragging = false;
    this.dragMoved = false;
    this.lastMouse = { x: 0, y: 0 };

    // Animated entities
    this.clock = new THREE.Clock();
    this.rouletteWheel = null;
    this.rouletteBallPivot = null;
    this.rouletteBall = null;
    this.rouletteSpinState = null;

    this.slotReels = [];
    this.slotLever = null;
    this.slotBulbs = [];
    this.slotSpinState = null;

    this.bjCardMeshes = [];
    this.cardBackTex = createCardBackTexture();
    this.cardTexCache = new Map();

    // Shared realistic PBR materials
    const woodTex = createWoodTexture('#442114', '#261108');
    woodTex.repeat.set(2, 2);
    this.mats = {
      walnut: new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.36,
        metalness: 0.12,
      }),
      darkWood: new THREE.MeshStandardMaterial({
        map: createWoodTexture('#29130b', '#170905'),
        roughness: 0.42,
        metalness: 0.1,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#d4af37',
        metalness: 0.88,
        roughness: 0.22,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.92,
        roughness: 0.14,
      }),
      leather: new THREE.MeshStandardMaterial({
        color: '#181412',
        roughness: 0.52,
        metalness: 0.08,
      }),
      velvet: new THREE.MeshStandardMaterial({
        color: '#46121b',
        roughness: 0.88,
      }),
      feltBump: createFeltBumpTexture(),
    };

    this.rouletteBetChipsGroup = new THREE.Group();
    this.bjBetChipsGroup = new THREE.Group();
    this.scene.add(this.rouletteBetChipsGroup);
    this.scene.add(this.bjBetChipsGroup);

    this.chipStacks = { roulette: [], blackjack: [], jackpot: [] };
    this.plaques = {};

    this.botGroup = null;
    this.botTargetPos = new THREE.Vector3(0, 0, -3.5);
    this.botVisorMat = null;
    this.botRingMat = null;
    this.botPulse = 0;

    this.pointerBeacon = null;
    this.activePointerAnchor = null;

    this._buildRoom();
    this._buildJackpotStation(); // LEFT
    this._buildRouletteStation(); // MIDDLE
    this._buildBlackjackStation(); // RIGHT
    this._buildBotAvatar();
    this._buildPointerBeacon();
    this._bindEvents();

    this.setStation('room', true);
    this._animate();
  }

  _registerInteractive(mesh, meta) {
    mesh.userData = { ...mesh.userData, ...meta };
    this.interactives.push(mesh);
  }

  _buildRoom() {
    // Warm natural casino lounge lighting
    const hemi = new THREE.HemisphereLight('#fff2d6', '#1c120e', 0.85);
    this.scene.add(hemi);

    const chandelierLight = new THREE.PointLight('#ffdf9e', 2.8, 26, 1.3);
    chandelierLight.position.set(0, 6.0, -1.2);
    chandelierLight.castShadow = true;
    chandelierLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(chandelierLight);

    // Focused overhead pool-table style lights over each of the 3 games
    [
      { x: -6.2, z: -1.2, color: '#ffe8b8' },
      { x: 0, z: -1.8, color: '#fff5dd' },
      { x: 6.2, z: -1.2, color: '#ffe8b8' },
    ].forEach((cfg) => {
      const spot = new THREE.SpotLight(cfg.color, 46, 17, Math.PI / 4.2, 0.5, 1.15);
      spot.position.set(cfg.x, 6.2, cfg.z + 1.0);
      spot.target.position.set(cfg.x, 0.85, cfg.z);
      spot.castShadow = true;
      this.scene.add(spot);
      this.scene.add(spot.target);
    });

    // Patterned Carpet Floor + Mahogany Perimeter Trim
    const carpetTex = createCarpetTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 22),
      new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.88, metalness: 0.04 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Back & Side Luxury Walls with Walnut Wainscoting
    const wallMat = new THREE.MeshStandardMaterial({ color: '#241016', roughness: 0.82 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 8, 0.4), wallMat);
    backWall.position.set(0, 4, -6.8);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const wainscotBack = new THREE.Mesh(new THREE.BoxGeometry(28, 2.2, 0.46), this.mats.darkWood);
    wainscotBack.position.set(0, 1.1, -6.78);
    this.scene.add(wainscotBack);

    const chairRail = new THREE.Mesh(new THREE.BoxGeometry(28, 0.12, 0.52), this.mats.brass);
    chairRail.position.set(0, 2.22, -6.75);
    this.scene.add(chairRail);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 22), wallMat);
    leftWall.position.set(-13.8, 4, 2);
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 22), wallMat);
    rightWall.position.set(13.8, 4, 2);
    this.scene.add(rightWall);

    // Fluted Walnut & Brass Pillars + Warm Wall Sconces
    [-11, -3.5, 3.5, 11].forEach((x) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.6, 20), this.mats.walnut);
      col.position.set(x, 3.8, -6.42);
      col.castShadow = true;
      this.scene.add(col);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.28, 20), this.mats.brass);
      cap.position.set(x, 7.45, -6.42);
      this.scene.add(cap);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.35, 20), this.mats.brass);
      base.position.set(x, 0.175, -6.42);
      this.scene.add(base);
    });

    [-7.2, 0, 7.2].forEach((x) => {
      const sconceBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.08), this.mats.brass);
      sconceBack.position.set(x, 3.6, -6.55);
      this.scene.add(sconceBack);
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        new THREE.MeshBasicMaterial({ color: '#fff3c4' })
      );
      globe.position.set(x, 3.72, -6.38);
      this.scene.add(globe);
    });

    // Overhead VIP Casino Sign
    const signFrame = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.88, 0.12), this.mats.brass);
    signFrame.position.set(0, 5.5, -6.56);
    this.scene.add(signFrame);

    const mainSign = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 1.7),
      new THREE.MeshBasicMaterial({
        map: createNeonSignTexture('ALL IN', '2006  •  2026', '#d4af37'),
      })
    );
    mainSign.position.set(0, 5.5, -6.48);
    this.scene.add(mainSign);

    // Tiered Brass & Crystal Chandelier
    const chandGroup = new THREE.Group();
    chandGroup.position.set(0, 6.2, -1.2);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 12), this.mats.brass);
    stem.position.y = 0.7;
    chandGroup.add(stem);

    [
      { r: 1.55, y: 0, count: 14 },
      { r: 0.95, y: -0.35, count: 10 },
    ].forEach((tier) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(tier.r, 0.045, 12, 48), this.mats.brass);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = tier.y;
      chandGroup.add(ring);
      const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff7d6' });
      for (let i = 0; i < tier.count; i++) {
        const a = (i / tier.count) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), bulbMat);
        bulb.position.set(Math.cos(a) * tier.r, tier.y + 0.07, Math.sin(a) * tier.r);
        chandGroup.add(bulb);
      }
    });
    this.scene.add(chandGroup);

    // Plush Casino Stools around the floor
    [
      { x: -6.2, z: 0.45, rot: 0.25 },
      { x: -1.1, z: 0.15, rot: 0.1 },
      { x: 1.15, z: 0.15, rot: -0.1 },
      { x: 5.5, z: 0.45, rot: -0.15 },
      { x: 7.3, z: 0.15, rot: -0.4 },
    ].forEach((s) => {
      const stool = this._createCasinoStool();
      stool.position.set(s.x, 0, s.z);
      stool.rotation.y = s.rot;
      this.scene.add(stool);
    });

    // Coffered Ceiling & Walnut Beams (closes the room naturally)
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 22),
      new THREE.MeshStandardMaterial({ color: '#140b0e', roughness: 0.9 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 7.8, 2);
    this.scene.add(ceiling);

    [-9, -3, 3, 9].forEach((x) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 20), this.mats.darkWood);
      beam.position.set(x, 7.62, 2);
      this.scene.add(beam);
    });

    // Framed Gilded Wall Art / Mirrors on Back Wall
    [-7.2, 7.2].forEach((x) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 0.08), this.mats.brass);
      frame.position.set(x, 4.75, -6.56);
      this.scene.add(frame);

      const canvasArt = new THREE.Mesh(
        new THREE.PlaneGeometry(1.86, 1.26),
        new THREE.MeshStandardMaterial({
          color: x < 0 ? '#1b263b' : '#2b1318',
          roughness: 0.55,
          metalness: 0.2,
        })
      );
      canvasArt.position.set(x, 4.75, -6.51);
      this.scene.add(canvasArt);
    });

    // Velvet-Draped Brass VIP Stanchions
    const stanchionPositions = [
      [-9.2, -4.6], [-3.8, -4.6],
      [3.8, -4.6], [9.2, -4.6],
    ];
    stanchionPositions.forEach(([sx, sz]) => {
      const postBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.05, 16), this.mats.brass);
      postBase.position.set(sx, 0.025, sz);
      this.scene.add(postBase);
      const postPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 12), this.mats.brass);
      postPole.position.set(sx, 0.48, sz);
      postPole.castShadow = true;
      this.scene.add(postPole);
      const postBall = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), this.mats.brass);
      postBall.position.set(sx, 0.97, sz);
      this.scene.add(postBall);
    });

    // Velvet ropes between stanchion pairs
    [
      { x1: -9.2, x2: -3.8, z: -4.6 },
      { x1: 3.8, x2: 9.2, z: -4.6 },
    ].forEach(({ x1, x2, z }) => {
      const midX = (x1 + x2) / 2;
      const span = Math.abs(x2 - x1);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, 0.86, z),
        new THREE.Vector3(midX, 0.62, z),
        new THREE.Vector3(x2, 0.86, z),
      ]);
      const rope = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.032, 8, false),
        this.mats.velvet
      );
      rope.castShadow = true;
      this.scene.add(rope);
    });

    // Cocktail Side Tables with Amber Whiskey Glasses
    [
      { x: -3.4, z: 0.6 },
      { x: 3.4, z: 0.6 },
    ].forEach(({ x, z }) => {
      const sideTable = new THREE.Group();
      sideTable.position.set(x, 0, z);
      const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.04, 18), this.mats.brass);
      tBase.position.y = 0.02;
      sideTable.add(tBase);
      const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.68, 12), this.mats.brass);
      tStem.position.y = 0.36;
      sideTable.add(tStem);
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24), this.mats.walnut);
      tTop.position.y = 0.72;
      tTop.castShadow = true;
      sideTable.add(tTop);

      // Glass tumbler + amber drink
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.038, 0.1, 14),
        new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.82, roughness: 0.08, transparent: true, opacity: 0.65 })
      );
      glass.position.set(0.06, 0.79, 0.04);
      sideTable.add(glass);

      const drink = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.034, 0.055, 12),
        new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.2, transparent: true, opacity: 0.85 })
      );
      drink.position.set(0.06, 0.77, 0.04);
      sideTable.add(drink);

      this.scene.add(sideTable);
    });

    // Subtle floating dust motes in the warm chandelier light
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 18;
      motePos[i * 3 + 1] = 1.0 + Math.random() * 5.2;
      motePos[i * 3 + 2] = -5 + Math.random() * 9;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.dustMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: '#ffe8b8', size: 0.035, transparent: true, opacity: 0.42 })
    );
    this.scene.add(this.dustMotes);
  }

  _createCasinoStool() {
    const stool = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.04, 20), this.mats.brass);
    base.position.y = 0.02;
    stool.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.56, 12), this.mats.chrome);
    pole.position.y = 0.3;
    stool.add(pole);

    const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 24), this.mats.chrome);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.y = 0.22;
    stool.add(footRing);

    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.09, 24), this.mats.leather);
    seat.position.y = 0.61;
    seat.castShadow = true;
    stool.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.07), this.mats.leather);
    back.position.set(0, 0.78, 0.21);
    back.castShadow = true;
    stool.add(back);
    return stool;
  }

  _createChipTower(chipCfg, count = 5) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: chipCfg.color,
      roughness: 0.38,
      metalness: 0.08,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: chipCfg.accent,
      roughness: 0.28,
      metalness: 0.22,
    });

    for (let i = 0; i < count; i++) {
      const chip = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.036, 28), bodyMat);
      chip.position.y = 0.02 + i * 0.039;
      chip.rotation.y = i * 0.35;
      chip.castShadow = true;
      chip.receiveShadow = true;

      // Center recessed medallion
      const inlay = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.038, 22), edgeMat);
      chip.add(inlay);

      // Alternating clay edge spots around rim
      for (let s = 0; s < 6; s++) {
        const ang = (s / 6) * Math.PI * 2;
        const spot = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.037, 0.022), edgeMat);
        spot.position.set(Math.sin(ang) * 0.136, 0, Math.cos(ang) * 0.136);
        spot.rotation.y = ang;
        chip.add(spot);
      }

      group.add(chip);
    }
    return group;
  }

  _buildLeftSideTableChips({ parentGroup, tableName, localPos, worldOffset, station }) {
    // Plaque directly underneath the 3D chips on the left side of the player view
    const { canvas, tex } = createUnderChipsPlaque();
    drawUnderChipsPlaque(canvas, tex, {
      bankroll: 1000,
      tableBet: 0,
      selectedChip: 25,
      tableName,
    });

    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 0.72),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    plaqueMesh.rotation.x = -Math.PI / 2;
    plaqueMesh.position.set(localPos.x, localPos.y + 0.008, localPos.z);
    parentGroup.add(plaqueMesh);

    this.plaques[station] = { canvas, tex };

    // 4 Chip stacks positioned right on top of the upper portion of the plaque!
    const xOffsets = [-0.52, -0.17, 0.18, 0.53];
    CHIP_VALUES.forEach((chipCfg, idx) => {
      const tower = this._createChipTower(chipCfg, 5);
      const tx = localPos.x + xOffsets[idx];
      const ty = localPos.y + 0.012;
      const tz = localPos.z - 0.16;
      tower.position.set(tx, ty, tz);
      parentGroup.add(tower);

      // Invisible larger hitbox for easy clicking
      const hitbox = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.3, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitbox.position.set(tx, ty + 0.12, tz);
      parentGroup.add(hitbox);

      this._registerInteractive(hitbox, {
        kind: 'chip',
        station,
        chipValue: chipCfg.value,
        tooltip: `${chipCfg.name} ${chipCfg.label} Chip — Click to select/wager`,
      });

      this.chipStacks[station].push({
        value: chipCfg.value,
        tower,
        baseY: ty,
      });

      parentGroup.updateMatrixWorld(true);
      const anchorWorld = new THREE.Vector3(tx, ty + 0.34, tz);
      parentGroup.localToWorld(anchorWorld);
      this.pointerAnchors[`${station}-chip-${chipCfg.value}`] = anchorWorld;
    });
  }

  _buildJackpotStation() {
    const group = new THREE.Group();
    const basePos = new THREE.Vector3(-6.2, 0, -1.2);
    group.position.copy(basePos);
    group.rotation.y = 0.28;
    this.scene.add(group);

    // Framed lounge sign above Slots
    const signFrame = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.96, 0.08), this.mats.brass);
    signFrame.position.set(0, 3.7, -0.34);
    group.add(signFrame);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 0.85),
      new THREE.MeshBasicMaterial({
        map: createNeonSignTexture('JACKPOT SLOTS', 'LEFT STATION  •  3-REEL CLASSIC', '#d4af37'),
      })
    );
    sign.position.set(0, 3.7, -0.29);
    group.add(sign);

    // Stepped Walnut & Chrome Slot Cabinet
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.98, 1.48), this.mats.darkWood);
    base.position.set(0, 0.49, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 1.54), this.mats.brass);
    baseTrim.position.set(0, 0.96, 0);
    group.add(baseTrim);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.68, 1.08), this.mats.walnut);
    upper.position.set(0, 1.82, -0.14);
    upper.castShadow = true;
    group.add(upper);

    // Curved Top Crown Dome + Marquee Bulbs
    const dome = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.72, 24, 1, false, 0, Math.PI),
      this.mats.brass
    );
    dome.rotation.z = Math.PI / 2;
    dome.rotation.y = Math.PI / 2;
    dome.scale.set(0.55, 1, 1);
    dome.position.set(0, 2.66, -0.14);
    group.add(dome);

    this.slotBulbs = [];
    for (let b = 0; b < 7; b++) {
      const ang = -Math.PI * 0.38 + (b / 6) * Math.PI * 0.76;
      const bulbMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), bulbMat);
      bulb.position.set(Math.sin(ang) * 0.85, 2.65 + Math.cos(ang) * 0.36, 0.38);
      group.add(bulb);
      this.slotBulbs.push(bulbMat);
    }

    // Chrome Reel Window Bezel + Glass Cover + Red Payline
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.88, 0.14), this.mats.chrome);
    bezel.position.set(0, 1.85, 0.38);
    group.add(bezel);

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.72, 0.06),
      new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.8 })
    );
    backing.position.set(0, 1.85, 0.43);
    group.add(backing);

    const reelTex = createSlotReelTexture();
    for (let i = 0; i < 3; i++) {
      const reelMat = new THREE.MeshStandardMaterial({
        map: reelTex,
        roughness: 0.22,
        metalness: 0.08,
      });
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.41, 32), reelMat);
      reel.rotation.z = Math.PI / 2;
      reel.position.set((i - 1) * 0.48, 1.85, 0.35);
      group.add(reel);
      this.slotReels.push(reel);
    }

    // Center Payline Bar + Glass Reflection Pane
    const payline = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.016, 0.02),
      new THREE.MeshBasicMaterial({ color: '#dc2626' })
    );
    payline.position.set(0, 1.85, 0.67);
    group.add(payline);

    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 0.72),
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.14,
        roughness: 0.06,
        metalness: 0.1,
      })
    );
    glassPane.position.set(0, 1.85, 0.685);
    group.add(glassPane);

    // Chrome Payout Coin Tray at bottom front with 3D Gold Coins
    const coinTray = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.36), this.mats.chrome);
    coinTray.position.set(0.28, 0.98, 0.68);
    group.add(coinTray);

    for (let c = 0; c < 6; c++) {
      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.016, 16),
        this.mats.brass
      );
      coin.position.set(0.02 + c * 0.1, 1.05, 0.68 + (c % 2) * 0.06);
      coin.rotation.x = (c % 3) * 0.08;
      group.add(coin);
    }

    // Mechanical Chrome & Red Pull Lever on brass hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 18), this.mats.brass);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(1.0, 1.65, 0.08);
    group.add(hub);

    const leverPivot = new THREE.Group();
    leverPivot.position.set(1.06, 1.65, 0.08);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.9, 14), this.mats.chrome);
    arm.position.y = 0.45;
    leverPivot.add(arm);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 20, 20),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.18, metalness: 0.25 })
    );
    knob.position.y = 0.92;
    leverPivot.add(knob);
    group.add(leverPivot);
    this.slotLever = leverPivot;

    this._registerInteractive(knob, {
      kind: 'jackpot-spin',
      station: 'jackpot',
      tooltip: 'Pull Lever to Spin Slots',
    });
    this._registerInteractive(upper, {
      kind: 'station',
      station: 'jackpot',
      tooltip: 'Slots Machine (Left) — Click to play',
    });

    // Left-side tray shelf showing 3D chips + money under chips
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.9), this.mats.walnut);
    tray.position.set(-0.65, 0.98, 0.58);
    group.add(tray);

    const { canvas, tex } = createUnderChipsPlaque();
    drawUnderChipsPlaque(canvas, tex, {
      bankroll: 1000,
      tableBet: 25,
      selectedChip: 25,
      tableName: 'Jackpot',
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.7),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    plaque.rotation.x = -Math.PI / 2;
    plaque.position.set(-0.65, 1.03, 0.58);
    group.add(plaque);
    this.plaques.jackpot = { canvas, tex };

    [-0.5, -0.17, 0.16, 0.49].forEach((ox, idx) => {
      const chipCfg = CHIP_VALUES[idx];
      const tower = this._createChipTower(chipCfg, 4);
      tower.position.set(-0.65 + ox, 1.03, 0.42);
      group.add(tower);
      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.25, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(-0.65 + ox, 1.13, 0.42);
      group.add(hit);
      this._registerInteractive(hit, {
        kind: 'chip',
        station: 'jackpot',
        chipValue: chipCfg.value,
        tooltip: `Set Slots bet chip ${chipCfg.label}`,
      });
      this.chipStacks.jackpot.push({ value: chipCfg.value, tower, baseY: 1.03 });
    });

    group.updateMatrixWorld(true);
    const chipsWorld = new THREE.Vector3(-0.65, 1.45, 0.42);
    group.localToWorld(chipsWorld);
    const leverWorld = new THREE.Vector3(1.06, 2.7, 0.08);
    group.localToWorld(leverWorld);

    this.pointerAnchors['station-jackpot'] = new THREE.Vector3(-6.2, 2.9, -1.0);
    this.pointerAnchors['jackpot-chips'] = chipsWorld;
    this.pointerAnchors['jackpot-lever'] = leverWorld;
  }

  _buildRouletteStation() {
    const group = new THREE.Group();
    const basePos = new THREE.Vector3(0, 0, -1.8);
    group.position.copy(basePos);
    this.scene.add(group);

    // Framed Overhead Lounge Sign
    const signFrame = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.96, 0.08), this.mats.brass);
    signFrame.position.set(0, 3.68, -1.39);
    group.add(signFrame);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.85),
      new THREE.MeshBasicMaterial({
        map: createNeonSignTexture('LE HASARD', 'UNE ANNÉE MANQUE', '#d4af37'),
      })
    );
    sign.position.set(0, 3.68, -1.34);
    group.add(sign);

    // Dual Fluted Pedestals + Brass Footrail
    [-1.4, 1.4].forEach((px) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, 0.84, 24), this.mats.walnut);
      ped.position.set(px, 0.42, 0);
      ped.castShadow = true;
      group.add(ped);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.08, 24), this.mats.brass);
      collar.position.set(px, 0.04, 0);
      group.add(collar);
    });
    const stretcher = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.8, 12), this.mats.brass);
    stretcher.rotation.z = Math.PI / 2;
    stretcher.position.set(0, 0.22, 0);
    group.add(stretcher);

    // Walnut Table Deck
    const tableDeck = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.16, 2.6), this.mats.walnut);
    tableDeck.position.set(0, 0.88, 0);
    tableDeck.castShadow = true;
    tableDeck.receiveShadow = true;
    group.add(tableDeck);

    // Padded Black Leather Bumper Rails around all 4 edges
    [
      { w: 4.98, d: 0.16, x: 0, z: 1.3 },
      { w: 4.98, d: 0.16, x: 0, z: -1.3 },
      { w: 0.16, d: 2.74, x: -2.43, z: 0 },
      { w: 0.16, d: 2.74, x: 2.43, z: 0 },
    ].forEach((r) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.17, r.d), this.mats.leather);
      rail.position.set(r.x, 0.94, r.z);
      rail.castShadow = true;
      group.add(rail);
    });

    // Brushed Wool Felt Surface with Bump Texture
    const feltTex = createRouletteFeltTexture();
    const felt = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 2.25),
      new THREE.MeshStandardMaterial({
        map: feltTex,
        bumpMap: this.mats.feltBump,
        bumpScale: 0.008,
        roughness: 0.9,
      })
    );
    felt.rotation.x = -Math.PI / 2;
    felt.position.set(0, 0.965, 0);
    felt.receiveShadow = true;
    group.add(felt);

    this._registerInteractive(tableDeck, {
      kind: 'station',
      station: 'roulette',
      tooltip: 'Roulette Table (Center) — Click to play',
    });

    // HIGH-DETAIL 3D RECESSED ROULETTE WHEEL
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(-1.35, 0.97, -0.42);
    group.add(wheelGroup);

    // Turned Mahogany Outer Bowl Profile via LatheGeometry
    const bowlProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.76, 0.0),
      new THREE.Vector2(0.76, 0.19),
      new THREE.Vector2(0.68, 0.21),
      new THREE.Vector2(0.61, 0.14),
      new THREE.Vector2(0.56, 0.07),
      new THREE.Vector2(0.0, 0.07),
    ];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 48), this.mats.darkWood);
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    wheelGroup.add(bowl);

    // Brass outer rim ring
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.022, 12, 48), this.mats.brass);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.2;
    wheelGroup.add(rimRing);

    // 8 Brass Diamond Ball Deflectors on the mahogany apron
    for (let d = 0; d < 8; d++) {
      const ang = (d / 8) * Math.PI * 2;
      const deflector = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), this.mats.brass);
      deflector.scale.set(1.2, 0.45, 0.7);
      deflector.position.set(Math.sin(ang) * 0.635, 0.16, Math.cos(ang) * 0.635);
      deflector.rotation.y = ang;
      wheelGroup.add(deflector);
    }

    // Inner Spinning Rotor + 37 Raised Brass Pocket Frets + 4-Arm Spindle Turret
    const wheelDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.57, 0.57, 0.04, 48),
      new THREE.MeshStandardMaterial({
        map: createRouletteWheelTexture(),
        roughness: 0.28,
        metalness: 0.15,
      })
    );
    wheelDisc.position.y = 0.09;
    wheelGroup.add(wheelDisc);
    this.rouletteWheel = wheelDisc;

    const slice = (Math.PI * 2) / EUROPEAN_WHEEL_ORDER.length;
    for (let f = 0; f < EUROPEAN_WHEEL_ORDER.length; f++) {
      const fAng = Math.PI / 2 - (f - 0.5) * slice;
      const fret = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.024, 0.21), this.mats.brass);
      fret.position.set(Math.sin(fAng) * 0.45, 0.032, Math.cos(fAng) * 0.45);
      fret.rotation.y = fAng;
      wheelDisc.add(fret);
    }

    // Center Wood Cone + 4-Spoke Brass Turret
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.12, 32), this.mats.walnut);
    cone.position.y = 0.08;
    wheelDisc.add(cone);

    const turretShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.22, 16), this.mats.brass);
    turretShaft.position.y = 0.16;
    wheelDisc.add(turretShaft);

    const turretCap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), this.mats.brass);
    turretCap.position.y = 0.27;
    wheelDisc.add(turretCap);

    for (let sp = 0; sp < 4; sp++) {
      const spAng = (sp / 4) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 10), this.mats.brass);
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = spAng;
      spoke.position.y = 0.21;
      wheelDisc.add(spoke);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), this.mats.brass);
      finial.position.set(Math.cos(spAng) * 0.13, 0.21, -Math.sin(spAng) * 0.13);
      wheelDisc.add(finial);
    }

    // Spinning Ivory Ball Pivot parented to wheelDisc so ball rides accurately inside winning pocket
    const ballPivot = new THREE.Group();
    ballPivot.position.y = 0.065;
    wheelDisc.add(ballPivot);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.029, 18, 18),
      new THREE.MeshStandardMaterial({ color: '#fbfaf5', roughness: 0.12, metalness: 0.08 })
    );
    ball.position.set(0.415, 0, 0);
    ball.castShadow = true;
    ballPivot.add(ball);
    this.rouletteBallPivot = ballPivot;
    this.rouletteBall = ball;

    // Clickable 3D felt zones: Outside bets + Dozens + 0 + ALL 1..36 Straight Numbers!
    const zoneSpecs = [
      { key: '0', x: -0.78, z: -0.18, w: 0.22, d: 1.02, label: '0 (Green 36x)' },
      { key: '1st 12', x: 0.05, z: 0.48, w: 0.94, d: 0.22, label: '1st 12 (3x)' },
      { key: '2nd 12', x: 1.0, z: 0.48, w: 0.94, d: 0.22, label: '2nd 12 (3x)' },
      { key: '3rd 12', x: 1.95, z: 0.48, w: 0.94, d: 0.22, label: '3rd 12 (3x)' },
      { key: '1-18', x: -0.18, z: 0.78, w: 0.46, d: 0.24, label: '1-18 Low (2x)' },
      { key: 'EVEN', x: 0.29, z: 0.78, w: 0.46, d: 0.24, label: 'EVEN (2x)' },
      { key: 'RED', x: 0.76, z: 0.78, w: 0.46, d: 0.24, label: 'RED (2x)' },
      { key: 'BLACK', x: 1.23, z: 0.78, w: 0.46, d: 0.24, label: 'BLACK (2x)' },
      { key: 'ODD', x: 1.7, z: 0.78, w: 0.46, d: 0.24, label: 'ODD (2x)' },
      { key: '19-36', x: 2.17, z: 0.78, w: 0.46, d: 0.24, label: '19-36 High (2x)' },
    ];

    // Add 1..36 number hitboxes mapped directly to felt texture coordinates
    for (let col = 0; col < 12; col++) {
      for (let row = 0; row < 3; row++) {
        const num = col * 3 + (3 - row);
        const cx = 240 + (col + 0.5) * 58;
        const cy = 72 + (row + 0.5) * 82;
        zoneSpecs.push({
          key: String(num),
          x: (cx / 1024 - 0.5) * 4.5,
          z: (cy / 512 - 0.5) * 2.25,
          w: (56 / 1024) * 4.5,
          d: (80 / 512) * 2.25,
          label: `Number ${num} (36x)`,
        });
      }
    }

    this.rouletteZoneCoords = {};
    zoneSpecs.forEach((zSpec) => {
      const hit = new THREE.Mesh(
        new THREE.PlaneGeometry(zSpec.w, zSpec.d),
        new THREE.MeshBasicMaterial({
          color: '#fde047',
          transparent: true,
          opacity: 0.0,
        })
      );
      hit.rotation.x = -Math.PI / 2;
      hit.position.set(zSpec.x, 0.975, zSpec.z);
      group.add(hit);
      this._registerInteractive(hit, {
        kind: 'roulette-bet',
        station: 'roulette',
        betKey: zSpec.key,
        tooltip: `Roulette: Bet ${zSpec.label}`,
      });
      this.rouletteZoneCoords[zSpec.key] = new THREE.Vector3(
        basePos.x + zSpec.x,
        0.98,
        basePos.z + zSpec.z
      );
      this.pointerAnchors[`roulette-zone-${zSpec.key}`] = new THREE.Vector3(
        basePos.x + zSpec.x,
        1.15,
        basePos.z + zSpec.z
      );
    });

    // LEFT SIDE OF THE PLAYER VIEW ON TOP OF THE ROULETTE TABLE:
    // 3D Chips + Money Amount Visible Under the Chips!
    this._buildLeftSideTableChips({
      parentGroup: group,
      tableName: 'Roulette',
      localPos: { x: -1.42, y: 0.965, z: 0.68 },
      worldOffset: basePos,
      station: 'roulette',
    });

    this.pointerAnchors['station-roulette'] = new THREE.Vector3(0, 2.2, -1.8);
    this.pointerAnchors['roulette-spin'] = new THREE.Vector3(-1.35, 1.45, -2.22);
  }

  _buildBlackjackStation() {
    const group = new THREE.Group();
    const basePos = new THREE.Vector3(6.2, 0, -1.2);
    group.position.copy(basePos);
    group.rotation.y = -0.26;
    this.scene.add(group);

    // Framed Overhead Lounge Sign
    const signFrame = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.96, 0.08), this.mats.brass);
    signFrame.position.set(0, 3.68, -1.29);
    group.add(signFrame);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 0.85),
      new THREE.MeshBasicMaterial({
        map: createNeonSignTexture('BLACKJACK', 'RIGHT TABLE  •  PAYS 3 TO 2', '#d4af37'),
      })
    );
    sign.position.set(0, 3.68, -1.24);
    group.add(sign);

    // Pedestal + Brass Base Ring
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 0.84, 24), this.mats.walnut);
    pedestal.position.set(0, 0.42, 0);
    pedestal.castShadow = true;
    group.add(pedestal);

    const pedRing = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 0.08, 24), this.mats.brass);
    pedRing.position.set(0, 0.04, 0);
    group.add(pedRing);

    // Rounded-Corner Walnut Blackjack Deck
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.16, 2.45), this.mats.walnut);
    tableTop.position.set(0, 0.88, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    group.add(tableTop);

    // Padded Black Leather Armrest Rails (Front + Sides)
    [
      { w: 4.55, d: 0.18, x: 0, z: 1.18 },
      { w: 0.18, d: 2.52, x: -2.22, z: 0 },
      { w: 0.18, d: 2.52, x: 2.22, z: 0 },
      { w: 4.55, d: 0.14, x: 0, z: -1.18 },
    ].forEach((r) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.18, r.d), this.mats.leather);
      rail.position.set(r.x, 0.94, r.z);
      rail.castShadow = true;
      group.add(rail);
    });

    // Brushed Wool Blackjack Felt with Bump Map
    const felt = new THREE.Mesh(
      new THREE.PlaneGeometry(4.15, 2.1),
      new THREE.MeshStandardMaterial({
        map: createBlackjackFeltTexture(),
        bumpMap: this.mats.feltBump,
        bumpScale: 0.008,
        roughness: 0.9,
      })
    );
    felt.rotation.x = -Math.PI / 2;
    felt.position.set(0, 0.965, 0);
    felt.receiveShadow = true;
    group.add(felt);

    // Realistic Dealer Card Shoe (with visible deck stack inside)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(1.55, 0.97, -0.66);
    shoeGroup.rotation.y = -0.32;
    const shoeBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.18, 0.56),
      new THREE.MeshPhysicalMaterial({
        color: '#1e293b',
        roughness: 0.18,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      })
    );
    shoeBody.position.y = 0.09;
    shoeBody.castShadow = true;
    shoeGroup.add(shoeBody);
    const deckInside = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.13, 0.4),
      new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.6 })
    );
    deckInside.position.set(0, 0.08, 0.04);
    shoeGroup.add(deckInside);
    group.add(shoeGroup);

    // Clear Acrylic Discard Rack on Dealer's left
    const discardRack = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.14, 0.34),
      new THREE.MeshPhysicalMaterial({
        color: '#e2e8f0',
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
      })
    );
    discardRack.position.set(-1.62, 1.04, -0.66);
    group.add(discardRack);

    // Dealer Brass Chip Bank Tray in front of dealer
    const bankTray = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.26), this.mats.darkWood);
    bankTray.position.set(0.05, 0.99, -0.88);
    group.add(bankTray);
    const bankColors = ['#dc2626', '#16a34a', '#1e293b', '#7c3aed'];
    for (let r = 0; r < 4; r++) {
      const rowMat = new THREE.MeshStandardMaterial({ color: bankColors[r], roughness: 0.38 });
      for (let c = 0; c < 5; c++) {
        const chip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 14), rowMat);
        chip.rotation.z = Math.PI / 2;
        chip.position.set(-0.28 + r * 0.22, 1.03, -0.95 + c * 0.032);
        group.add(chip);
      }
    }

    this._registerInteractive(tableTop, {
      kind: 'station',
      station: 'blackjack',
      tooltip: 'Blackjack Table (Right) — Click to play',
    });

    // LEFT SIDE OF THE PLAYER VIEW ON TOP OF THE BLACKJACK TABLE:
    // 3D Chips + Money Amount Visible Under the Chips!
    this._buildLeftSideTableChips({
      parentGroup: group,
      tableName: 'Blackjack',
      localPos: { x: -1.24, y: 0.965, z: 0.6 },
      worldOffset: basePos,
      station: 'blackjack',
    });

    this.bjGroup = group;
    this.bjWorldPos = basePos;
    this.pointerAnchors['station-blackjack'] = new THREE.Vector3(6.2, 2.2, -1.2);
    this.pointerAnchors['blackjack-deal'] = new THREE.Vector3(6.2, 1.25, -0.5);
    this.pointerAnchors['blackjack-hit'] = new THREE.Vector3(6.2, 1.25, -0.75);
    this.pointerAnchors['blackjack-stand'] = new THREE.Vector3(6.35, 1.25, -0.75);
  }

  _buildBotAvatar() {
    const bot = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({
      color: '#1c1917',
      metalness: 0.35,
      roughness: 0.45,
    });
    const chromeMat = this.mats.chrome;
    const brassMat = this.mats.brass;

    this.botVisorMat = new THREE.MeshBasicMaterial({ color: '#fbbf24' });
    this.botRingMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0.45,
    });

    // Pedestal / Lower Coat
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.55, 20), suitMat);
    skirt.position.y = 0.95;
    skirt.castShadow = true;
    bot.add(skirt);

    // Tailored Jacket Torso + Shirt Front + Brass Bow Tie
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.23, 0.56, 20), suitMat);
    torso.position.y = 1.46;
    torso.castShadow = true;
    bot.add(torso);

    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.38, 0.04),
      new THREE.MeshStandardMaterial({ color: '#f5f0e6', roughness: 0.5 })
    );
    shirt.position.set(0, 1.5, 0.22);
    bot.add(shirt);

    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), brassMat);
    bow.position.set(0, 1.66, 0.24);
    bot.add(bow);

    // Shoulder Pauldrons & Articulated Arms
    [-0.31, 0.31].forEach((sx) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), chromeMat);
      shoulder.position.set(sx, 1.66, 0);
      bot.add(shoulder);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.45, 12), suitMat);
      arm.position.set(sx * 1.06, 1.42, 0.08);
      arm.rotation.x = -0.35;
      arm.rotation.z = sx > 0 ? -0.12 : 0.12;
      bot.add(arm);
    });

    // Neck + Rounded Automaton Head + Visor
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 12), chromeMat);
    neck.position.y = 1.78;
    bot.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.32), chromeMat);
    head.position.y = 1.98;
    head.castShadow = true;
    bot.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.05), this.botVisorMat);
    visor.position.set(0, 1.99, 0.155);
    bot.add(visor);

    const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 10, 28), this.botRingMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.65;
    bot.add(hoverRing);

    bot.position.set(0, 0, -3.5);
    this.scene.add(bot);
    this.botGroup = bot;
  }

  _buildPointerBeacon() {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: '#fde047' });

    // Downward 3D arrow cone + shaft
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 16), mat);
    cone.rotation.x = Math.PI;
    cone.position.y = 0.24;
    group.add(cone);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 12), mat);
    shaft.position.y = 0.54;
    group.add(shaft);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.29, 28),
      new THREE.MeshBasicMaterial({ color: '#4ade80', side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);

    group.visible = false;
    this.scene.add(group);
    this.pointerBeacon = group;
  }

  setDifficultyMode(mode) {
    const colorMap = {
      easy: '#34d399',
      medium: '#fbbf24',
      hard: '#f87171',
    };
    const c = colorMap[mode] || '#fbbf24';
    if (this.botVisorMat) this.botVisorMat.color.set(c);
    if (this.botRingMat) this.botRingMat.color.set(c);
    if (mode !== 'easy') {
      this.setPointerTarget(null);
    }
  }

  setPointerTarget(anchorKey) {
    this.activePointerAnchor = anchorKey;
    if (!anchorKey || !this.pointerAnchors[anchorKey]) {
      this.pointerBeacon.visible = false;
      return;
    }
    this.pointerBeacon.visible = true;
    this.pointerBeacon.position.copy(this.pointerAnchors[anchorKey]);
  }

  pulseBotAction() {
    this.botPulse = 1.0;
  }

  setStation(station, instant = false) {
    this.currentStation = station;
    this.roomOrbitOffset = { x: 0, y: 0 };

    const presets = {
      room: {
        pos: new THREE.Vector3(0, 4.9, 9.6),
        look: new THREE.Vector3(0, 1.45, -1.8),
        botPos: new THREE.Vector3(0, 0, -3.55),
      },
      jackpot: {
        pos: new THREE.Vector3(-6.4, 2.25, 2.45),
        look: new THREE.Vector3(-6.2, 1.68, -1.1),
        botPos: new THREE.Vector3(-4.5, 0, -1.6),
      },
      roulette: {
        pos: new THREE.Vector3(-0.35, 3.05, 1.75),
        look: new THREE.Vector3(-0.1, 0.92, -1.85),
        botPos: new THREE.Vector3(0.4, 0, -3.55),
      },
      blackjack: {
        pos: new THREE.Vector3(5.85, 2.85, 1.85),
        look: new THREE.Vector3(6.1, 0.92, -1.2),
        botPos: new THREE.Vector3(6.9, 0, -2.75),
      },
    };

    const p = presets[station] || presets.room;
    this.camTarget.copy(p.pos);
    this.camLookTarget = p.look.clone();
    this.botTargetPos.copy(p.botPos);

    if (instant) {
      this.camPos.copy(p.pos);
      this.camLookCurrent.copy(p.look);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLookCurrent);
      this.botGroup.position.copy(this.botTargetPos);
    }
  }

  updateUnderChipsDisplay({ bankroll, jackpotBet, rouletteBet, blackjackBet, selectedChip }) {
    if (this.plaques.roulette) {
      drawUnderChipsPlaque(this.plaques.roulette.canvas, this.plaques.roulette.tex, {
        bankroll,
        tableBet: rouletteBet,
        selectedChip,
        tableName: 'Roulette',
      });
    }
    if (this.plaques.blackjack) {
      drawUnderChipsPlaque(this.plaques.blackjack.canvas, this.plaques.blackjack.tex, {
        bankroll,
        tableBet: blackjackBet,
        selectedChip,
        tableName: 'Blackjack',
      });
    }
    if (this.plaques.jackpot) {
      drawUnderChipsPlaque(this.plaques.jackpot.canvas, this.plaques.jackpot.tex, {
        bankroll,
        tableBet: jackpotBet,
        selectedChip,
        tableName: 'Jackpot',
      });
    }

    // Lift the selected chip stack slightly for tactile 3D feedback
    ['roulette', 'blackjack', 'jackpot'].forEach((st) => {
      this.chipStacks[st].forEach((entry) => {
        const targetVal = st === 'jackpot' ? jackpotBet : selectedChip;
        entry.tower.position.y = entry.baseY + (entry.value === targetVal ? 0.08 : 0);
      });
    });
  }

  syncRouletteBets(playerBets, botBets = {}) {
    while (this.rouletteBetChipsGroup.children.length > 0) {
      this.rouletteBetChipsGroup.remove(this.rouletteBetChipsGroup.children[0]);
    }
    const addMarker = (zoneKey, amount, isBot) => {
      const coord = this.rouletteZoneCoords[zoneKey];
      if (!coord || !amount) return;
      const chip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.045, 20),
        new THREE.MeshStandardMaterial({
          color: isBot ? '#38bdf8' : '#eab308',
          roughness: 0.25,
          metalness: 0.4,
        })
      );
      chip.position.set(coord.x + (isBot ? 0.1 : -0.05), coord.y + 0.025, coord.z);
      chip.castShadow = true;
      this.rouletteBetChipsGroup.add(chip);
    };

    Object.entries(playerBets).forEach(([k, amt]) => addMarker(k, amt, false));
    Object.entries(botBets).forEach(([k, amt]) => addMarker(k, amt, true));
  }

  spinRouletteWheel(winningNumber, onComplete) {
    const idx = EUROPEAN_WHEEL_ORDER.indexOf(winningNumber);
    const slice = (Math.PI * 2) / EUROPEAN_WHEEL_ORDER.length;
    const targetPocketAngle = idx * slice;

    this.rouletteSpinState = {
      elapsed: 0,
      duration: this.spinSeconds ?? 4.6,
      startWheelRot: this.rouletteWheel.rotation.y,
      endWheelRot: this.rouletteWheel.rotation.y + Math.PI * 6,
      startBallRot: this.rouletteBallPivot.rotation.y % (Math.PI * 2),
      endBallRot: -(Math.PI * 10 + targetPocketAngle),
      lastTickIdx: -1,
      onComplete,
    };
  }

  spinSlotReels(targets, onComplete) {
    const seg = 1 / SLOT_SYMBOLS.length;
    const endOffsets = targets.map((symId, i) => {
      const idx = SLOT_SYMBOLS.findIndex((s) => s.id === symId);
      const targetAngle = idx * (Math.PI * 2 * seg);
      return this.slotReels[i].rotation.x + Math.PI * (6 + i * 2) + targetAngle;
    });

    this.slotSpinState = {
      elapsed: 0,
      durations: [1.5, 2.0, 2.5],
      startRots: this.slotReels.map((r) => r.rotation.x),
      endRots: endOffsets,
      done: false,
      onComplete,
    };
  }

  syncBlackjackCards({ playerHand, botHand, dealerHand, hideDealerHole }) {
    this.bjCardMeshes.forEach((m) => this.bjGroup.remove(m));
    this.bjCardMeshes = [];

    const getTex = (card) => {
      const key = `${card.rank}${card.suit}`;
      if (!this.cardTexCache.has(key)) {
        this.cardTexCache.set(key, createCardTexture(card.rank, card.suit));
      }
      return this.cardTexCache.get(key);
    };

    const placeHand = (cards, originX, originZ, hideSecond = false) => {
      cards.forEach((card, i) => {
        const useBack = hideSecond && i === 1;
        const tex = useBack ? this.cardBackTex : getTex(card);
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.014, 0.4),
          [
            new THREE.MeshBasicMaterial({ color: '#e2e8f0' }),
            new THREE.MeshBasicMaterial({ color: '#e2e8f0' }),
            new THREE.MeshBasicMaterial({ map: tex }),
            new THREE.MeshBasicMaterial({ map: this.cardBackTex }),
            new THREE.MeshBasicMaterial({ color: '#e2e8f0' }),
            new THREE.MeshBasicMaterial({ color: '#e2e8f0' }),
          ]
        );
        mesh.position.set(originX + i * 0.22, 0.985 + i * 0.008, originZ);
        mesh.rotation.y = (i - 0.5) * 0.06;
        mesh.castShadow = true;
        this.bjGroup.add(mesh);
        this.bjCardMeshes.push(mesh);
      });
    };

    placeHand(dealerHand, -0.1, -0.58, hideDealerHole);
    placeHand(playerHand, -0.05, 0.35, false);
    placeHand(botHand, 0.98, 0.28, false);
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDragging && this.currentStation === 'room') {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.dragMoved = true;
        this.roomOrbitOffset.x = THREE.MathUtils.clamp(
          this.roomOrbitOffset.x - dx * 0.012,
          -3.2,
          3.2
        );
        this.roomOrbitOffset.y = THREE.MathUtils.clamp(
          this.roomOrbitOffset.y + dy * 0.008,
          -1.2,
          1.8
        );
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }

      // Raycast hover tooltip
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactives, false);
      if (hits.length > 0 && hits[0].object.userData?.tooltip) {
        const ud = hits[0].object.userData;
        if (this.currentStation === 'room' || ud.station === this.currentStation) {
          this.canvas.classList.add('pointer-hover');
          this.callbacks.onHover(ud.tooltip, e.clientX, e.clientY);
          return;
        }
      }
      this.canvas.classList.remove('pointer-hover');
      this.callbacks.onHover(null);
    });

    this.canvas.addEventListener('click', (e) => {
      if (this.dragMoved) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const hits = this.raycaster.intersectObjects(this.interactives, false);
      if (hits.length === 0) return;
      const ud = hits[0].object.userData;

      if (this.currentStation === 'room' && ud.station) {
        this.callbacks.onSelectStation(ud.station);
        return;
      }

      if (ud.kind === 'chip' && ud.station === this.currentStation) {
        this.callbacks.onSelectChip(ud.chipValue, ud.station);
      } else if (ud.kind === 'roulette-bet' && this.currentStation === 'roulette') {
        this.callbacks.onRouletteBet(ud.betKey);
      } else if (ud.kind === 'jackpot-spin' && this.currentStation === 'jackpot') {
        this.callbacks.onJackpotSpin();
      }
    });
  }

  _animate() {
    if (!this.canvas.isConnected) { this.renderer.dispose(); return; } // le visiteur a quitté la table
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // Smooth camera interpolation
    const desiredPos = this.camTarget.clone();
    if (this.currentStation === 'room') {
      desiredPos.x += this.roomOrbitOffset.x;
      desiredPos.y += this.roomOrbitOffset.y;
    }
    this.camPos.lerp(desiredPos, 1 - Math.exp(-6.5 * dt));
    if (this.camLookTarget) {
      this.camLookCurrent.lerp(this.camLookTarget, 1 - Math.exp(-6.5 * dt));
    }
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLookCurrent);

    // Smooth Bot hover & movement
    if (this.botGroup) {
      this.botGroup.position.lerp(this.botTargetPos, 1 - Math.exp(-5 * dt));
      this.botGroup.position.y = Math.sin(t * 2.3) * 0.045 + this.botPulse * 0.14;
      this.botPulse = Math.max(0, this.botPulse - dt * 2.5);
      this.botGroup.lookAt(this.camPos.x, this.botGroup.position.y + 1.4, this.camPos.z);
    }

    // Pointer beacon bobbing
    if (this.pointerBeacon && this.pointerBeacon.visible && this.activePointerAnchor) {
      const base = this.pointerAnchors[this.activePointerAnchor];
      if (base) {
        this.pointerBeacon.position.set(base.x, base.y + Math.sin(t * 5) * 0.1, base.z);
        this.pointerBeacon.rotation.y = t * 2.2;
      }
    }

    // Roulette wheel & ball animation
    if (this.rouletteSpinState) {
      const s = this.rouletteSpinState;
      s.elapsed += dt;
      const p = Math.min(1, s.elapsed / s.duration);
      const ease = 1 - Math.pow(1 - p, 3.2);
      this.rouletteWheel.rotation.y = THREE.MathUtils.lerp(s.startWheelRot, s.endWheelRot, ease);
      this.rouletteBallPivot.rotation.y = THREE.MathUtils.lerp(s.startBallRot, s.endBallRot, ease);

      // Ball drops inward near end
      const radius = p > 0.65 ? THREE.MathUtils.lerp(0.6, 0.415, (p - 0.65) / 0.35) + Math.abs(Math.sin((p - 0.65) * 27)) * (1 - p) * 0.14 : 0.6;
      this.rouletteBall.position.x = radius;

      const tickBucket = Math.floor(ease * 32);
      if (tickBucket !== s.lastTickIdx && p < 0.94) {
        s.lastTickIdx = tickBucket;
        this.callbacks.onWheelTick?.();
      }

      if (p >= 1) {
        const doneCb = s.onComplete;
        this.rouletteSpinState = null;
        doneCb?.();
      }
    } else if (this.rouletteWheel) {
      this.rouletteWheel.rotation.y += dt * 0.18;
    }

    // Slot machine reels & lever animation
    if (this.slotSpinState) {
      const s = this.slotSpinState;
      s.elapsed += dt;
      if (this.slotLever) {
        const leverPull = s.elapsed < 0.35 ? Math.sin((s.elapsed / 0.35) * Math.PI) * 0.85 : 0;
        this.slotLever.rotation.x = leverPull;
      }
      let allDone = true;
      this.slotReels.forEach((reel, i) => {
        const p = Math.min(1, s.elapsed / s.durations[i]);
        if (p < 1) allDone = false;
        const ease = 1 - Math.pow(1 - p, 3);
        reel.rotation.x = THREE.MathUtils.lerp(s.startRots[i], s.endRots[i], ease);
      });
      if (allDone && !s.done) {
        s.done = true;
        const cb = s.onComplete;
        this.slotSpinState = null;
        cb?.();
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
