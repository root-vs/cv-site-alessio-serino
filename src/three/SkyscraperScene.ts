import * as THREE from 'three';
import { FLOORS, type ChapterId, type StageSide } from '../data/riskChronicleData';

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

  private floorBays: FloorBay[] = [];
  private verticalStreaks: VerticalStreak[] = [];
  private streakMat!: THREE.MeshBasicMaterial;
  private dustPoints: THREE.Points | null = null;
  private dustMat: THREE.PointsMaterial | null = null;
  private dustPosAttr: THREE.BufferAttribute | null = null;
  private dustMeta = new Float32Array(0);
  private dustCount = 220;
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
  private smoothedProgress = 0;
  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerCurrent = new THREE.Vector2(0, 0);
  private themeLightWeight = 0;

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

    this.buildPhotorealisticFloorBays();
    this.buildVerticalParallaxStreaks();
    this.buildAtmosphericDust();
    this.updateBayScales();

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

  private buildPhotorealisticFloorBays() {
    const loader = new THREE.TextureLoader();
    const planeGeom = this.trackGeom(new THREE.PlaneGeometry(1, 1));
    const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    FLOORS.forEach((floor) => {
      // PT (floorIndex 0) sits above P1 (0) at +FLOOR_SPACING + 0.65 aligned to upward street pitch.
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
      mesh.position.set(0, floorY, -1.6 - floor.floorIndex * 0.02);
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

  private buildVerticalParallaxStreaks() {
    // Sleek vertical-only architectural glass motion lines that appear ONLY while rapidly scrolling
    // between floors to amplify the fast elevator ascent/descent parallax without horizontal clutter.
    const streakGeom = this.trackGeom(new THREE.PlaneGeometry(0.022, 2.8));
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
      mesh.position.set(x, baseY, 0.35);
      mesh.visible = false;
      this.scene.add(mesh);
      this.verticalStreaks.push({
        mesh,
        baseY,
        speedMul: 1 + (idx % 3) * 0.45,
      });
    });
  }

  private createDustSpriteTexture(): THREE.CanvasTexture {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const half = size / 2;
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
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

  private buildAtmosphericDust() {
    const count = this.dustCount;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    // Per-particle metadata: [baseX, baseY, baseZ, phase, driftSpeedY, swayAmp]
    this.dustMeta = new Float32Array(count * 6);

    const palette = [
      new THREE.Color('#f8fafc'), // pearl white
      new THREE.Color('#bae6fd'), // crisp sky
      new THREE.Color('#fde68a'), // soft champagne
    ];

    const initialCenterY = FLOOR_SPACING + 0.65;
    for (let i = 0; i < count; i++) {
      // Deterministic quasi-random distribution so every session feels balanced
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 7.89) * 19532.1234;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const r4 = ((i * 0.6180339887) % 1);

      const baseX = (r1 - 0.5) * 13.6;
      const baseY = r2 * 15;
      const baseZ = -1.0 + r3 * 5.4;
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

    const spriteTex = this.createDustSpriteTexture();
    this.dustMat = this.trackMat(
      new THREE.PointsMaterial({
        size: 0.085,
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

  private updateBayScales() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const viewAspect = width / Math.max(1, height);

    // Camera Z = 7.5, backdrop Z = -1.6 -> exact distance = 9.1 units.
    // Tight 1.09x bleed preserves native 1:1 photo sharpness and original aspect ratio while allowing subtle 3D parallax.
    const dist = 9.1;
    const vFovRad = THREE.MathUtils.degToRad(45);
    const visHeight = 2 * Math.tan(vFovRad / 2) * dist * 1.09;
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

    const targetThemeW = this.state.isDark ? 0 : 1;
    this.themeLightWeight = THREE.MathUtils.damp(this.themeLightWeight, targetThemeW, 6, dt);
    (this.scene.background as THREE.Color).lerpColors(
      this.darkBg,
      this.lightBg,
      this.themeLightWeight
    );

    // Responsive elevator ascent/descent tracking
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

    // Smooth pointer 3D parallax (clamped cleanly inside the 1.09x bleed)
    this.pointerCurrent.x = THREE.MathUtils.damp(this.pointerCurrent.x, this.pointerTarget.x, 4.5, dt);
    this.pointerCurrent.y = THREE.MathUtils.damp(this.pointerCurrent.y, this.pointerTarget.y, 4.5, dt);

    const sideShift =
      this.state.stageSide === 'right' ? -0.28 : this.state.stageSide === 'left' ? 0.28 : 0;

    // Subtle kinetic FOV breathing during fast scroll / dive
    const velocityMag = Math.min(1, Math.abs(scrollVelocity) * 1.4);
    const diveBoost = activeFloat < 1.0 ? Math.sin(activeFloat * Math.PI) * 1.6 : 0;
    const targetFov = 45 + (velocityMag * 2.4 + diveBoost) * motion;
    if (Math.abs(this.camera.fov - targetFov) > 0.015) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.set(
      sideShift + this.pointerCurrent.x * 0.22 * motion,
      currentY - this.pointerCurrent.y * 0.14 * motion,
      camZ
    );
    this.camera.lookAt(
      sideShift * 0.35,
      currentY + lookPitchY,
      -1.6
    );
    this.camera.rotation.z += -this.pointerCurrent.x * 0.005 * motion;

    // Fast vertical parallax elevator streaks visible ONLY while traveling between floors
    const streakAlpha = THREE.MathUtils.clamp((velocityMag - 0.04) * 0.34, 0, 0.28) * motion;
    this.streakMat.color.set(this.state.isDark ? '#38bdf8' : '#0369a1');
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

    // Subtle, slow-moving 3D atmospheric dust suspended across shaft depth planes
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

    // Crisp native photo bays with subtle matte attenuation and clean PT/P2 overlap guard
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
