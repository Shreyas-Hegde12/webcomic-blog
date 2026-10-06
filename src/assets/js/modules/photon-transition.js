/**
 * PhotonTransition – Lightweight WebGL circular mask transition
 * with chromatic aberration & refraction distortion.
 *
 * Supports up to TWO simultaneous transitions.
 *
 * Behaviour:
 *   A -> B
 *   click during A -> B
 *   A -> B continues underneath
 *   B -> C starts as a second expanding wave on top
 *
 * No framebuffer capture.
 * No frame freezing.
 * No readPixels().
 *
 * @author Ruby Photon
 * @version 1.2.0
 */

// ─── Easing Presets ─────────────────────────────────────────────────

const EASING_PRESETS = {
  linear: (t) => t,

  easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),

  easeInOutCubic: (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,

  easeOutExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),

  easeInOutQuint: (t) =>
    t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2,

  easeOutBack: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;

    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },

  easeOutElastic: (t) => {
    if (t === 0 || t === 1) return t;

    return (
      Math.pow(2, -10 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) + 1
    );
  },
};

// ─── Speed Presets ──────────────────────────────────────────────────

const SPEED_PRESETS = {
  "ultra-slow": 3000,
  slow: 2200,
  normal: 1400,
  fast: 900,
  "ultra-fast": 500,
};

// ─── Vertex Shader ──────────────────────────────────────────────────

const VERTEX_SHADER = `#version 300 es

precision highp float;

in vec2 a_position;
in vec2 a_texCoord;

out vec2 v_texCoord;

void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
}
`;

// ─── Fragment Shader ────────────────────────────────────────────────
//
// Two modes:
//
// u_overlay = 0
//     Normal full-screen transition.
//     Outside the wave = current image.
//
// u_overlay = 1
//     Second transition layer.
//     Outside the wave = transparent.
//     This allows the first transition to remain visible underneath.
//

const FRAGMENT_SHADER = `#version 300 es

precision highp float;

in vec2 v_texCoord;

out vec4 fragColor;

uniform sampler2D u_texCurrent;
uniform sampler2D u_texNext;

uniform vec2 u_resolution;
uniform vec2 u_clickPos;

uniform float u_progress;
uniform float u_direction;

uniform float u_overlay;


// ─── Main ───────────────────────────────────────────────────────────

void main() {

    vec2 uv = v_texCoord;

    vec2 diff = uv - u_clickPos;

    // Correct aspect ratio so the wave remains circular.
    float aspect = u_resolution.x / u_resolution.y;

    diff.x *= aspect;

    float dist = length(diff);


    // ─── Maximum radius ─────────────────────────────────────────────

    vec2 clickAspect = u_clickPos * vec2(aspect, 1.0);

    float maxDist = max(
        max(
            length(vec2(0.0, 0.0) - clickAspect),
            length(vec2(aspect, 0.0) - clickAspect)
        ),
        max(
            length(vec2(0.0, 1.0) - clickAspect),
            length(vec2(aspect, 1.0) - clickAspect)
        )
    );


    // ─── Progress ──────────────────────────────────────────────────

    float easedProgress = clamp(u_progress, 0.0, 1.0);

    float radius =
        easedProgress *
        maxDist *
        1.1;


    // ─── Ring ──────────────────────────────────────────────────────

    float ringWidth =
        0.12 +
        0.15 * (1.0 - easedProgress);
      // 0.12 + 0.08 * (1.0 - easedProgress);

    float ringOuter = radius;

    float ringInner =
        radius -
        ringWidth * maxDist;


    float ringRange =
        max(ringOuter - ringInner, 0.00001);

    float ringPos =
        clamp(
            (dist - ringInner) / ringRange,
            0.0,
            1.0
        );


    // ─── Ring distortion ───────────────────────────────────────────

    float bellCurve =
        sin(ringPos * 3.14159265);

    float distortAmount =
        bellCurve *
        0.1 *
        (1.0 - easedProgress * 0.7);
      // bellCurve * 0.06 * (1.0 - easedProgress * 0.7);


    vec2 distortDir =
        normalize(diff + vec2(0.0001));


    vec2 uvWarped =
        uv +
        distortDir *
        distortAmount *
        bellCurve;


    // ─── Chromatic aberration ──────────────────────────────────────

    float chromaStrength =
        bellCurve *
        0.03 *
        (1.0 - easedProgress * 0.6);
        // bellCurve * 0.025 * (1.0 - easedProgress * 0.6);


    vec2 offsetR =
        distortDir *
        chromaStrength;

    vec2 offsetB =
        -distortDir *
        chromaStrength;


    // ─── Mask regions ──────────────────────────────────────────────

    bool insideMask =
        dist < ringInner;

    bool insideOuter =
        dist < ringOuter;


    // ───────────────────────────────────────────────────────────────
    // SECOND TRANSITION / OVERLAY
    //
    // Outside its expanding circle:
    //     transparent
    //
    // Inside:
    //     normal B -> C transition
    //
    // This is what allows:
    //
    //     A -> B
    //       +
    //     B -> C
    //
    // to actually be visible simultaneously.
    // ───────────────────────────────────────────────────────────────

    if (u_overlay > 0.5) {

        // Before the second wave reaches this pixel,
        // do not touch the underlying first transition.
        if (!insideOuter) {
            discard;
        }
    }


    // ─── Inside the new image ──────────────────────────────────────

    if (insideMask) {

        vec4 nextColor =
            texture(u_texNext, uv);

        fragColor =
            vec4(nextColor.rgb, 1.0);

        return;
    }


    // ─── Ring ──────────────────────────────────────────────────────

    if (insideOuter) {

        float blendFactor =
            1.0 - ringPos;


        // Current / source image.

        float cR =
            texture(
                u_texCurrent,
                uvWarped + offsetR
            ).r;

        float cG =
            texture(
                u_texCurrent,
                uvWarped
            ).g;

        float cB =
            texture(
                u_texCurrent,
                uvWarped + offsetB
            ).b;


        vec4 currentDistorted =
            vec4(
                cR,
                cG,
                cB,
                1.0
            );


        // Destination image.

        float nR =
            texture(
                u_texNext,
                uvWarped + offsetR
            ).r;

        float nG =
            texture(
                u_texNext,
                uvWarped
            ).g;

        float nB =
            texture(
                u_texNext,
                uvWarped + offsetB
            ).b;


        vec4 nextDistorted =
            vec4(
                nR,
                nG,
                nB,
                1.0
            );


        // Source/destination mix.

        vec4 blended =
            mix(
                currentDistorted,
                nextDistorted,
                blendFactor
            );


        // Subtle ring glow.

        float glow =
            bellCurve *
            0.15 *
            (1.0 - easedProgress);


        blended.rgb += glow;


        fragColor =
            vec4(
                blended.rgb,
                1.0
            );

        return;
    }


    // ─── Outside first transition ──────────────────────────────────

    // For the normal first transition this is the current image.
    //
    // For the second transition this branch is unreachable because
    // the overlay pass discarded outside the wave.

    vec4 currentColor =
        texture(
            u_texCurrent,
            uv
        );

    fragColor =
        vec4(
            currentColor.rgb,
            1.0
        );
}
`;

// ─── Shader helpers ─────────────────────────────────────────────────

function compileShader(gl, type, src) {
  const shader = gl.createShader(type);

  gl.shaderSource(shader, src);

  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(
      "PhotonTransition shader compile error:",
      gl.getShaderInfoLog(shader),
    );

    gl.deleteShader(shader);

    return null;
  }

  return shader;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);

  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);

  if (!vs || !fs) {
    return null;
  }

  const program = gl.createProgram();

  gl.attachShader(program, vs);

  gl.attachShader(program, fs);

  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(
      "PhotonTransition program link error:",
      gl.getProgramInfoLog(program),
    );

    gl.deleteProgram(program);

    return null;
  }

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  return program;
}

// ─── Main class ─────────────────────────────────────────────────────

export class PhotonTransition {
  static EASING_PRESETS = Object.keys(EASING_PRESETS);

  static SPEED_PRESETS = SPEED_PRESETS;

  constructor(opts) {
    this.container = opts.container;

    this.imageSrcs = opts.images;

    this.duration = opts.duration ?? 1400;

    this.onStart = opts.onTransitionStart ?? (() => {});

    this.onEnd = opts.onTransitionEnd ?? (() => {});

    // Easing.

    this._easingName = "easeOutQuart";

    this._easingFn = EASING_PRESETS.easeOutQuart;

    if (opts.easing) {
      this.setEasing(opts.easing);
    }

    // Committed image.

    this.currentIdx = 0;

    // Public compatibility values.

    this.nextIdx = -1;

    this.isAnimating = false;

    this.progress = 0;

    this.easedProgress = 0;

    this.clickUV = [0.5, 0.5];

    // Loaded textures.

    this._textures = [];

    this._loadedCount = 0;

    // Active transition layers.
    //
    // Maximum:
    //
    //     0
    //     1
    //     2
    //
    // Never more than two.

    this._transitions = [];

    this._MAX_TRANSITIONS = 2;

    // WebGL.

    this._initCanvas();

    this._initGL();

    this._loadImages();

    this._render();
  }

  // ─── Canvas ─────────────────────────────────────────────────────

  _initCanvas() {
    this.canvas = document.createElement("canvas");

    this.canvas.style.cssText =
      "position:absolute;" +
      "inset:0;" +
      "width:100%;" +
      "height:100%;" +
      "display:block;";

    this.container.style.position = "relative";

    this.container.style.overflow = "hidden";

    this.container.appendChild(this.canvas);

    this._resize();

    this._resizeObserver = new ResizeObserver(() => this._resize());

    this._resizeObserver.observe(this.container);
  }

  _resize() {
    const dpr = window.devicePixelRatio || 1;

    const w = this.container.clientWidth;

    const h = this.container.clientHeight;

    this.canvas.width = Math.max(1, Math.round(w * dpr));

    this.canvas.height = Math.max(1, Math.round(h * dpr));

    if (this.gl) {
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  // ─── WebGL setup ────────────────────────────────────────────────

  _initGL() {
    const gl = this.canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
    });

    if (!gl) {
      throw new Error("WebGL2 not available");
    }

    this.gl = gl;

    this.program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);

    if (!this.program) {
      throw new Error("PhotonTransition: failed to create WebGL program.");
    }

    gl.useProgram(this.program);

    // Full-screen quad.
    //
    // Full-screen quad.
    //
    // UV convention:
    //   U: left  -> 0, right -> 1
    //   V: bottom -> 0, top  -> 1
    //
    // Texture Y orientation is corrected during texture upload
    // with UNPACK_FLIP_Y_WEBGL.

    const verts = new Float32Array([
      -1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, 1, 1, 1, 1,
    ]);

    const buf = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, buf);

    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(this.program, "a_position");

    const aCoord = gl.getAttribLocation(this.program, "a_texCoord");

    gl.enableVertexAttribArray(aPos);

    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);

    gl.enableVertexAttribArray(aCoord);

    gl.vertexAttribPointer(aCoord, 2, gl.FLOAT, false, 16, 8);

    this.loc = {
      texCurrent: gl.getUniformLocation(this.program, "u_texCurrent"),

      texNext: gl.getUniformLocation(this.program, "u_texNext"),

      resolution: gl.getUniformLocation(this.program, "u_resolution"),

      clickPos: gl.getUniformLocation(this.program, "u_clickPos"),

      progress: gl.getUniformLocation(this.program, "u_progress"),

      direction: gl.getUniformLocation(this.program, "u_direction"),

      overlay: gl.getUniformLocation(this.program, "u_overlay"),
    };

    // Required for the second transition:
    // pixels outside its wave are discarded and
    // must reveal the already-rendered first transition.

    gl.enable(gl.BLEND);

    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  // ─── Image loading ──────────────────────────────────────────────

  _loadImages() {
    const gl = this.gl;

    this.imageSrcs.forEach((src, i) => {
      const tex = gl.createTexture();

      gl.activeTexture(gl.TEXTURE0 + i);

      gl.bindTexture(gl.TEXTURE_2D, tex);

      // Placeholder.

      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([0, 0, 0, 255]),
      );

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const img = new Image();

      img.crossOrigin = "anonymous";

      img.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + i);

        gl.bindTexture(gl.TEXTURE_2D, tex);

        // Explicit Y correction.
        //
        // This is intentionally done here instead of
        // modifying the vertex UVs.
        //
        // The result is that the displayed image has
        // the expected top-to-bottom orientation.

        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img,
        );

        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        this._loadedCount++;
      };

      img.onerror = () => {
        console.error("PhotonTransition: failed to load image:", src);
      };

      img.src = src;

      this._textures.push(tex);
    });
  }

  // ─── Transition state ───────────────────────────────────────────

  _makeTransition(from, to, clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();

    const width = Math.max(rect.width, 1);

    const height = Math.max(rect.height, 1);

    const clickUV = [
      // X: left -> 0, right -> 1
      Math.max(0, Math.min(1, (clientX - rect.left) / width)),

      // Y: DOM coordinates are top-origin,
      // WebGL UV coordinates are bottom-origin.
      1.0 - Math.max(0, Math.min(1, (clientY - rect.top) / height)),
    ];

    return {
      from,
      to,

      clickUV,

      progress: 0,

      easedProgress: 0,

      startTime: performance.now(),
    };
  }

  _updateTransitions(now) {
    if (!this._transitions.length) {
      this.isAnimating = false;

      this.progress = 0;

      this.easedProgress = 0;

      this.nextIdx = -1;

      return;
    }

    // Update every transition independently.

    for (const transition of this._transitions) {
      const elapsed = now - transition.startTime;

      transition.progress = Math.min(elapsed / this.duration, 1);

      transition.easedProgress = this._easingFn(transition.progress);
    }

    // Commit completed transitions from oldest to newest.

    while (this._transitions.length && this._transitions[0].progress >= 1) {
      const finished = this._transitions.shift();

      this.currentIdx = finished.to;

      this.onEnd({
        current: this.currentIdx,
      });
    }

    // If the first transition completed,
    // the second one is now the only active layer.

    this.isAnimating = this._transitions.length > 0;

    if (!this.isAnimating) {
      this.currentIdx = this.currentIdx;

      this.nextIdx = -1;

      this.progress = 0;

      this.easedProgress = 0;

      return;
    }

    // Public progress values describe
    // the newest active transition.

    const newest = this._transitions[this._transitions.length - 1];

    this.progress = newest.progress;

    this.easedProgress = newest.easedProgress;

    this.nextIdx = newest.to;
  }

  // ─── Determine source for next transition ───────────────────────

  _getVisualBaseIndex() {
    if (!this._transitions.length) {
      return this.currentIdx;
    }

    // The newest transition's destination is the logical
    // visual destination for the next click.
    //
    // Example:
    //
    // A -> B
    //
    // newest.to = B
    //
    // next click:
    //
    // B -> C

    return this._transitions[this._transitions.length - 1].to;
  }

  // ─── Public transition API ──────────────────────────────────────

  transitionTo(toIndex, clientX, clientY) {
    const textureCount = this._textures.length;

    if (!textureCount) {
      return;
    }

    if (toIndex < 0 || toIndex >= textureCount) {
      return;
    }

    // Hard cap.
    //
    // This is deliberately checked before doing anything else.
    //
    // 0 transitions -> accept
    // 1 transition  -> accept
    // 2 transitions -> ignore

    if (this._transitions.length >= this._MAX_TRANSITIONS) {
      return;
    }

    const wasAnimating = this._transitions.length > 0;

    const visualBase = this._getVisualBaseIndex();

    // The existing script calculates:
    //
    // currentIdx + 1
    //
    // During A -> B, currentIdx is still A.
    //
    // So the second click calculates B.
    //
    // But we need:
    //
    // B -> C
    //
    // Detect that case and advance once.

    if (wasAnimating && toIndex === visualBase) {
      toIndex = (visualBase + 1) % textureCount;
    }

    // Do not start a transition to the same
    // visual image.

    if (!wasAnimating && toIndex === this.currentIdx) {
      return;
    }

    // IMPORTANT:
    //
    // The source of a second transition is NOT
    // currentIdx.
    //
    // It is the destination of the newest transition.
    //
    // A -> B
    // B -> C
    //
    // The second shader therefore receives:
    //
    // current = B
    // next    = C

    const fromIndex = wasAnimating
      ? this._getVisualBaseIndex()
      : this.currentIdx;

    const transition = this._makeTransition(
      fromIndex,
      toIndex,
      clientX,
      clientY,
    );

    this._transitions.push(transition);

    // Public compatibility state.

    this.isAnimating = true;

    this.nextIdx = toIndex;

    this.progress = 0;

    this.easedProgress = 0;

    this.onStart({
      from: fromIndex,

      to: toIndex,

      interrupted: wasAnimating,

      transitionCount: this._transitions.length,
    });
  }

  // ─── Configuration ──────────────────────────────────────────────

  setDuration(ms) {
    this.duration = Math.max(100, Math.min(5000, ms));
  }

  setEasing(easing) {
    if (typeof easing === "function") {
      this._easingFn = easing;

      this._easingName = "custom";

      return;
    }

    if (EASING_PRESETS[easing]) {
      this._easingFn = EASING_PRESETS[easing];

      this._easingName = easing;

      return;
    }

    console.warn(
      `PhotonTransition: unknown easing "${easing}". ` +
        `Available: ${Object.keys(EASING_PRESETS).join(", ")}`,
    );
  }

  setSpeed(preset) {
    if (SPEED_PRESETS[preset]) {
      this.duration = SPEED_PRESETS[preset];
    } else {
      console.warn(
        `PhotonTransition: unknown speed "${preset}". ` +
          `Available: ${Object.keys(SPEED_PRESETS).join(", ")}`,
      );
    }
  }

  get easingName() {
    return this._easingName;
  }

  get speedLabel() {
    for (const [label, ms] of Object.entries(SPEED_PRESETS)) {
      if (this.duration === ms) {
        return label;
      }
    }

    return `${this.duration}ms`;
  }

  // ─── Render one transition layer ────────────────────────────────

  _renderTransition(transition, overlay) {
    const gl = this.gl;

    const currentTexture = this._textures[transition.from];

    const nextTexture = this._textures[transition.to];

    if (!currentTexture || !nextTexture) {
      return;
    }

    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);

    gl.bindTexture(gl.TEXTURE_2D, currentTexture);

    gl.uniform1i(this.loc.texCurrent, 0);

    gl.activeTexture(gl.TEXTURE1);

    gl.bindTexture(gl.TEXTURE_2D, nextTexture);

    gl.uniform1i(this.loc.texNext, 1);

    gl.uniform2f(this.loc.resolution, this.canvas.width, this.canvas.height);

    gl.uniform2f(
      this.loc.clickPos,
      transition.clickUV[0],
      transition.clickUV[1],
    );

    gl.uniform1f(this.loc.progress, transition.easedProgress);

    gl.uniform1f(this.loc.direction, 1.0);

    gl.uniform1f(this.loc.overlay, overlay ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // ─── Render loop ────────────────────────────────────────────────

  _render = () => {
    requestAnimationFrame(this._render);

    const gl = this.gl;

    if (!gl) {
      return;
    }

    const now = performance.now();

    this._updateTransitions(now);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    // ───────────────────────────────────────────────────────────
    // Nothing active:
    //
    // Draw the committed image.
    // ───────────────────────────────────────────────────────────

    if (this._transitions.length === 0) {
      const texture = this._textures[this.currentIdx];

      if (texture) {
        gl.useProgram(this.program);

        gl.activeTexture(gl.TEXTURE0);

        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.uniform1i(this.loc.texCurrent, 0);

        gl.activeTexture(gl.TEXTURE1);

        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.uniform1i(this.loc.texNext, 1);

        gl.uniform2f(
          this.loc.resolution,
          this.canvas.width,
          this.canvas.height,
        );

        gl.uniform2f(this.loc.clickPos, 0.5, 0.5);

        gl.uniform1f(this.loc.progress, 1.0);

        gl.uniform1f(this.loc.direction, 1.0);

        gl.uniform1f(this.loc.overlay, 0.0);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      return;
    }

    // ───────────────────────────────────────────────────────────
    // ONE transition:
    //
    // A -> B
    //
    // Full-screen pass.
    // ───────────────────────────────────────────────────────────

    if (this._transitions.length === 1) {
      this._renderTransition(this._transitions[0], false);

      return;
    }

    // ───────────────────────────────────────────────────────────
    // TWO transitions:
    //
    // First:
    //
    //     A -> B
    //
    // Second:
    //
    //     B -> C
    //
    // First is full-screen.
    //
    // Second is an overlay.
    //
    // Outside second wave:
    //     first transition remains visible.
    //
    // Inside second wave:
    //     B/C transition is visible.
    // ───────────────────────────────────────────────────────────

    this._renderTransition(this._transitions[0], false);

    this._renderTransition(this._transitions[1], true);
  };

  // ─── Cleanup ───────────────────────────────────────────────────

  destroy() {
    this._resizeObserver?.disconnect();

    const gl = this.gl;

    if (gl) {
      for (const tex of this._textures) {
        if (tex) {
          gl.deleteTexture(tex);
        }
      }

      if (this.program) {
        gl.deleteProgram(this.program);
      }

      const loseContext = gl.getExtension("WEBGL_lose_context");

      loseContext?.loseContext();
    }

    this.canvas?.remove();
  }
}
