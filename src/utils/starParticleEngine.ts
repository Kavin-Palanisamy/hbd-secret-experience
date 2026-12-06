export interface PortraitParticle {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  normX: number; // Normalized [-0.5, 0.5] for responsive resize
  normY: number;
  scatterVx: number;
  scatterVy: number;
  baseRadiusFactor: number;
  size: number;
  baseOpacity: number;
  opacity: number;
  r: number;
  g: number;
  b: number;
  colorString: string;
  twinkleSpeed: number;
  twinklePhase: number;
  movePhase: number;
  arrivalDelay: number;
  isHighlight: boolean;
  isScatterGroup: boolean;
}

export interface AmbientStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
  twinklePhase: number;
  threshold: number;
  colorString: string;
}

export interface StarEngineMetrics {
  particleCount: number;
  portraitWidth: number;
  portraitHeight: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

export function getAdaptiveParticleBudget(viewportW: number, viewportH: number): {
  gridCols: number;
  ambientBudget: number;
} {
  const isSmallScreen = viewportW < 640 || viewportH < 580;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;

  if (isSmallScreen || cores <= 2) {
    return { gridCols: 54, ambientBudget: 180 };
  }
  if (viewportW < 1024 || cores <= 4) {
    return { gridCols: 70, ambientBudget: 260 };
  }
  return { gridCols: 86, ambientBudget: 340 };
}

export class StarParticleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  private dpr: number = 1;
  private portraitDisplayW: number = 320;
  private portraitDisplayH: number = 400;
  private imageAspect: number = 0.8;
  private gridCols: number = 86;
  private gridRows: number = 108;

  private ambientStars: AmbientStar[] = [];
  private portraitParticles: PortraitParticle[] = [];
  private glowSprite: HTMLCanvasElement;

  private shockwaveRadius: number = 0;
  private shockwaveAlpha: number = 0;
  private impactTriggered: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Could not initialize 2D Canvas context');
    }
    this.ctx = context;
    this.glowSprite = this.createGlowSprite();
    this.resize(window.innerWidth, window.innerHeight);
  }

  private createGlowSprite(): HTMLCanvasElement {
    const size = 32;
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const sCtx = sprite.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.28, 'rgba(255, 240, 200, 0.72)');
      grad.addColorStop(0.65, 'rgba(251, 191, 36, 0.16)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, size, size);
    }
    return sprite;
  }

  public resize(viewportW: number, viewportH: number): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(300, viewportW);
    this.height = Math.max(300, viewportH);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.updatePortraitBounds();

    const centerX = this.width / 2;
    const centerY = this.height * 0.48;
    const cellW = this.portraitDisplayW / Math.max(1, this.gridCols);
    const cellH = this.portraitDisplayH / Math.max(1, this.gridRows);
    const baseBubbleRadius = Math.max(cellW, cellH) * 0.68;

    for (let i = 0; i < this.portraitParticles.length; i++) {
      const p = this.portraitParticles[i];
      p.targetX = centerX + p.normX * this.portraitDisplayW;
      p.targetY = centerY + p.normY * this.portraitDisplayH;
      p.size = baseBubbleRadius * p.baseRadiusFactor;
    }

    if (this.ambientStars.length === 0) {
      this.initAmbientStars();
    }
  }

  private updatePortraitBounds(): void {
    const maxW = this.width * (this.width < 640 ? 0.82 : 0.48);
    const maxH = this.height * (this.width < 640 ? 0.58 : 0.66);
    let drawW = maxW;
    let drawH = drawW / this.imageAspect;

    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * this.imageAspect;
    }

    this.portraitDisplayW = Math.max(190, drawW);
    this.portraitDisplayH = Math.max(190, drawH);
  }

  private initAmbientStars(): void {
    const { ambientBudget } = getAdaptiveParticleBudget(this.width, this.height);
    this.ambientStars = [];

    const starTints = [
      '255, 255, 255',
      '253, 230, 138',
      '226, 232, 240',
      '251, 191, 36',
    ];

    for (let i = 0; i < ambientBudget; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 11;
      this.ambientStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 0.7 + Math.random() * 1.9,
        opacity: 0.25 + Math.random() * 0.7,
        twinkleSpeed: 1.5 + Math.random() * 3.5,
        twinklePhase: Math.random() * Math.PI * 2,
        threshold: Math.random(),
        colorString: starTints[i % starTints.length],
      });
    }
  }

  public sampleFromImage(img: HTMLImageElement): StarEngineMetrics {
    const natW = img.naturalWidth || img.width || 400;
    const natH = img.naturalHeight || img.height || 500;
    this.imageAspect = clamp(natW / natH, 0.5, 1.75);
    this.updatePortraitBounds();

    const { gridCols } = getAdaptiveParticleBudget(this.width, this.height);
    this.gridCols = gridCols;
    this.gridRows = clamp(Math.round(gridCols / this.imageAspect), 45, 140);

    // Draw image at exact bubble grid resolution so every single pixel maps cleanly
    const offscreen = document.createElement('canvas');
    offscreen.width = this.gridCols;
    offscreen.height = this.gridRows;
    const oCtx = offscreen.getContext('2d');

    if (!oCtx) {
      return {
        particleCount: 0,
        portraitWidth: this.portraitDisplayW,
        portraitHeight: this.portraitDisplayH,
      };
    }

    oCtx.imageSmoothingEnabled = true;
    oCtx.imageSmoothingQuality = 'high';
    oCtx.drawImage(img, 0, 0, this.gridCols, this.gridRows);
    const imgData = oCtx.getImageData(0, 0, this.gridCols, this.gridRows).data;

    const centerX = this.width / 2;
    const centerY = this.height * 0.48;
    const cellW = this.portraitDisplayW / this.gridCols;
    const cellH = this.portraitDisplayH / this.gridRows;
    // Slight overlap (> 0.5 * cell) ensures bubbles join completely with zero black gaps
    const baseBubbleRadius = Math.max(cellW, cellH) * 0.68;

    const particles: PortraitParticle[] = [];

    for (let row = 0; row < this.gridRows; row++) {
      // Staggered hexagonal row offset for natural organic bubble packing
      const hexOffset = row % 2 === 1 ? 0.42 : 0;

      for (let col = 0; col < this.gridCols; col++) {
        const idx = (row * this.gridCols + col) * 4;
        const rRaw = imgData[idx];
        const gRaw = imgData[idx + 1];
        const bRaw = imgData[idx + 2];
        const aRaw = imgData[idx + 3];

        // Lift pure pitch-black pixels very slightly so dark hair/clothing/shadows
        // render as visible rich dark-toned bubbles rather than empty black holes
        const lum = (0.299 * rRaw + 0.587 * gRaw + 0.114 * bRaw) / 255;
        const r = aRaw < 15 ? 20 : Math.max(16, rRaw);
        const g = aRaw < 15 ? 16 : Math.max(14, gRaw);
        const b = aRaw < 15 ? 28 : Math.max(22, bRaw);

        // Compute edge contrast with right/bottom neighbor for subtle specular sparkle
        const rightIdx = (row * this.gridCols + Math.min(this.gridCols - 1, col + 1)) * 4;
        const downIdx = (Math.min(this.gridRows - 1, row + 1) * this.gridCols + col) * 4;
        const lumR =
          (0.299 * imgData[rightIdx] + 0.587 * imgData[rightIdx + 1] + 0.114 * imgData[rightIdx + 2]) /
          255;
        const lumD =
          (0.299 * imgData[downIdx] + 0.587 * imgData[downIdx + 1] + 0.114 * imgData[downIdx + 2]) /
          255;
        const edge = Math.abs(lum - lumR) + Math.abs(lum - lumD);

        const jitterX = (Math.random() - 0.5) * 0.22;
        const jitterY = (Math.random() - 0.5) * 0.22;
        const normX = (col + 0.5 + hexOffset + jitterX) / this.gridCols - 0.5;
        const normY = (row + 0.5 + jitterY) / this.gridRows - 0.5;

        const targetX = centerX + normX * this.portraitDisplayW;
        const targetY = centerY + normY * this.portraitDisplayH;

        const angle = Math.random() * Math.PI * 2;
        const spawnDist =
          Math.max(this.width, this.height) * (0.35 + Math.random() * 0.62);
        const startX = centerX + Math.cos(angle) * spawnDist;
        const startY = centerY + Math.sin(angle) * spawnDist;

        const outAngle =
          Math.atan2(targetY - centerY, targetX - centerX) + (Math.random() - 0.5) * 0.4;
        const outSpeed = 240 + Math.random() * 620;

        const distRatio = clamp(Math.hypot(normX, normY) / 0.72, 0, 1);
        const baseRadiusFactor = 0.96 + Math.random() * 0.16;
        const isHighlight =
          (edge > 0.28 || lum > 0.84) && (row + col) % 7 === 0;

        particles.push({
          x: startX,
          y: startY,
          startX,
          startY,
          targetX,
          targetY,
          normX,
          normY,
          scatterVx: Math.cos(outAngle) * outSpeed,
          scatterVy: Math.sin(outAngle) * outSpeed,
          baseRadiusFactor,
          size: baseBubbleRadius * baseRadiusFactor,
          baseOpacity: 0.96,
          opacity: 0,
          r,
          g,
          b,
          colorString: `${r},${g},${b}`,
          twinkleSpeed: 1.6 + Math.random() * 2.8,
          twinklePhase: Math.random() * Math.PI * 2,
          movePhase: Math.random() * Math.PI * 2,
          arrivalDelay: distRatio * 0.7 + Math.random() * 0.45,
          isHighlight,
          isScatterGroup: (row * this.gridCols + col) % 5 === 0,
        });
      }
    }

    this.portraitParticles = particles;
    this.resetParticles();

    return {
      particleCount: this.portraitParticles.length,
      portraitWidth: this.portraitDisplayW,
      portraitHeight: this.portraitDisplayH,
    };
  }

  public resetParticles(): void {
    this.shockwaveRadius = 0;
    this.shockwaveAlpha = 0;
    this.impactTriggered = false;
    for (let i = 0; i < this.portraitParticles.length; i++) {
      const p = this.portraitParticles[i];
      p.x = p.startX;
      p.y = p.startY;
      p.opacity = 0;
    }
  }

  public renderFrame(elapsedSec: number, dtSec: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const centerX = w / 2;
    const centerY = h * 0.48;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Pure deep space black fill
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Atmospheric cosmic radial glow behind portrait
    const glowIntensity =
      elapsedSec < 2.6
        ? smoothstep(0.2, 2.6, elapsedSec) * 0.22
        : elapsedSec < 8.0
          ? 0.22 + smoothstep(2.6, 6.2, elapsedSec) * 0.3
          : elapsedSec < 11.2
            ? 0.52 + smoothstep(8.0, 8.6, elapsedSec) * 0.2
            : 0.42;

    const bgGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      10,
      centerX,
      centerY,
      Math.max(w, h) * 0.62
    );
    bgGrad.addColorStop(0, `rgba(251, 191, 36, ${glowIntensity * 0.24})`);
    bgGrad.addColorStop(0.35, `rgba(126, 34, 206, ${glowIntensity * 0.2})`);
    bgGrad.addColorStop(0.7, `rgba(15, 10, 30, ${glowIntensity * 0.24})`);
    bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Camera zoom interpolation during Scene 3 & Scene 4
    let cameraZoom = 1;
    if (elapsedSec >= 8.0) {
      const zProgress = smoothstep(8.0, 12.8, elapsedSec);
      cameraZoom = 1 + zProgress * 0.14;
    }

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-centerX, -centerY);

    // 1. Render Ambient Universe Stars (Awakens progressively in Scene 1)
    const starEmergence = 0.12 + smoothstep(0.0, 2.6, elapsedSec) * 0.88;
    const starSpeedBoost = elapsedSec >= 11.2 ? 2.8 : 1.0;

    for (let i = 0; i < this.ambientStars.length; i++) {
      const s = this.ambientStars[i];
      s.x += s.vx * dtSec * starSpeedBoost;
      s.y += s.vy * dtSec * starSpeedBoost;

      if (s.x < -10) s.x = w + 10;
      if (s.x > w + 10) s.x = -10;
      if (s.y < -10) s.y = h + 10;
      if (s.y > h + 10) s.y = -10;

      if (s.threshold > starEmergence) continue;

      const twinkle = 0.55 + 0.45 * Math.sin(elapsedSec * s.twinkleSpeed + s.twinklePhase);
      const alpha =
        s.opacity *
        twinkle *
        smoothstep(s.threshold - 0.1, s.threshold + 0.15, starEmergence);
      if (alpha <= 0.02) continue;

      ctx.fillStyle = `rgba(${s.colorString},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glowing frame aura behind the joined bubble portrait
    if (elapsedSec >= 4.6 && elapsedSec < 11.8) {
      const haloAlpha =
        elapsedSec < 8.0
          ? smoothstep(4.6, 6.6, elapsedSec) * 0.34
          : (1 - smoothstep(8.2, 11.8, elapsedSec)) * 0.34;
      if (haloAlpha > 0.01) {
        const pHalo = ctx.createRadialGradient(
          centerX,
          centerY,
          this.portraitDisplayW * 0.25,
          centerX,
          centerY,
          Math.max(this.portraitDisplayW, this.portraitDisplayH) * 0.76
        );
        pHalo.addColorStop(0, `rgba(255, 224, 140, ${haloAlpha})`);
        pHalo.addColorStop(0.55, `rgba(251, 191, 36, ${haloAlpha * 0.35})`);
        pHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = pHalo;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // Trigger final explosion shockwave at Scene 4 mark (11.2s)
    if (elapsedSec >= 11.2 && !this.impactTriggered) {
      this.impactTriggered = true;
      this.shockwaveRadius = 20;
      this.shockwaveAlpha = 0.85;
    }

    // 2. Render & Update Portrait Star-Bubbles
    const formationStart = 2.6;
    const isFinalImpact = elapsedSec >= 11.2;

    for (let i = 0; i < this.portraitParticles.length; i++) {
      const p = this.portraitParticles[i];
      let drawRadius = p.size;

      if (elapsedSec < formationStart) {
        // Scene 1: Tiny distant floating stars in deep space before converging
        const introFade = smoothstep(0.6, 2.5, elapsedSec) * 0.16;
        p.x += Math.cos(elapsedSec * 0.6 + p.movePhase) * 8 * dtSec;
        p.y += Math.sin(elapsedSec * 0.6 + p.movePhase) * 8 * dtSec;
        p.opacity = introFade;
        drawRadius = Math.max(1.2, p.size * 0.45);
      } else if (elapsedSec < 8.0) {
        // Scene 2: Stars fly in & expand into joined full-coverage bubbles forming exact image
        const localT = clamp((elapsedSec - (formationStart + p.arrivalDelay)) / 2.7, 0, 1);
        const eased = easeOutCubic(localT);

        const swirlMag = (1 - eased) * 52;
        const swirlX = Math.cos(p.movePhase + elapsedSec * 2.1) * swirlMag;
        const swirlY = Math.sin(p.movePhase + elapsedSec * 2.1) * swirlMag;

        // Keep settled micro-motion super subtle (0.35px) so facial details stay crisp
        const breathMag = eased * 0.35;
        const breathX = Math.sin(elapsedSec * 1.8 + p.movePhase) * breathMag;
        const breathY = Math.cos(elapsedSec * 1.6 + p.twinklePhase) * breathMag;

        p.x = p.startX + (p.targetX - p.startX) * eased + swirlX + breathX;
        p.y = p.startY + (p.targetY - p.startY) * eased + swirlY + breathY;
        p.opacity = 0.2 + 0.78 * smoothstep(0.0, 0.78, localT);

        // Grow from tiny star spark (0.45x) into full seamless bubble (1.0x) as it lands
        drawRadius = p.size * (0.45 + 0.55 * eased);
      } else if (!isFinalImpact) {
        // Scene 3: Mass Title Reveal — outer subset scatters, portrait softly frames title
        if (p.isScatterGroup) {
          p.x += p.scatterVx * 0.38 * dtSec;
          p.y += p.scatterVy * 0.38 * dtSec;
          p.opacity = 0.8 * (1 - smoothstep(8.2, 11.2, elapsedSec));
          drawRadius = p.size * 0.7;
        } else {
          const breathX = Math.sin(elapsedSec * 1.8 + p.movePhase) * 0.6;
          const breathY = Math.cos(elapsedSec * 1.6 + p.twinklePhase) * 0.6;
          p.x = p.targetX + breathX;
          p.y = p.targetY + breathY;
          p.opacity = 0.92 * (1 - smoothstep(8.1, 9.8, elapsedSec) * 0.55);
        }
      } else {
        // Scene 4: Final Impact — explode bubbles radially outward into starlight
        p.x += p.scatterVx * dtSec * 1.35;
        p.y += p.scatterVy * dtSec * 1.35;
        p.opacity = 0.55 * (1 - smoothstep(11.4, 14.0, elapsedSec));
        drawRadius = p.size * 0.65;
      }

      if (p.opacity <= 0.015) continue;

      // Subtle living shimmer (keeps brightness steady so no dark flicker appears)
      const twinkle = 0.9 + 0.1 * Math.sin(elapsedSec * p.twinkleSpeed + p.twinklePhase);
      const drawAlpha = clamp(p.opacity * twinkle, 0, 1);

      ctx.fillStyle = `rgba(${p.colorString},${drawAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, drawRadius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle starlight glint on brightest highlights & contours
      if (p.isHighlight && drawAlpha > 0.38) {
        const haloSize = drawRadius * 3.8;
        ctx.globalAlpha = drawAlpha * 0.42;
        ctx.drawImage(this.glowSprite, p.x - haloSize / 2, p.y - haloSize / 2, haloSize, haloSize);
        ctx.globalAlpha = 1;
      }
    }

    // 3. Expanding Final Impact Shockwave Ring (Scene 4)
    if (this.shockwaveAlpha > 0.01) {
      this.shockwaveRadius += 820 * dtSec;
      this.shockwaveAlpha = Math.max(0, this.shockwaveAlpha - 1.05 * dtSec);

      ctx.strokeStyle = `rgba(253, 224, 130, ${this.shockwaveAlpha.toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, this.shockwaveRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore(); // restore zoom

    // Scene 3 Light Flash at 8.0s
    if (elapsedSec >= 7.98 && elapsedSec <= 8.85) {
      const flash = Math.max(0, 1 - Math.abs(elapsedSec - 8.12) / 0.55);
      if (flash > 0.01) {
        const flashGrad = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          Math.max(w, h) * 0.75
        );
        flashGrad.addColorStop(0, `rgba(255, 250, 225, ${(flash * 0.68).toFixed(3)})`);
        flashGrad.addColorStop(0.45, `rgba(251, 191, 36, ${(flash * 0.24).toFixed(3)})`);
        flashGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, w, h);
      }
    }

    ctx.restore();
  }
}
