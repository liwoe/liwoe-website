import { useEffect, useRef } from "react";


const CONFIG = {
  simResolution: 128,
  dyeResolution: 512,
  timeScale: 0.22,           // slightly livelier drift (was 0.11)
  curlStrength: 19,          // shears blobs into silky wisps instead of round clouds
  velocityDissipation: 0.44, // lets currents glide and mix across the whole screen
  cremaDissipation: 0.08,
  milkDissipation: 1.15,
  cinnamonDissipation: 0.09,
  pressureIterations: 16,
  edgeJetSpeed: 130,         // enough push to stretch edge streams instead of pooling
  mouseForce: 480,           // gentle stir on hover
  maxPointerSpeed: 11,
  hoverMilkAmount: 0.012,    // barely-there milk hint on hover
};

const BASE_VERT = `#version 300 es
layout(location = 0) in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const SPLAT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspectRatio;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
out vec4 fragColor;

void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspectRatio;
  float falloff = exp(-dot(p, p) / uRadius);
  vec3 base = texture(uTarget, vUv).rgb;
  fragColor = vec4(base + falloff * uColor, 1.0);
}
`;

const CURL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 fragColor;

void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = 0.5 * ((R - L) - (T - B));
  fragColor = vec4(vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
out vec4 fragColor;

void main() {
  float L = abs(texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x);
  float R = abs(texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x);
  float T = abs(texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x);
  float B = abs(texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x);
  float C = texture(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(T - B, L - R);
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;

  vec2 vel = texture(uVelocity, vUv).xy;
  vel += force * uDt;
  vel = clamp(vel, vec2(-42.0), vec2(42.0));
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const DIVERGENCE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 fragColor;

void main() {
  vec2 uvL = vUv - vec2(uTexelSize.x, 0.0);
  vec2 uvR = vUv + vec2(uTexelSize.x, 0.0);
  vec2 uvT = vUv + vec2(0.0, uTexelSize.y);
  vec2 uvB = vUv - vec2(0.0, uTexelSize.y);

  vec2 C = texture(uVelocity, vUv).xy;
  float L = uvL.x < 0.0 ? -C.x : texture(uVelocity, uvL).x;
  float R = uvR.x > 1.0 ? -C.x : texture(uVelocity, uvR).x;
  float T = uvT.y > 1.0 ? -C.y : texture(uVelocity, uvT).y;
  float B = uvB.y < 0.0 ? -C.y : texture(uVelocity, uvB).y;

  float div = 0.5 * ((R - L) + (T - B));
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CLEAR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float uValue;
out vec4 fragColor;

void main() {
  fragColor = uValue * texture(uTexture, vUv);
}
`;

const PRESSURE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
out vec4 fragColor;

void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture(uDivergence, vUv).x;
  float p = (L + R + B + T - div) * 0.25;
  fragColor = vec4(p, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUBTRACT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 fragColor;

void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel -= 0.5 * vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const ADVECT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uSimTexelSize;
uniform float uDt;
uniform vec3 uDissipation;
out vec4 fragColor;

void main() {
  vec2 vel = texture(uVelocity, vUv).xy;
  vec2 coord = clamp(vUv - uDt * vel * uSimTexelSize, vec2(0.001), vec2(0.999));
  vec3 result = texture(uSource, coord).rgb;
  vec3 decay = 1.0 + uDissipation * uDt;
  fragColor = vec4(result / decay, 1.0);
}
`;

// Calm, low-contrast Catppuccin pastel cappuccino palette:
// No harsh black gaps, no saturated orange, no bright white blowouts
const DISPLAY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uDye;
uniform vec2 uDyeTexelSize;
out vec4 fragColor;

float cremaElevation(vec3 raw) {
  vec3 d = max(raw, vec3(0.0));
  return d.r * 0.5 + d.g * 0.7 + d.b * 0.4;
}

void main() {
  vec3 raw = max(texture(uDye, vUv).rgb, vec3(0.0));

  float latte    = 1.0 - exp(-raw.r * 0.95);
  float milk     = 1.0 - exp(-raw.g * 0.85);
  float cinnamon = 1.0 - exp(-raw.b * 0.95);

  // Feather-light shading so curves read softly with no harsh edges
  float hL = cremaElevation(texture(uDye, vUv - vec2(uDyeTexelSize.x, 0.0)).rgb);
  float hR = cremaElevation(texture(uDye, vUv + vec2(uDyeTexelSize.x, 0.0)).rgb);
  float hT = cremaElevation(texture(uDye, vUv + vec2(0.0, uDyeTexelSize.y)).rgb);
  float hB = cremaElevation(texture(uDye, vUv - vec2(0.0, uDyeTexelSize.y)).rgb);

  vec3 normal = normalize(vec3((hL - hR) * 0.52, (hB - hT) * 0.52, 0.90));
  vec3 lightDir = normalize(vec3(-0.3, 0.5, 0.8));
  float softShade = mix(0.98, 1.02, clamp(dot(normal, lightDir) * 0.5 + 0.5, 0.0, 1.0));

  // Soft Catppuccin warm pastel cappuccino palette + dark roast accent
  vec3 calmBase      = vec3(0.735, 0.642, 0.570); // #BBA491 quiet warm pastel canvas
  vec3 darkRoast     = vec3(0.320, 0.225, 0.180); // #52392E deep espresso accent
  vec3 pastelMocha   = vec3(0.545, 0.435, 0.365); // #8B6F5D velvety mocha
  vec3 pastelCaramel = vec3(0.785, 0.640, 0.535); // #C8A388 warm dusty caramel
  vec3 pastelRose    = vec3(0.835, 0.700, 0.655); // #D5B3A7 Catppuccin rose-latte
  vec3 pastelPeach   = vec3(0.875, 0.760, 0.655); // #DFC2A7 soft biscuit peach
  vec3 quietCream    = vec3(0.920, 0.865, 0.800); // #EBDDCC warm steamed milk

  float density = clamp(latte * 0.70 + cinnamon * 0.68 + milk * 0.55, 0.0, 1.0);

  vec3 col = mix(pastelMocha, pastelCaramel, smoothstep(0.04, 0.48, density));
  col = mix(col, pastelCaramel, smoothstep(0.10, 0.75, cinnamon) * 0.75);
  col = mix(col, pastelPeach, smoothstep(0.10, 0.78, latte) * 0.78);

  float roseBlend = clamp(cinnamon * (latte + milk * 0.45) * 1.1, 0.0, 1.0);
  col = mix(col, pastelRose, roseBlend * 0.42);

  // Subtle dark espresso veins in low-density pockets & where streams separate
  float lowPocket = smoothstep(0.34, 0.03, density);
  float seam = smoothstep(0.18, 0.0, abs(latte - cinnamon)) * smoothstep(0.15, 0.55, density);
  float darkAccent = clamp(lowPocket * 0.65 + seam * 0.45, 0.0, 1.0);
  col = mix(col, darkRoast, darkAccent * 0.58);

  col = mix(col, quietCream, smoothstep(0.30, 0.92, milk) * 0.55);

  // Master visibility knob (0.48 lets the dark veins peek through while staying pastel)
  col = mix(calmBase, col, 0.48);
  col *= softShade;

  fragColor = vec4(col, 1.0);
}
`;

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  width: number;
  height: number;
  swap: () => void;
}

interface Vec2 {
  x: number;
  y: number;
}

interface CubicBezier {
  p0: Vec2;
  p1: Vec2;
  p2: Vec2;
  p3: Vec2;
}

const randRange = (min: number, max: number) => min + Math.random() * (max - min);

const createRandomCurve = (): CubicBezier => {
  const fromLeft = Math.random() < 0.5;
  const startX = fromLeft ? randRange(0.04, 0.22) : randRange(0.78, 0.96);
  const endX = fromLeft ? randRange(0.78, 0.96) : randRange(0.04, 0.22);
  const startY = randRange(0.18, 0.82);
  const endY = randRange(0.18, 0.82);

  const flipArc = Math.random() < 0.5 ? 1 : -1;
  return {
    p0: { x: startX, y: startY },
    p1: {
      x: randRange(0.28, 0.50),
      y: Math.min(0.88, Math.max(0.12, startY + flipArc * randRange(0.18, 0.38))),
    },
    p2: {
      x: randRange(0.50, 0.72),
      y: Math.min(0.88, Math.max(0.12, endY - flipArc * randRange(0.18, 0.38))),
    },
    p3: { x: endX, y: endY },
  };
};

const evalBezier = (c: CubicBezier, t: number): Vec2 => {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * c.p0.x + 3 * uu * t * c.p1.x + 3 * u * tt * c.p2.x + ttt * c.p3.x,
    y: uuu * c.p0.y + 3 * uu * t * c.p1.y + 3 * u * tt * c.p2.y + ttt * c.p3.y,
  };
};

const evalBezierTangent = (c: CubicBezier, t: number): Vec2 => {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (c.p1.x - c.p0.x) +
      6 * u * t * (c.p2.x - c.p1.x) +
      3 * t * t * (c.p3.x - c.p2.x),
    y:
      3 * u * u * (c.p1.y - c.p0.y) +
      6 * u * t * (c.p2.y - c.p1.y) +
      3 * t * t * (c.p3.y - c.p2.y),
  };
};

export default function MochaFluidCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const extFloat = gl.getExtension("EXT_color_buffer_float");
    const extHalf = gl.getExtension("EXT_color_buffer_half_float");
    if (!extFloat && !extHalf) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Failed to create shader");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const err = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(`Shader compile error: ${err}`);
      }
      return shader;
    };

    const createProgram = (fragSource: string) => {
      const vs = compileShader(gl.VERTEX_SHADER, BASE_VERT);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSource);
      const prog = gl.createProgram();
      if (!prog) throw new Error("Failed to create program");
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const err = gl.getProgramInfoLog(prog);
        gl.deleteProgram(prog);
        throw new Error(`Program link error: ${err}`);
      }
      return prog;
    };

    let programs: Record<string, WebGLProgram>;
    try {
      programs = {
        splat: createProgram(SPLAT_FRAG),
        curl: createProgram(CURL_FRAG),
        vorticity: createProgram(VORTICITY_FRAG),
        divergence: createProgram(DIVERGENCE_FRAG),
        clear: createProgram(CLEAR_FRAG),
        pressure: createProgram(PRESSURE_FRAG),
        gradientSubtract: createProgram(GRADIENT_SUBTRACT_FRAG),
        advect: createProgram(ADVECT_FRAG),
        display: createProgram(DISPLAY_FRAG),
      };
    } catch {
      return;
    }

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const textures: WebGLTexture[] = [];
    const fbos: WebGLFramebuffer[] = [];

    const createFBO = (w: number, h: number, filter: number): FBO => {
      const texture = gl.createTexture()!;
      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        w,
        h,
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null
      );

      const fbo = gl.createFramebuffer()!;
      fbos.push(fbo);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0
      );
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { texture, fbo, width: w, height: h };
    };

    const createDoubleFBO = (w: number, h: number, filter: number): DoubleFBO => {
      let read = createFBO(w, h, filter);
      let write = createFBO(w, h, filter);
      return {
        get read() {
          return read;
        },
        get write() {
          return write;
        },
        width: w,
        height: h,
        swap() {
          const tmp = read;
          read = write;
          write = tmp;
        },
      };
    };

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const getRes = (base: number) =>
      aspect >= 1
        ? { w: Math.round(base * Math.min(aspect, 2.0)), h: base }
        : { w: base, h: Math.round(base / Math.max(aspect, 0.5)) };

    const simRes = getRes(CONFIG.simResolution);
    const dyeRes = getRes(CONFIG.dyeResolution);

    const velocity = createDoubleFBO(simRes.w, simRes.h, gl.LINEAR);
    const dye = createDoubleFBO(dyeRes.w, dyeRes.h, gl.LINEAR);
    const divergence = createFBO(simRes.w, simRes.h, gl.NEAREST);
    const curl = createFBO(simRes.w, simRes.h, gl.NEAREST);
    const pressure = createDoubleFBO(simRes.w, simRes.h, gl.NEAREST);

    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      return;
    }

    const bindTex = (unit: number, tex: WebGLTexture, loc: WebGLUniformLocation | null) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc, unit);
    };

    const blit = (target: FBO | null) => {
      if (target) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        gl.viewport(0, 0, target.width, target.height);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      latte: number,
      milk: number,
      cinnamon: number,
      radius = 0.012
    ) => {
      const curAspect = canvas.width / Math.max(1, canvas.height);
      const prog = programs.splat;
      gl.useProgram(prog);
      gl.uniform1f(gl.getUniformLocation(prog, "uAspectRatio"), curAspect);
      gl.uniform2f(gl.getUniformLocation(prog, "uPoint"), x, y);

      if (dx !== 0 || dy !== 0) {
        bindTex(0, velocity.read.texture, gl.getUniformLocation(prog, "uTarget"));
        gl.uniform3f(gl.getUniformLocation(prog, "uColor"), dx, dy, 0);
        gl.uniform1f(gl.getUniformLocation(prog, "uRadius"), radius * 1.4);
        blit(velocity.write);
        velocity.swap();
      }

      if (latte !== 0 || milk !== 0 || cinnamon !== 0) {
        bindTex(0, dye.read.texture, gl.getUniformLocation(prog, "uTarget"));
        gl.uniform3f(gl.getUniformLocation(prog, "uColor"), latte, milk, cinnamon);
        gl.uniform1f(gl.getUniformLocation(prog, "uRadius"), radius);
        blit(dye.write);
        dye.swap();
      }
    };

    const stepSimulation = (dt: number) => {
      const simTx = 1 / velocity.width;
      const simTy = 1 / velocity.height;

      // 1. Curl
      let p = programs.curl;
      gl.useProgram(p);
      gl.uniform2f(gl.getUniformLocation(p, "uTexelSize"), simTx, simTy);
      bindTex(0, velocity.read.texture, gl.getUniformLocation(p, "uVelocity"));
      blit(curl);

      // 2. Soft vorticity confinement
      p = programs.vorticity;
      gl.useProgram(p);
      gl.uniform2f(gl.getUniformLocation(p, "uTexelSize"), simTx, simTy);
      gl.uniform1f(gl.getUniformLocation(p, "uCurlStrength"), CONFIG.curlStrength);
      gl.uniform1f(gl.getUniformLocation(p, "uDt"), dt);
      bindTex(0, velocity.read.texture, gl.getUniformLocation(p, "uVelocity"));
      bindTex(1, curl.texture, gl.getUniformLocation(p, "uCurl"));
      blit(velocity.write);
      velocity.swap();

      // 3. Divergence
      p = programs.divergence;
      gl.useProgram(p);
      gl.uniform2f(gl.getUniformLocation(p, "uTexelSize"), simTx, simTy);
      bindTex(0, velocity.read.texture, gl.getUniformLocation(p, "uVelocity"));
      blit(divergence);

      // 4. Warm-start pressure
      p = programs.clear;
      gl.useProgram(p);
      bindTex(0, pressure.read.texture, gl.getUniformLocation(p, "uTexture"));
      gl.uniform1f(gl.getUniformLocation(p, "uValue"), 0.8);
      blit(pressure.write);
      pressure.swap();

      // 5. Pressure solve
      p = programs.pressure;
      gl.useProgram(p);
      gl.uniform2f(gl.getUniformLocation(p, "uTexelSize"), simTx, simTy);
      bindTex(1, divergence.texture, gl.getUniformLocation(p, "uDivergence"));
      const uPressLoc = gl.getUniformLocation(p, "uPressure");
      for (let i = 0; i < CONFIG.pressureIterations; i++) {
        bindTex(0, pressure.read.texture, uPressLoc);
        blit(pressure.write);
        pressure.swap();
      }

      // 6. Pressure gradient projection
      p = programs.gradientSubtract;
      gl.useProgram(p);
      gl.uniform2f(gl.getUniformLocation(p, "uTexelSize"), simTx, simTy);
      bindTex(0, pressure.read.texture, gl.getUniformLocation(p, "uPressure"));
      bindTex(1, velocity.read.texture, gl.getUniformLocation(p, "uVelocity"));
      blit(velocity.write);
      velocity.swap();

      // 7. Advect velocity
      p = programs.advect;
      gl.useProgram(p);
      gl.uniform2f(gl.getUniformLocation(p, "uSimTexelSize"), simTx, simTy);
      gl.uniform1f(gl.getUniformLocation(p, "uDt"), dt);
      gl.uniform3f(
        gl.getUniformLocation(p, "uDissipation"),
        CONFIG.velocityDissipation,
        CONFIG.velocityDissipation,
        0
      );
      bindTex(0, velocity.read.texture, gl.getUniformLocation(p, "uVelocity"));
      bindTex(1, velocity.read.texture, gl.getUniformLocation(p, "uSource"));
      blit(velocity.write);
      velocity.swap();

      // 8. Advect dye
      gl.uniform3f(
        gl.getUniformLocation(p, "uDissipation"),
        CONFIG.cremaDissipation,
        CONFIG.milkDissipation,
        CONFIG.cinnamonDissipation
      );
      bindTex(0, velocity.read.texture, gl.getUniformLocation(p, "uVelocity"));
      bindTex(1, dye.read.texture, gl.getUniformLocation(p, "uSource"));
      blit(dye.write);
      dye.swap();
    };

    const phase = {
      l: Math.random() * Math.PI * 2,
      r: Math.random() * Math.PI * 2,
      t: Math.random() * Math.PI * 2,
      b: Math.random() * Math.PI * 2,
    };

    // Broad, gentle pastel drifts — soft enough to stay calm in peripheral vision
    const injectAmbientCurrents = (t: number, dt: number) => {
      const jet = CONFIG.edgeJetSpeed * dt;

      const ly = 0.5 + 0.36 * Math.sin(t * 0.24 + phase.l);
      const lAngle = Math.sin(t * 0.34 + phase.l) * 0.6;
      splat(0.015, ly, Math.cos(lAngle) * jet, Math.sin(lAngle) * jet, 0.75 * dt, 0.05 * dt, 0.35 * dt, 0.010);

      const ry = 0.5 + 0.36 * Math.cos(t * 0.21 + phase.r);
      const rAngle = Math.PI + Math.cos(t * 0.31 + phase.r) * 0.6;
      splat(0.985, ry, Math.cos(rAngle) * jet, Math.sin(rAngle) * jet, 0.40 * dt, 0.04 * dt, 0.78 * dt, 0.010);

      const tx = 0.5 + 0.38 * Math.cos(t * 0.19 + phase.t);
      const tAngle = -Math.PI * 0.5 + Math.sin(t * 0.27 + phase.t) * 0.55;
      splat(tx, 0.985, Math.cos(tAngle) * jet * 0.85, Math.sin(tAngle) * jet * 0.85, 0.68 * dt, 0.09 * dt, 0.45 * dt, 0.010);

      const bx = 0.5 + 0.38 * Math.sin(t * 0.22 + phase.b);
      const bAngle = Math.PI * 0.5 + Math.cos(t * 0.29 + phase.b) * 0.55;
      splat(bx, 0.015, Math.cos(bAngle) * jet * 0.85, Math.sin(bAngle) * jet * 0.85, 0.58 * dt, 0.05 * dt, 0.65 * dt, 0.010);
    };

    // Unseeded random curves + points seeded AND pre-mixed before frame 1 renders
    const initCurveA = createRandomCurve();
    const initCurveB = createRandomCurve();

    // Phase 1: lay down random curved strokes & soft interior eddies while stepping
    for (let i = 0; i < 36; i++) {
      const warmDt = 0.04;
      const u = i / 35;
      const taper = Math.sin(Math.PI * u);

      const posA = evalBezier(initCurveA, u);
      const tanA = evalBezierTangent(initCurveA, u);
      const lenA = Math.hypot(tanA.x, tanA.y) || 1;
      splat(
        posA.x,
        posA.y,
        (tanA.x / lenA) * 18 * taper,
        (tanA.y / lenA) * 18 * taper,
        0.16 * taper,
        0.14 * taper,
        0.08 * taper,
        0.008
      );

      const posB = evalBezier(initCurveB, u);
      const tanB = evalBezierTangent(initCurveB, u);
      const lenB = Math.hypot(tanB.x, tanB.y) || 1;
      splat(
        posB.x,
        posB.y,
        (tanB.x / lenB) * 16 * taper,
        (tanB.y / lenB) * 16 * taper,
        0.08 * taper,
        0.04 * taper,
        0.18 * taper,
        0.009
      );

      if (i % 6 === 0) {
        const angle = Math.random() * Math.PI * 2;
        splat(
          randRange(0.12, 0.88),
          randRange(0.12, 0.88),
          Math.cos(angle) * 14,
          Math.sin(angle) * 14,
          randRange(0.06, 0.16),
          randRange(0.02, 0.08),
          randRange(0.06, 0.16),
          0.011
        );
      }

      injectAmbientCurrents(i * 0.16, warmDt);
      stepSimulation(warmDt);
    }

    // Phase 2: let those random trails curl & fold together before painting frame 1
    for (let i = 36; i < 82; i++) {
      const warmDt = 0.04;
      injectAmbientCurrents(i * 0.16, warmDt);
      stepSimulation(warmDt);
    }

    // Minimal pointer stir: tiny whisper of movement, almost zero milk
    const pointer = {
      active: false,
      x: 0.5,
      y: 0.5,
      dx: 0,
      dy: 0,
      hasPrev: false,
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight);

      if (pointer.hasPrev) {
        const cap = CONFIG.maxPointerSpeed;
        const rawDx = (nx - pointer.x) * CONFIG.mouseForce;
        const rawDy = (ny - pointer.y) * CONFIG.mouseForce;
        pointer.dx = Math.max(-cap, Math.min(cap, pointer.dx * 0.45 + rawDx * 0.55));
        pointer.dy = Math.max(-cap, Math.min(cap, pointer.dy * 0.45 + rawDy * 0.55));
      }

      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      pointer.hasPrev = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.hasPrev = false;
      pointer.dx = 0;
      pointer.dy = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 13.1;

    const render = (now: number) => {
      const realDt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;
      const simDt = realDt * CONFIG.timeScale;
      elapsed += simDt;

      if (!prefersReducedMotion) {
        injectAmbientCurrents(elapsed, simDt);

        // Barely-there hover stir (spawns almost no milk)
        if (pointer.active) {
          const speed = Math.hypot(pointer.dx, pointer.dy);
          if (speed > 0.8) {
            const strength = Math.min(1, speed / 11) * CONFIG.hoverMilkAmount;
            splat(
              pointer.x,
              pointer.y,
              pointer.dx * 0.7,
              pointer.dy * 0.7,
              strength * 0.35,
              strength * 0.65,
              strength * 0.15,
              0.005
            );
            pointer.dx *= 0.2;
            pointer.dy *= 0.2;
          }
        }

        stepSimulation(simDt);
      }

      const p = programs.display;
      gl.useProgram(p);
      gl.uniform2f(
        gl.getUniformLocation(p, "uDyeTexelSize"),
        1 / dye.width,
        1 / dye.height
      );
      bindTex(0, dye.read.texture, gl.getUniformLocation(p, "uDye"));
      blit(null);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);

      textures.forEach((t) => gl.deleteTexture(t));
      fbos.forEach((f) => gl.deleteFramebuffer(f));
      Object.values(programs).forEach((prog) => gl.deleteProgram(prog));
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
