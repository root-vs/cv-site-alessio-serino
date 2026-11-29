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

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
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
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];
  private disposableTextures: THREE.Texture[] = [];

  private state: SkyscraperSceneState = {
    activeChapter: 'home',
    stageSide: 'right',
    scrollProgress: 0,
    isDark: true,
  };

  private clock = new THREE.Clock();
  private smoothedProgress = 0;
  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerCurrent = new THREE.Vector2(0, 0);
  private themeLightWeight = 0;

  private readonly darkBg = new THREE.Color('#0b101b');
  private readonly lightBg = new THREE.Color('#eef1f6');

  constructor(container: HTMLElement, callbacks: SkyscraperSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = this.darkBg.clone();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, FLOOR_SPACING + 0.65, 7.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.buildPhotorealisticFloorBays();
    this.buildVerticalParallaxStreaks();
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

    const dt = Math.min(this.clock.getDelta(), 0.05);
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
      3.8,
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
