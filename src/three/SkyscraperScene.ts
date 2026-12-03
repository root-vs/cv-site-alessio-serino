import * as THREE from 'three';
import { FLOORS, type ChapterId, type StageSide } from '../data/riskChronicleData';
import { drawFinancialGlassPanel } from './financialGlassPanel';

import imgStreetUpward from '../assets/images/skyscraper_upward_view_1795886473116.jpg';
import imgStudyFloor from '../assets/images/financial_study_floor_1795886474626.jpg';
import imgMunicipalFloor from '../assets/images/municipal_archive_floor_1795886492787.jpg';
import imgAuditFloor from '../assets/images/audit_boardroom_floor_1795886475588.jpg';
import imgRiskFloor from '../assets/images/risk_command_floor_1795886492364.jpg';
import imgZenithPenthouse from '../assets/images/zenith_penthouse_boardroom_1795886475210.jpg';
import imgRooftopTerrace from '../assets/images/skyline_rooftop_terrace_1795886476106.jpg';

const FLOOR_IMAGES: Record<ChapterId, string> = {
  home: imgStreetUpward,
  formazione: imgStudyFloor,
  montemiletto: imgMunicipalFloor,
  ey: imgAuditFloor,
  profilo: imgRiskFloor,
  zenith: imgZenithPenthouse,
  contatti: imgRooftopTerrace,
};

export const FLOOR_SPACING = 11.4;

export interface SkyscraperSceneState {
  activeChapter: ChapterId;
  stageSide: StageSide;
  scrollProgress: number;
  isDark: boolean;
}

export interface SkyscraperSceneCallbacks {
  onContextLost: (lost: boolean) => void;
}

interface FloorBay {
  floorIndex: number;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  tex: THREE.Texture | null;
  aspectRatio: number;
}

interface VerticalStreak {
  mesh: THREE.Mesh;
  baseY: number;
  speedMul: number;
}

function isRendererSoftware(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const rendererStr = String(gl.getParameter(gl.RENDERER) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

export class SkyscraperScene {
  private container: HTMLElement;
  private callbacks: SkyscraperSceneCallbacks;
  private isSoftwareGl: boolean;
  private prefersReducedMotion: boolean;
  private disposed = false;
  private rafId = 0;
  private syncTimerId = 0;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;

  // Multi-plane architectural parallax: distant skyline + interior bays + glass edge framing
  private skylinePlane: THREE.Mesh | null = null;
  private skylineMat: THREE.MeshBasicMaterial | null = null;
  private floorBays: FloorBay[] = [];
  private leftGlassFrame: THREE.LineSegments | null = null;
  private rightGlassFrame: THREE.LineSegments | null = null;
  private glassFrameMat: THREE.LineBasicMaterial | null = null;
  private verticalStreaks: VerticalStreak[] = [];
  private streakMat!: THREE.MeshBasicMaterial;

  // Architectural Etched-Glass Financial Panel integrated into open showcase side
  private financeCanvas: HTMLCanvasElement | null = null;
  private financeCtx: CanvasRenderingContext2D | null = null;
  private financeTex: THREE.CanvasTexture | null = null;
  private financeMesh: THREE.Mesh | null = null;
  private financeMat: THREE.MeshBasicMaterial | null = null;
  private lastFinanceDrawAt = 0;
  private financeXCurrent = 2.35;

  // Subtle ambient dust particles across Z depth planes
  private dustPoints: THREE.Points | null = null;
  private dustMat: THREE.PointsMaterial | null = null;
  private dustPosAttr: THREE.BufferAttribute | null = null;
  private dustMeta = new Float32Array(0);
  private readonly dustCount = 220;
  private dustElapsed = 0;

  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];
  private disposableTextures: THREE.Texture[] = [];

  private state: SkyscraperSceneState = {
    activeChapter: 'home',
    stageSide: 'right',
    scrollProgress: 0,
    isDark: true,
  };

  private lastFrameTimeMs = performance.now();
  private ambientElapsed = 0;
  private smoothedProgress = 0;
  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerCurrent = new THREE.Vector2(0, 0);
  private themeLightWeight = 0;
  private currentFloorAccent = new THREE.Color('#f5c451');
  private targetFloorAccent = new THREE.Color('#f5c451');

  private readonly darkBg = new THREE.Color('#0b101b');
  private readonly lightBg = new THREE.Color('#eef1f6');
  private readonly dustDarkTint = new THREE.Color('#f8fafc');
  private readonly dustLightTint = new THREE.Color('#334155');

  constructor(container: HTMLElement, callbacks: SkyscraperSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = this.darkBg.clone();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, FLOOR_SPACING + 0.65, 7.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.isSoftwareGl = isRendererSoftware(this.renderer.getContext());
    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    const spriteTex = this.createRadialSpriteTexture();

    this.buildSkylineHorizonPlane();
    this.buildPhotorealisticFloorBays();
    this.buildForegroundShaftHairlines();
    this.buildVerticalParallaxStreaks();
    this.buildAtmosphericDust(spriteTex);
    this.buildFinancialGlassPanel();
    this.updateBayScales();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);

    this.tick();
  }

  private trackGeom<T extends THREE.BufferGeometry>(g: T): T {
    this.disposableGeometries.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.disposableMaterials.push(m);
    return m;
  }

  private createRadialSpriteTexture(): THREE.CanvasTexture {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const half = size / 2;
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.65)');
      grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.14)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    this.disposableTextures.push(texture);
    return texture;
  }

  private buildSkylineHorizonPlane() {
    const w = 1024;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#090e1a');
      skyGrad.addColorStop(0.55, '#131d33');
      skyGrad.addColorStop(1, '#0b101b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const towers = 28;
      for (let t = 0; t < towers; t++) {
        const s = Math.sin(t * 91.7) * 43758.5453;
        const r = s - Math.floor(s);
        const tw = 24 + Math.floor(r * 38);
        const th = 120 + Math.floor(((t * 0.618) % 1) * 260);
        const tx = Math.floor((t / towers) * w);
        const ty = h - th;

        ctx.fillStyle = 'rgba(11, 16, 27, 0.92)';
        ctx.fillRect(tx, ty, tw, th);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx, ty, tw, th);

        const cols = Math.max(2, Math.floor((tw - 6) / 6));
        const rows = Math.max(4, Math.floor((th - 12) / 9));
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const hsh = Math.sin((t * 17 + row * 13 + col * 7) * 12.9898) * 43758.5453;
            const winRnd = hsh - Math.floor(hsh);
            if (winRnd > 0.68) {
              ctx.fillStyle =
                winRnd > 0.9
                  ? 'rgba(245, 196, 81, 0.48)'
                  : 'rgba(56, 189, 248, 0.28)';
              ctx.fillRect(tx + 4 + col * 6, ty + 6 + row * 9, 3, 4);
            }
          }
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.disposableTextures.push(tex);

    const geom = this.trackGeom(new THREE.PlaneGeometry(28, 14));
    this.skylineMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: tex,
        color: '#ffffff',
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    this.skylinePlane = new THREE.Mesh(geom, this.skylineMat);
    this.skylinePlane.position.set(0, FLOOR_SPACING + 0.65, -4.4);
    this.skylinePlane.renderOrder = -20;
    this.scene.add(this.skylinePlane);
  }

  private buildPhotorealisticFloorBays() {
    const loader = new THREE.TextureLoader();
    const planeGeom = this.trackGeom(new THREE.PlaneGeometry(1, 1));
    const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    FLOORS.forEach((floor) => {
      const floorY =
        floor.floorIndex === 0
          ? FLOOR_SPACING + 0.65
          : (floor.floorIndex - 1) * FLOOR_SPACING;

      const mat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: floor.floorIndex === 0 ? 0.64 : 0,
          depthWrite: false,
        })
      );

      const mesh = new THREE.Mesh(planeGeom, mat);
      mesh.position.set(0, floorY, -1.75 - floor.floorIndex * 0.02);
      mesh.renderOrder = -floor.floorIndex;
      mesh.visible = floor.floorIndex === 0;
      this.scene.add(mesh);

      const bay: FloorBay = {
        floorIndex: floor.floorIndex,
        mesh,
        mat,
        tex: null,
        aspectRatio: 16 / 9,
      };
      this.floorBays.push(bay);

      loader.load(FLOOR_IMAGES[floor.id], (texture) => {
        if (this.disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.anisotropy = maxAnisotropy;
        this.disposableTextures.push(texture);
        bay.tex = texture;
        bay.mat.map = texture;
        bay.mat.needsUpdate = true;
        if (texture.image && texture.image.width && texture.image.height) {
          bay.aspectRatio = texture.image.width / texture.image.height;
        }
        this.updateBayScales();
      });
    });
  }

  private buildForegroundShaftHairlines() {
    const h = 84;
    const pts = new Float32Array([
      0, -h * 0.5, 0, 0, h * 0.5, 0,
      0.16, -h * 0.5, -0.35, 0.16, h * 0.5, -0.35,
    ]);
    const geom = this.trackGeom(new THREE.BufferGeometry());
    geom.setAttribute('position', new THREE.BufferAttribute(pts, 3));

    this.glassFrameMat = this.trackMat(
      new THREE.LineBasicMaterial({
        color: '#94a3b8',
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      })
    );

    this.leftGlassFrame = new THREE.LineSegments(geom, this.glassFrameMat);
    this.leftGlassFrame.position.set(-5.6, 28, 1.35);
    this.scene.add(this.leftGlassFrame);

    this.rightGlassFrame = new THREE.LineSegments(geom, this.glassFrameMat);
    this.rightGlassFrame.scale.x = -1;
    this.rightGlassFrame.position.set(5.6, 28, 1.35);
    this.scene.add(this.rightGlassFrame);
  }

  private buildVerticalParallaxStreaks() {
    const streakGeom = this.trackGeom(new THREE.PlaneGeometry(0.02, 2.8));
    this.streakMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );

    const xOffsets = [-4.9, -3.6, -2.4, 2.4, 3.6, 4.9, -4.2, 4.2];
    xOffsets.forEach((x, idx) => {
      const mesh = new THREE.Mesh(streakGeom, this.streakMat);
      const baseY = (idx - 4) * 2.1;
      mesh.position.set(x, baseY, 0.45);
      mesh.visible = false;
      this.scene.add(mesh);
      this.verticalStreaks.push({
        mesh,
        baseY,
        speedMul: 1 + (idx % 3) * 0.45,
      });
    });
  }

  private buildAtmosphericDust(spriteTex: THREE.CanvasTexture) {
    const count = this.dustCount;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.dustMeta = new Float32Array(count * 6);

    const palette = [
      new THREE.Color('#f8fafc'),
      new THREE.Color('#bae6fd'),
      new THREE.Color('#fde68a'),
    ];

    const initialCenterY = FLOOR_SPACING + 0.65;
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 7.89) * 19532.1234;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const r4 = (i * 0.6180339887) % 1;

      const baseX = (r1 - 0.5) * 13.6;
      const baseY = r2 * 15;
      const baseZ = -1.0 + r3 * 5.0;
      const phase = r4 * Math.PI * 2;
      const driftSpeedY = 0.05 + r1 * 0.13;
      const swayAmp = 0.08 + r2 * 0.14;

      const mIdx = i * 6;
      this.dustMeta[mIdx] = baseX;
      this.dustMeta[mIdx + 1] = baseY;
      this.dustMeta[mIdx + 2] = baseZ;
      this.dustMeta[mIdx + 3] = phase;
      this.dustMeta[mIdx + 4] = driftSpeedY;
      this.dustMeta[mIdx + 5] = swayAmp;

      const pIdx = i * 3;
      positions[pIdx] = baseX;
      positions[pIdx + 1] = initialCenterY + (baseY - 7.5);
      positions[pIdx + 2] = baseZ;

      const tint = i % 5 === 0 ? palette[2] : i % 3 === 0 ? palette[1] : palette[0];
      const lum = 0.72 + r3 * 0.28;
      colors[pIdx] = tint.r * lum;
      colors[pIdx + 1] = tint.g * lum;
      colors[pIdx + 2] = tint.b * lum;
    }

    const geom = this.trackGeom(new THREE.BufferGeometry());
    this.dustPosAttr = new THREE.BufferAttribute(positions, 3);
    geom.setAttribute('position', this.dustPosAttr);
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.dustMat = this.trackMat(
      new THREE.PointsMaterial({
        size: 0.082,
        sizeAttenuation: true,
        map: spriteTex,
        transparent: true,
        opacity: 0.24,
        vertexColors: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })
    );

    this.dustPoints = new THREE.Points(geom, this.dustMat);
    this.dustPoints.renderOrder = 2;
    this.dustPoints.frustumCulled = false;
    this.scene.add(this.dustPoints);
  }

  private buildFinancialGlassPanel() {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 580;
    this.financeCanvas = canvas;
    this.financeCtx = canvas.getContext('2d');

    if (this.financeCtx) {
      drawFinancialGlassPanel(this.financeCtx, canvas.width, canvas.height, {
        floorIndex: 0,
        isDark: true,
        accentHex: '#f5c451',
        timeSec: 0,
      });
    }

    this.financeTex = new THREE.CanvasTexture(canvas);
    this.financeTex.colorSpace = THREE.SRGBColorSpace;
    this.financeTex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.disposableTextures.push(this.financeTex);

    const geom = this.trackGeom(new THREE.PlaneGeometry(3.72, 2.4));
    this.financeMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.financeTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      })
    );

    this.financeMesh = new THREE.Mesh(geom, this.financeMat);
    this.financeMesh.position.set(2.2, FLOOR_SPACING + 0.65, 0.2);
    this.financeMesh.rotation.y = -0.15;
    this.financeMesh.renderOrder = 3;
    this.scene.add(this.financeMesh);
  }

  private updateBayScales() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const viewAspect = width / Math.max(1, height);

    const dist = 9.25;
    const vFovRad = THREE.MathUtils.degToRad(45);
    const visHeight = 2 * Math.tan(vFovRad / 2) * dist * 1.12;
    const visWidth = visHeight * viewAspect;

    this.floorBays.forEach((bay) => {
      const imgAspect = bay.aspectRatio;
      let scaleW: number;
      let scaleH: number;
      if (visWidth / visHeight > imgAspect) {
        scaleW = visWidth;
        scaleH = visWidth / imgAspect;
      } else {
        scaleH = visHeight;
        scaleW = visHeight * imgAspect;
      }
      bay.mesh.scale.set(scaleW, scaleH, 1);
    });
  }

  public updateState(next: Partial<SkyscraperSceneState>) {
    Object.assign(this.state, next);
    this.lastFinanceDrawAt = 0; // immediate canvas refresh when floor or theme changes
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height);
    this.updateBayScales();
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.disposed || this.prefersReducedMotion) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    this.pointerTarget.set(nx, ny);
  };

  private afterDraw(nextFrame: () => void) {
    if (this.disposed) return;
    if (!this.isSoftwareGl) {
      this.rafId = requestAnimationFrame(nextFrame);
      return;
    }
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      if (sync && gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) {
        this.syncTimerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.syncTimerId = window.setTimeout(nextFrame, 80);
      }
    };
    this.syncTimerId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min(Math.max(0.001, (now - this.lastFrameTimeMs) / 1000), 0.05);
    this.lastFrameTimeMs = now;
    const motion = this.prefersReducedMotion ? 0 : 1;
    this.ambientElapsed += dt * motion;

    const targetThemeW = this.state.isDark ? 0 : 1;
    this.themeLightWeight = THREE.MathUtils.damp(this.themeLightWeight, targetThemeW, 6, dt);
    (this.scene.background as THREE.Color).lerpColors(
      this.darkBg,
      this.lightBg,
      this.themeLightWeight
    );

    const activeFloorDef = FLOORS.find((f) => f.id === this.state.activeChapter) || FLOORS[0];
    this.targetFloorAccent.set(
      this.state.isDark ? activeFloorDef.accentDark : activeFloorDef.accentLight
    );
    this.currentFloorAccent.lerp(this.targetFloorAccent, Math.min(1, dt * 4.5));

    // Smooth vertical skyscraper elevator travel
    const prevProgress = this.smoothedProgress;
    this.smoothedProgress = THREE.MathUtils.damp(
      this.smoothedProgress,
      this.state.scrollProgress,
      2.55,
      dt
    );
    const scrollVelocity = dt > 0.0001 ? (this.smoothedProgress - prevProgress) / dt : 0;

    const floorCount = FLOORS.length - 1;
    const activeFloat = this.smoothedProgress * floorCount;

    let currentY: number;
    let camZ: number;
    let lookPitchY: number;

    if (activeFloat <= 1.0) {
      const t = activeFloat;
      const entryDive = Math.sin(t * Math.PI);
      currentY = THREE.MathUtils.lerp(FLOOR_SPACING + 0.65, 0, t);
      camZ = 7.5 - entryDive * 0.45 * motion;
      lookPitchY = THREE.MathUtils.lerp(0.65, 0, t) - entryDive * 0.55 * motion;
    } else {
      const climbT = activeFloat - 1.0;
      currentY = climbT * FLOOR_SPACING;
      camZ = 7.5 - Math.sin(climbT * Math.PI) * 0.14 * motion;
      lookPitchY = 0;
    }

    // Continuous 3D parallax (cursor room-pan + calm stationary cabin breathing)
    this.pointerCurrent.x = THREE.MathUtils.damp(this.pointerCurrent.x, this.pointerTarget.x, 4.5, dt);
    this.pointerCurrent.y = THREE.MathUtils.damp(this.pointerCurrent.y, this.pointerTarget.y, 4.5, dt);

    const idleBreathX = Math.sin(this.ambientElapsed * 0.36) * 0.05 * motion;
    const idleBreathY = Math.cos(this.ambientElapsed * 0.27) * 0.035 * motion;

    const sideShift =
      this.state.stageSide === 'right' ? -0.28 : this.state.stageSide === 'left' ? 0.28 : 0;

    const velocityMag = Math.min(1, Math.abs(scrollVelocity) * 1.4);
    const diveBoost = activeFloat < 1.0 ? Math.sin(activeFloat * Math.PI) * 1.6 : 0;
    const targetFov = 45 + (velocityMag * 2.4 + diveBoost) * motion;
    if (Math.abs(this.camera.fov - targetFov) > 0.015) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    const camX = sideShift + this.pointerCurrent.x * 0.28 * motion + idleBreathX;
    const camY = currentY - this.pointerCurrent.y * 0.18 * motion + idleBreathY;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(sideShift * 0.35, currentY + lookPitchY, -1.75);
    this.camera.rotation.z += -this.pointerCurrent.x * 0.005 * motion;

    // Distant skyline parallax horizon
    if (this.skylinePlane && this.skylineMat) {
      this.skylinePlane.position.y = currentY * 0.5 + FLOOR_SPACING * 0.4;
      this.skylinePlane.position.x = -this.pointerCurrent.x * 0.25 * motion;
      this.skylineMat.opacity = THREE.MathUtils.lerp(0.42, 0.14, this.themeLightWeight);
    }

    if (this.glassFrameMat) {
      this.glassFrameMat.opacity =
        THREE.MathUtils.lerp(0.16, 0.12, this.themeLightWeight) + velocityMag * 0.18;
    }

    // Fast vertical elevator speed streaks while transitioning between floors
    const streakAlpha = THREE.MathUtils.clamp((velocityMag - 0.04) * 0.34, 0, 0.28) * motion;
    this.streakMat.color.copy(this.currentFloorAccent);
    this.streakMat.opacity = streakAlpha;
    const showStreaks = streakAlpha > 0.01;
    this.verticalStreaks.forEach((st) => {
      st.mesh.visible = showStreaks;
      if (showStreaks) {
        const travel = -this.smoothedProgress * 56 * st.speedMul;
        const wrappedOffset = ((((st.baseY + travel) % 14) + 14) % 14) - 7;
        st.mesh.position.y = currentY + wrappedOffset;
        st.mesh.scale.y = 0.7 + velocityMag * 1.3;
      }
    });

    // Architectural Etched-Glass Financial Display on the open desktop showcase side
    this.updateFinancialGlassPanel(dt, now, currentY, velocityMag, activeFloorDef);

    // Subtle 3D atmospheric dust across Z depth planes
    if (this.dustPosAttr && this.dustMat) {
      this.dustElapsed += dt * motion;
      const posArr = this.dustPosAttr.array as Float32Array;
      const spanY = 15;
      const halfSpanY = 7.5;

      for (let i = 0; i < this.dustCount; i++) {
        const mIdx = i * 6;
        const baseX = this.dustMeta[mIdx];
        const baseY = this.dustMeta[mIdx + 1];
        const baseZ = this.dustMeta[mIdx + 2];
        const phase = this.dustMeta[mIdx + 3];
        const driftSpeedY = this.dustMeta[mIdx + 4];
        const swayAmp = this.dustMeta[mIdx + 5];

        const worldY = baseY + this.dustElapsed * driftSpeedY;
        const relY = ((((worldY - currentY + halfSpanY) % spanY) + spanY) % spanY) - halfSpanY;

        const pIdx = i * 3;
        posArr[pIdx] = baseX + Math.sin(this.dustElapsed * 0.42 + phase) * swayAmp;
        posArr[pIdx + 1] = currentY + relY;
        posArr[pIdx + 2] = baseZ + Math.cos(this.dustElapsed * 0.32 + phase) * 0.08 * motion;
      }
      this.dustPosAttr.needsUpdate = true;

      this.dustMat.color.lerpColors(this.dustDarkTint, this.dustLightTint, this.themeLightWeight);
      const restingOpacity = THREE.MathUtils.lerp(0.24, 0.19, this.themeLightWeight);
      this.dustMat.opacity = restingOpacity + velocityMag * 0.14 * motion;
    }

    // Crisp photorealistic floor bays with clean PT/P2 isolation
    this.floorBays.forEach((bay) => {
      const dist = Math.abs(bay.floorIndex - activeFloat);
      let vis = THREE.MathUtils.clamp(1 - Math.max(0, dist - 0.18) * 0.9, 0, 1);
      if (bay.floorIndex === 0) {
        vis *= 0.72;
        if (activeFloat >= 1.0) vis = 0;
      } else {
        vis *= 0.82;
      }
      if (bay.floorIndex === 2 && activeFloat <= 1.0) vis = 0;

      bay.mesh.visible = vis > 0.005;
      bay.mat.opacity = vis;
    });

    this.renderer.render(this.scene, this.camera);
    this.afterDraw(this.tick);
  };

  private updateFinancialGlassPanel(
    dt: number,
    nowMs: number,
    currentY: number,
    velocityMag: number,
    activeFloorDef: (typeof FLOORS)[number]
  ) {
    if (!this.financeMesh || !this.financeMat) return;

    const width = this.container.clientWidth || window.innerWidth;
    const isDesktop = width >= 1024;

    if (!isDesktop) {
      this.financeMesh.visible = false;
      return;
    }

    const halfVisH = Math.tan(THREE.MathUtils.degToRad(45 * 0.5)) * 7.3;
    const halfVisW = halfVisH * this.camera.aspect;
    const panelScale = THREE.MathUtils.clamp((width - 860) / 500, 0.72, 1.0);
    this.financeMesh.scale.setScalar(panelScale);

    const effectiveSide = this.state.stageSide === 'center' ? 'right' : this.state.stageSide;
    const targetX =
      effectiveSide === 'right'
        ? Math.min(2.15, halfVisW * 0.42)
        : -Math.min(2.35, halfVisW * 0.45);
    const targetRotY = effectiveSide === 'right' ? -0.15 : 0.15;

    this.financeXCurrent = THREE.MathUtils.damp(this.financeXCurrent, targetX, 4.2, dt);
    this.financeMesh.position.set(this.financeXCurrent, currentY + 0.06, 0.2);
    this.financeMesh.rotation.y = THREE.MathUtils.damp(
      this.financeMesh.rotation.y,
      targetRotY,
      4.2,
      dt
    );

    const fadeDuringTravel = THREE.MathUtils.clamp(1 - velocityMag * 1.4, 0, 1);
    this.financeMesh.visible = fadeDuringTravel > 0.02;
    this.financeMat.opacity = fadeDuringTravel * 0.92;

    if (
      this.financeCtx &&
      this.financeCanvas &&
      this.financeTex &&
      nowMs - this.lastFinanceDrawAt > 180
    ) {
      this.lastFinanceDrawAt = nowMs;
      drawFinancialGlassPanel(
        this.financeCtx,
        this.financeCanvas.width,
        this.financeCanvas.height,
        {
          floorIndex: activeFloorDef.floorIndex,
          isDark: this.state.isDark,
          accentHex: this.state.isDark ? activeFloorDef.accentDark : activeFloorDef.accentLight,
          timeSec: this.ambientElapsed,
        }
      );
      this.financeTex.needsUpdate = true;
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.syncTimerId);

    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);

    this.disposableGeometries.forEach((g) => g.dispose());
    this.disposableMaterials.forEach((m) => m.dispose());
    this.disposableTextures.forEach((t) => t.dispose());
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
