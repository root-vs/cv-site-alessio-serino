import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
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
  spandrelAccentMat: THREE.MeshBasicMaterial;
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
  private composer: EffectComposer | null = null;
  private bokehPass: BokehPass | null = null;

  private floorBays: FloorBay[] = [];
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];
  private disposableTextures: THREE.Texture[] = [];

  private shaftGroup: THREE.Group;

  private state: SkyscraperSceneState = {
    activeChapter: 'home',
    stageSide: 'right',
    scrollProgress: 0,
    isDark: true,
  };

  private clock = new THREE.Clock();
  private elapsedTime = 0;
  private smoothedProgress = 0;
  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerCurrent = new THREE.Vector2(0, 0);
  private themeLightWeight = 0;
  private lastChapterId: ChapterId = 'home';
  private arrivalFlash = 0;

  private readonly darkBg = new THREE.Color('#090b10');
  private readonly lightBg = new THREE.Color('#dfe4ec');
  private readonly darkSpandrel = new THREE.Color('#131720');
  private readonly lightSpandrel = new THREE.Color('#cfd6e0');
  private spandrelBodyMat: THREE.MeshBasicMaterial;
  private horizonBeamMat!: THREE.MeshBasicMaterial;
  private horizonBeamMesh!: THREE.Mesh;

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
    this.camera.position.set(0, FLOOR_SPACING, 8.4);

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

    this.spandrelBodyMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: '#131720',
        transparent: true,
        opacity: 0,
      })
    );

    this.shaftGroup = new THREE.Group();
    this.shaftGroup.visible = false;
    this.scene.add(this.shaftGroup);

    this.buildPhotorealisticFloorBays();

    // Subtle architectural horizon sweep beam triggered on floor arrival
    const beamGeom = this.trackGeom(new THREE.PlaneGeometry(36, 0.055));
    this.horizonBeamMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: '#f2ba5c',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    this.horizonBeamMesh = new THREE.Mesh(beamGeom, this.horizonBeamMat);
    this.horizonBeamMesh.position.set(0, FLOOR_SPACING, -1.2);
    this.horizonBeamMesh.visible = false;
    this.scene.add(this.horizonBeamMesh);

    this.updateBayScales();

    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(width, height);
      this.composer.addPass(new RenderPass(this.scene, this.camera));

      this.bokehPass = new BokehPass(this.scene, this.camera, {
        focus: 8.75,
        aperture: 0.00075,
        maxblur: 0.0025,
      });
      this.composer.addPass(this.bokehPass);
      this.composer.addPass(new OutputPass());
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

  private buildPhotorealisticFloorBays() {
    const loader = new THREE.TextureLoader();
    const planeGeom = this.trackGeom(new THREE.PlaneGeometry(1, 1));
    const spandrelGeom = this.trackGeom(new THREE.BoxGeometry(34, 0.16, 0.5));
    const accentStripGeom = this.trackGeom(new THREE.BoxGeometry(34, 0.03, 0.54));

    FLOORS.forEach((floor) => {
      // PT (floorIndex 0) sits above P1 (0) at +FLOOR_SPACING and shifted slightly up to match the upward street pitch.
      const floorY =
        floor.floorIndex === 0
          ? FLOOR_SPACING + 1.05
          : (floor.floorIndex - 1) * FLOOR_SPACING;
      const mat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: floor.floorIndex === 0 ? 0.62 : 0,
          depthWrite: true,
          alphaTest: 0.02,
        })
      );

      const mesh = new THREE.Mesh(planeGeom, mat);
      mesh.position.set(0, floorY, -1.6 - floor.floorIndex * 0.04);
      mesh.renderOrder = -floor.floorIndex;
      mesh.visible = floor.floorIndex === 0;
      this.scene.add(mesh);

      const spandrelAccentMat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: floor.accentDark,
          transparent: true,
          opacity: 0,
        })
      );

      if (floor.floorIndex > 0 && floor.floorIndex < FLOORS.length - 1) {
        const dividerY = (floor.floorIndex - 0.5) * FLOOR_SPACING;
        const spandrel = new THREE.Mesh(spandrelGeom, this.spandrelBodyMat);
        spandrel.position.set(0, dividerY, 0.55);
        this.shaftGroup.add(spandrel);

        const strip = new THREE.Mesh(accentStripGeom, spandrelAccentMat);
        strip.position.set(0, dividerY + 0.3, 0.56);
        this.shaftGroup.add(strip);
      }

      const bay: FloorBay = {
        floorIndex: floor.floorIndex,
        mesh,
        mat,
        tex: null,
        aspectRatio: 16 / 9,
        spandrelAccentMat,
      };
      this.floorBays.push(bay);

      loader.load(FLOOR_IMAGES[floor.id], (texture) => {
        if (this.disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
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

  private updateBayScales() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const viewAspect = width / Math.max(1, height);

    // Worst-case camera distance (Z=8.4) to photo backdrop (Z=-1.6) is 10.0 units.
    // Use 1.68x bleed so upward street pitch (+1.55) + parallax + dive never expose top/bottom gaps.
    const dist = 10.2;
    const vFovRad = THREE.MathUtils.degToRad(45);
    const visHeight = 2 * Math.tan(vFovRad / 2) * dist * 1.68;
    const visWidth = visHeight * viewAspect;

    this.floorBays.forEach((bay) => {
      const imgAspect = bay.aspectRatio;
      // Cover math: pure aspect-ratio preservation with full edge-to-edge coverage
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
    if (next.activeChapter && next.activeChapter !== this.lastChapterId) {
      this.lastChapterId = next.activeChapter;
      this.arrivalFlash = 1;
    }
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
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(width, height);
    }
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
    this.elapsedTime += dt;
    const motion = this.prefersReducedMotion ? 0 : 1;

    const targetThemeW = this.state.isDark ? 0 : 1;
    this.themeLightWeight = THREE.MathUtils.damp(this.themeLightWeight, targetThemeW, 6, dt);
    (this.scene.background as THREE.Color).lerpColors(
      this.darkBg,
      this.lightBg,
      this.themeLightWeight
    );
    this.spandrelBodyMat.color.lerpColors(
      this.darkSpandrel,
      this.lightSpandrel,
      this.themeLightWeight
    );

    // Smooth camera choreography:
    // 0 -> 1 (Home -> Formazione): Enter forward & downward from street level into Section 1!
    // 1 -> 6 (Formazione -> Terrazza): Ride elevator continuously UP floor-by-floor.
    const prevProgress = this.smoothedProgress;
    this.smoothedProgress = THREE.MathUtils.damp(
      this.smoothedProgress,
      this.state.scrollProgress,
      5.5,
      dt
    );
    const scrollVelocity = dt > 0.0001 ? (this.smoothedProgress - prevProgress) / dt : 0;

    const floorCount = FLOORS.length - 1;
    const activeFloat = this.smoothedProgress * floorCount;

    let currentY: number;
    let camZ: number;
    let lookPitchY: number;

    if (activeFloat <= 1.0) {
      const t = activeFloat; // 0 (PT street looking up) -> 1 (P1 inside Section 1)
      const entryDive = Math.sin(t * Math.PI);
      currentY = THREE.MathUtils.lerp(FLOOR_SPACING, 0, t);
      camZ = THREE.MathUtils.lerp(8.4, 7.15, t) - entryDive * 0.85 * motion;
      lookPitchY = THREE.MathUtils.lerp(1.55, 0, t) - entryDive * 0.95 * motion;
    } else {
      const climbT = activeFloat - 1.0;
      currentY = climbT * FLOOR_SPACING;
      camZ = 7.15 - Math.sin(climbT * Math.PI) * 0.16 * motion;
      lookPitchY = 0;
    }

    // Smooth pointer 3D parallax
    this.pointerCurrent.x = THREE.MathUtils.damp(this.pointerCurrent.x, this.pointerTarget.x, 4, dt);
    this.pointerCurrent.y = THREE.MathUtils.damp(this.pointerCurrent.y, this.pointerTarget.y, 4, dt);

    // Gentle framing shift so the focal architectural interior leans slightly opposite to text side
    const sideShift =
      this.state.stageSide === 'right' ? -0.45 : this.state.stageSide === 'left' ? 0.45 : 0;

    // Kinetic FOV breathing during fast scroll / PT->P1 dive + subtle architectural roll sway
    const velocityMag = Math.min(1, Math.abs(scrollVelocity) * 1.45);
    const diveBoost = activeFloat < 1.0 ? Math.sin(activeFloat * Math.PI) * 2.1 : 0;
    const targetFov = 45 + (velocityMag * 2.8 + diveBoost) * motion;
    if (Math.abs(this.camera.fov - targetFov) > 0.015) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.set(
      sideShift + this.pointerCurrent.x * 0.35 * motion,
      currentY - this.pointerCurrent.y * 0.22 * motion,
      camZ
    );
    this.camera.lookAt(
      sideShift * 0.35,
      currentY + lookPitchY,
      -1.6
    );
    this.camera.rotation.z += -this.pointerCurrent.x * 0.008 * motion;

    // Horizon light sweep on floor arrival
    this.arrivalFlash = THREE.MathUtils.damp(this.arrivalFlash, 0, 3.2, dt);
    const activeFloorObj = FLOORS.find((f) => f.id === this.state.activeChapter) || FLOORS[0];
    const activeHex = this.state.isDark ? activeFloorObj.accentDark : activeFloorObj.accentLight;
    if (this.arrivalFlash > 0.02 && motion > 0) {
      this.horizonBeamMesh.visible = true;
      this.horizonBeamMesh.position.y = currentY + lookPitchY * 0.35 + (1 - this.arrivalFlash) * 1.1;
      this.horizonBeamMesh.scale.y = 0.8 + (1 - this.arrivalFlash) * 1.8;
      this.horizonBeamMat.color.set(activeHex);
      this.horizonBeamMat.opacity = this.arrivalFlash * 0.24;
    } else {
      this.horizonBeamMesh.visible = false;
      this.horizonBeamMat.opacity = 0;
    }

    // Keep Home completely free of horizontal spandrel bars; fade subtle floor seams in cleanly inside P1..TR
    const shaftFade = THREE.MathUtils.clamp((activeFloat - 1.15) / 0.35, 0, 1);
    this.shaftGroup.visible = shaftFade > 0.01;
    this.spandrelBodyMat.opacity = shaftFade * 0.72;

    // Refined matte-attenuated background visibility (0.62 on Home, 0.72 on interior floors)
    this.floorBays.forEach((bay) => {
      const dist = Math.abs(bay.floorIndex - activeFloat);
      let vis = THREE.MathUtils.clamp(1 - Math.max(0, dist - 0.18) * 0.85, 0, 1);
      if (bay.floorIndex === 0) {
        vis *= 0.62;
        if (activeFloat >= 1.0) vis = 0;
      } else {
        vis *= 0.72;
      }
      if (bay.floorIndex === 2 && activeFloat <= 1.0) vis = 0;

      bay.mesh.visible = vis > 0.005;
      bay.mat.opacity = vis;
      const currentAccent = this.state.isDark
        ? FLOORS[bay.floorIndex].accentDark
        : FLOORS[bay.floorIndex].accentLight;
      bay.spandrelAccentMat.color.set(currentAccent);
      bay.spandrelAccentMat.opacity = shaftFade * (0.35 + vis * 0.45);
    });

    // Dynamic Depth-of-Field keeping the background sharp when resting and softening slightly during scroll motion
    if (this.bokehPass && this.composer) {
      const altitudeRatio = this.smoothedProgress;
      const betweenFloors = Math.abs(Math.sin(activeFloat * Math.PI));
      const speedPulse = Math.min(1, Math.abs(scrollVelocity) * 1.15) * motion;
      const baseFocus = THREE.MathUtils.lerp(8.85, 9.0, altitudeRatio);
      const dynamicFocus = baseFocus - (betweenFloors * 0.22 + speedPulse * 0.32);
      const dynamicAperture = 0.0002 + betweenFloors * 0.00045 + speedPulse * 0.00075;
      const dynamicMaxBlur = 0.0006 + betweenFloors * 0.0014 + speedPulse * 0.002;

      const uniforms = this.bokehPass.materialBokeh.uniforms;
      uniforms.focus.value = dynamicFocus;
      uniforms.aperture.value = dynamicAperture;
      uniforms.maxblur.value = dynamicMaxBlur;

      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    this.afterDraw(this.tick);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.syncTimerId);

    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);

    this.bokehPass?.dispose();
    this.composer?.dispose();
    this.disposableGeometries.forEach((g) => g.dispose());
    this.disposableMaterials.forEach((m) => m.dispose());
    this.disposableTextures.forEach((t) => t.dispose());
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
