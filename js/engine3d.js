(function () {
  // Lightweight 4x4 Matrix helpers (column-major for WebGL)
  const Mat4 = {
    create() {
      return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
      ]);
    },
    identity(out) {
      out.set([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
      ]);
      return out;
    },
    perspective(out, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy / 2);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    lookAt(out, eye, center, up) {
      let zx = eye[0] - center[0];
      let zy = eye[1] - center[1];
      let zz = eye[2] - center[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    multiply(out, a, b) {
      const r = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let row = 0; row < 4; row++) {
          r[c * 4 + row] =
            a[0 * 4 + row] * b[c * 4 + 0] +
            a[1 * 4 + row] * b[c * 4 + 1] +
            a[2 * 4 + row] * b[c * 4 + 2] +
            a[3 * 4 + row] * b[c * 4 + 3];
        }
      }
      out.set(r);
      return out;
    },
    compose(out, tx, ty, tz, rx, ry, rz, sx, sy, sz) {
      // T * Ry * Rx * Rz * S
      const cx = Math.cos(rx), sxr = Math.sin(rx);
      const cy = Math.cos(ry), syr = Math.sin(ry);
      const cz = Math.cos(rz), szr = Math.sin(rz);

      // Rotation matrix Ry * Rx * Rz
      const m00 = cy * cz + syr * sxr * szr;
      const m01 = cx * szr;
      const m02 = -syr * cz + cy * sxr * szr;

      const m10 = -cy * szr + syr * sxr * cz;
      const m11 = cx * cz;
      const m12 = syr * szr + cy * sxr * cz;

      const m20 = syr * cx;
      const m21 = -sxr;
      const m22 = cy * cx;

      out[0] = m00 * sx; out[1] = m01 * sx; out[2] = m02 * sx; out[3] = 0;
      out[4] = m10 * sy; out[5] = m11 * sy; out[6] = m12 * sy; out[7] = 0;
      out[8] = m20 * sz; out[9] = m21 * sz; out[10] = m22 * sz; out[11] = 0;
      out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
      return out;
    }
  };

  // Geometry Builder helper
  class GeoBuilder {
    constructor() {
      this.pos = [];
      this.norm = [];
      this.col = [];
      this.em = [];
    }

    addTri(p1, p2, p3, col, emissive = 0, customNormal = null) {
      let nx = 0, ny = 1, nz = 0;
      if (customNormal) {
        nx = customNormal[0]; ny = customNormal[1]; nz = customNormal[2];
      } else {
        const ax = p2[0] - p1[0], ay = p2[1] - p1[1], az = p2[2] - p1[2];
        const bx = p3[0] - p1[0], by = p3[1] - p1[1], bz = p3[2] - p1[2];
        nx = ay * bz - az * by;
        ny = az * bx - ax * bz;
        nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
      }
      this.pos.push(...p1, ...p2, ...p3);
      this.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
      this.col.push(...col, ...col, ...col);
      this.em.push(emissive, emissive, emissive);
    }

    addQuad(p1, p2, p3, p4, col, emissive = 0, customNormal = null) {
      this.addTri(p1, p2, p3, col, emissive, customNormal);
      this.addTri(p1, p3, p4, col, emissive, customNormal);
    }

    addBox(cx, cy, cz, w, h, d, col, emissive = 0) {
      const hw = w / 2, hh = h / 2, hd = d / 2;
      const x0 = cx - hw, x1 = cx + hw;
      const y0 = cy - hh, y1 = cy + hh;
      const z0 = cz - hd, z1 = cz + hd;
      // Front (+Z)
      this.addQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, emissive, [0, 0, 1]);
      // Back (-Z)
      this.addQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, emissive, [0, 0, -1]);
      // Right (+X)
      this.addQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, emissive, [1, 0, 0]);
      // Left (-X)
      this.addQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, emissive, [-1, 0, 0]);
      // Top (+Y)
      this.addQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, emissive, [0, 1, 0]);
      // Bottom (-Y)
      this.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, emissive, [0, -1, 0]);
    }

    addOctahedron(cx, cy, cz, rx, ry, rz, col, emissive = 0) {
      const top = [cx, cy + ry, cz];
      const bot = [cx, cy - ry, cz];
      const p0 = [cx + rx, cy, cz];
      const p1 = [cx, cy, cz + rz];
      const p2 = [cx - rx, cy, cz];
      const p3 = [cx, cy, cz - rz];
      const ring = [p0, p1, p2, p3];
      for (let i = 0; i < 4; i++) {
        const a = ring[i], b = ring[(i + 1) % 4];
        this.addTri(top, b, a, col, emissive);
        this.addTri(bot, a, b, col, emissive);
      }
    }

    addCone(cx, cy, cz, r, h, segs, col, emissive = 0) {
      const tip = [cx, cy + h, cz];
      const baseCenter = [cx, cy, cz];
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const p0 = [cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r];
        const p1 = [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r];
        this.addTri(tip, p1, p0, col, emissive);
        this.addTri(baseCenter, p0, p1, col, emissive, [0, -1, 0]);
      }
    }

    addCylinder(cx, cy, cz, r, h, segs, col, emissive = 0) {
      const y0 = cy - h / 2, y1 = cy + h / 2;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const x0 = cx + Math.cos(a0) * r, z0 = cz + Math.sin(a0) * r;
        const x1 = cx + Math.cos(a1) * r, z1 = cz + Math.sin(a1) * r;
        // Outward side normal: reverse theta order (p1 -> p0)
        this.addQuad([x1, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z1], col, emissive);
        // Top cap (+Y): center -> p1 -> p0
        this.addTri([cx, y1, cz], [x1, y1, z1], [x0, y1, z0], col, emissive, [0, 1, 0]);
        // Bottom cap (-Y): center -> p0 -> p1
        this.addTri([cx, y0, cz], [x0, y0, z0], [x1, y0, z1], col, emissive, [0, -1, 0]);
      }
    }
  }

  class Engine3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext('webgl', { antialias: true, alpha: false }) ||
                canvas.getContext('experimental-webgl');
      if (!this.gl) {
        throw new Error('WebGL not supported');
      }
      this.meshes = {};
      this.proj = Mat4.create();
      this.view = Mat4.create();
      this.model = Mat4.create();
      this.tmpMat = Mat4.create();

      this._initShader();
      this._buildMeshes();
      this.resize();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      this.aspect = this.canvas.width / Math.max(1, this.canvas.height);
    }

    _initShader() {
      const gl = this.gl;
      const vsSrc = `
        attribute vec3 aPos;
        attribute vec3 aNorm;
        attribute vec3 aCol;
        attribute float aEmissive;

        uniform mat4 uProj;
        uniform mat4 uView;
        uniform mat4 uModel;

        varying vec3 vWorldPos;
        varying vec3 vNorm;
        varying vec3 vCol;
        varying float vEmissive;
        varying float vViewDist;

        void main() {
          vec4 worldPos = uModel * vec4(aPos, 1.0);
          vec4 viewPos = uView * worldPos;
          gl_Position = uProj * viewPos;
          vWorldPos = worldPos.xyz;
          vNorm = normalize((uModel * vec4(aNorm, 0.0)).xyz);
          vCol = aCol;
          vEmissive = aEmissive;
          vViewDist = length(viewPos.xyz);
        }
      `;

      const fsSrc = `
        precision mediump float;

        varying vec3 vWorldPos;
        varying vec3 vNorm;
        varying vec3 vCol;
        varying float vEmissive;
        varying float vViewDist;

        uniform vec3 uFlashPos;
        uniform vec3 uFlashDir;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform vec3 uColorMul;
        uniform float uEmissiveAdd;
        uniform vec3 uTint;
        uniform float uUseTex;
        uniform float uAmbient;
        uniform float uBrightness;
        uniform vec4 uLavaLights[4];

        float hash3(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        void main() {
          vec3 baseCol = vCol * uColorMul;

          // Subtle procedural horror stone/grime variation
          if (uUseTex > 0.5) {
            float n = hash3(floor(vWorldPos * 3.2));
            float brick = sin(vWorldPos.x * 3.1) * sin(vWorldPos.y * 4.2) * sin(vWorldPos.z * 3.1);
            baseCol *= (0.82 + 0.24 * n + 0.08 * brick);
          }

          // Flashlight calculation
          vec3 toFrag = vWorldPos - uFlashPos;
          float dist = length(toFrag);
          vec3 dir = toFrag / max(dist, 0.001);
          float spotCos = dot(dir, normalize(uFlashDir));
          float cone = smoothstep(0.68, 0.96, spotCos);
          float atten = 1.0 / (1.0 + 0.045 * dist + 0.014 * dist * dist);

          vec3 N = normalize(vNorm);
          float ndotl = max(dot(N, -dir), 0.15);
          // Overhead dim horror light contribution
          float topLight = max(dot(N, vec3(0.15, 1.0, 0.1)), 0.0) * 0.25;

          float em = clamp(vEmissive + uEmissiveAdd, 0.0, 1.5);

          // Local flickering orange-red lava glow illuminating walls, floor & ceiling nearby
          vec3 lavaAdd = vec3(0.0);
          for (int i = 0; i < 4; i++) {
            float lInt = uLavaLights[i].w;
            if (lInt > 0.01) {
              vec3 toL = uLavaLights[i].xyz - vWorldPos;
              float d2 = dot(toL, toL);
              float att = lInt / (1.0 + 0.065 * d2);
              float nd = max(dot(N, normalize(toL)), 0.22);
              lavaAdd += vec3(1.0, 0.3, 0.06) * att * nd;
            }
          }

          vec3 lit = baseCol * (uAmbient + topLight + cone * atten * ndotl * 2.15) + baseCol * lavaAdd * 1.45;
          lit = mix(lit, baseCol * 1.4, clamp(em, 0.0, 1.0));

          // Exponential horror fog
          float fogFactor = 1.0 - exp(-uFogDensity * vViewDist);
          // Emissive eyes/items pierce fog slightly better
          fogFactor *= mix(1.0, 0.52, clamp(em, 0.0, 1.0));
          vec3 finalCol = mix(lit, uFogColor, clamp(fogFactor, 0.0, 1.0));
          finalCol *= uTint * uBrightness;

          gl_FragColor = vec4(finalCol, 1.0);
        }
      `;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.error(gl.getShaderInfoLog(s));
        }
        return s;
      };

      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      this.prog = prog;

      this.loc = {
        aPos: gl.getAttribLocation(prog, 'aPos'),
        aNorm: gl.getAttribLocation(prog, 'aNorm'),
        aCol: gl.getAttribLocation(prog, 'aCol'),
        aEmissive: gl.getAttribLocation(prog, 'aEmissive'),
        uProj: gl.getUniformLocation(prog, 'uProj'),
        uView: gl.getUniformLocation(prog, 'uView'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uFlashPos: gl.getUniformLocation(prog, 'uFlashPos'),
        uFlashDir: gl.getUniformLocation(prog, 'uFlashDir'),
        uFogColor: gl.getUniformLocation(prog, 'uFogColor'),
        uFogDensity: gl.getUniformLocation(prog, 'uFogDensity'),
        uColorMul: gl.getUniformLocation(prog, 'uColorMul'),
        uEmissiveAdd: gl.getUniformLocation(prog, 'uEmissiveAdd'),
        uTint: gl.getUniformLocation(prog, 'uTint'),
        uUseTex: gl.getUniformLocation(prog, 'uUseTex'),
        uAmbient: gl.getUniformLocation(prog, 'uAmbient'),
        uBrightness: gl.getUniformLocation(prog, 'uBrightness'),
        uLavaLights: gl.getUniformLocation(prog, 'uLavaLights')
      };

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
    }

    uploadMesh(builder) {
      const gl = this.gl;
      const count = builder.pos.length / 3;
      const makeBuf = (arr) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
        return b;
      };
      return {
        count,
        pos: makeBuf(builder.pos),
        norm: makeBuf(builder.norm),
        col: makeBuf(builder.col),
        em: makeBuf(builder.em)
      };
    }

    _buildMeshes() {
      // 1. Unit Box
      {
        const b = new GeoBuilder();
        b.addBox(0, 0, 0, 1, 1, 1, [1, 1, 1], 0);
        this.meshes.box = this.uploadMesh(b);
      }

      // 2. Rock Root Obstacle (돌뿌리)
      {
        const b = new GeoBuilder();
        b.addBox(0, 0.35, 0, 1.35, 0.7, 0.9, [0.24, 0.21, 0.22], 0);
        b.addCone(-0.38, 0.45, 0.05, 0.28, 0.78, 6, [0.3, 0.24, 0.22], 0);
        b.addCone(0.32, 0.42, -0.08, 0.32, 0.85, 6, [0.26, 0.2, 0.18], 0);
        b.addCone(0, 0.55, 0.1, 0.26, 0.92, 6, [0.35, 0.16, 0.16], 0.08);
        // Twisted roots
        b.addBox(-0.55, 0.2, 0.35, 0.45, 0.16, 0.7, [0.22, 0.15, 0.12], 0);
        b.addBox(0.5, 0.2, 0.35, 0.45, 0.16, 0.7, [0.22, 0.15, 0.12], 0);
        this.meshes.rockRoot = this.uploadMesh(b);
      }

      // 3. Slide Barrier (좁은 통로 - 위쪽 장애물, 아래로 슬라이딩)
      {
        const b = new GeoBuilder();
        // Side supports
        b.addBox(-0.95, 1.8, 0, 0.22, 3.6, 0.45, [0.25, 0.22, 0.24], 0);
        b.addBox(0.95, 1.8, 0, 0.22, 3.6, 0.45, [0.25, 0.22, 0.24], 0);
        // Heavy hanging slab blocking y = 1.02 .. 3.6
        b.addBox(0, 2.32, 0, 2.1, 2.6, 0.55, [0.28, 0.24, 0.27], 0);
        // Warning rusty iron bars + hazard red stripe at bottom edge
        b.addBox(0, 1.08, 0.29, 1.9, 0.14, 0.06, [0.75, 0.15, 0.18], 0.35);
        b.addBox(0, 1.08, -0.29, 1.9, 0.14, 0.06, [0.75, 0.15, 0.18], 0.35);
        this.meshes.slideBarrier = this.uploadMesh(b);
      }

      // 4. Obstacle Monster: Screamer Wraith (스크리머 망령)
      {
        const b = new GeoBuilder();
        // Floating tattered body
        b.addCone(0, 0.25, 0, 0.45, 1.55, 7, [0.68, 0.72, 0.78], 0.12);
        // Pale skull head
        b.addBox(0, 1.92, 0, 0.44, 0.52, 0.44, [0.85, 0.85, 0.9], 0.2);
        // Hollow glowing eyes & screaming mouth
        b.addBox(-0.1, 1.98, 0.23, 0.1, 0.1, 0.05, [0.95, 0.25, 0.35], 1.0);
        b.addBox(0.1, 1.98, 0.23, 0.1, 0.1, 0.05, [0.95, 0.25, 0.35], 1.0);
        b.addBox(0, 1.78, 0.23, 0.18, 0.16, 0.06, [0.08, 0.02, 0.04], 0);
        // Outstretched arms
        b.addBox(-0.55, 1.45, 0.25, 0.65, 0.14, 0.16, [0.75, 0.78, 0.85], 0.1);
        b.addBox(0.55, 1.45, 0.25, 0.65, 0.14, 0.16, [0.75, 0.78, 0.85], 0.1);
        this.meshes.monsterScreamer = this.uploadMesh(b);
      }

      // 5. Obstacle Monster: Shadow Crawler (그림자 크롤러)
      {
        const b = new GeoBuilder();
        b.addBox(0, 0.32, 0, 0.72, 0.34, 0.85, [0.14, 0.16, 0.14], 0);
        b.addBox(0, 0.38, 0.45, 0.38, 0.28, 0.32, [0.18, 0.2, 0.18], 0);
        // Toxic green glowing eyes
        b.addBox(-0.1, 0.42, 0.62, 0.09, 0.08, 0.05, [0.3, 1.0, 0.45], 1.0);
        b.addBox(0.1, 0.42, 0.62, 0.09, 0.08, 0.05, [0.3, 1.0, 0.45], 1.0);
        // Spider legs
        [-0.3, 0, 0.3].forEach((zOff) => {
          b.addBox(-0.52, 0.22, zOff, 0.55, 0.1, 0.1, [0.12, 0.12, 0.14], 0);
          b.addBox(0.52, 0.22, zOff, 0.55, 0.1, 0.1, [0.12, 0.12, 0.14], 0);
        });
        this.meshes.monsterCrawler = this.uploadMesh(b);
      }

      // 6. Obstacle Monster: Cursed Stalker (저주받은 마리오네트)
      {
        const b = new GeoBuilder();
        // Thin legs
        b.addBox(-0.16, 0.55, 0, 0.14, 1.1, 0.14, [0.18, 0.14, 0.2], 0);
        b.addBox(0.16, 0.55, 0, 0.14, 1.1, 0.14, [0.18, 0.14, 0.2], 0);
        // Torso
        b.addBox(0, 1.45, 0, 0.48, 0.78, 0.28, [0.24, 0.12, 0.22], 0);
        // Creepy mask head
        b.addBox(0, 2.08, 0, 0.38, 0.44, 0.36, [0.85, 0.78, 0.72], 0.12);
        b.addBox(-0.09, 2.12, 0.19, 0.08, 0.08, 0.04, [1.0, 0.2, 0.1], 1.0);
        b.addBox(0.09, 2.12, 0.19, 0.08, 0.08, 0.04, [1.0, 0.2, 0.1], 1.0);
        // Hanging twitching arms
        b.addBox(-0.38, 1.35, 0.15, 0.12, 0.85, 0.12, [0.2, 0.14, 0.2], 0);
        b.addBox(0.38, 1.35, 0.15, 0.12, 0.85, 0.12, [0.2, 0.14, 0.2], 0);
        this.meshes.monsterStalker = this.uploadMesh(b);
      }

      // 6b. Hell Demon Monster (지옥 악마)
      {
        const b = new GeoBuilder();
        // Muscular crimson-obsidian torso & legs
        b.addBox(-0.18, 0.55, 0, 0.22, 1.1, 0.22, [0.22, 0.05, 0.06], 0);
        b.addBox(0.18, 0.55, 0, 0.22, 1.1, 0.22, [0.22, 0.05, 0.06], 0);
        b.addBox(0, 1.48, 0, 0.78, 0.96, 0.44, [0.46, 0.07, 0.08], 0.1);
        // Glowing molten chest core
        b.addOctahedron(0, 1.52, 0.22, 0.18, 0.24, 0.08, [1.0, 0.45, 0.08], 1.1);
        // Bat-like obsidian wings
        b.addBox(-0.76, 1.65, -0.18, 0.82, 0.62, 0.08, [0.14, 0.04, 0.05], 0.05);
        b.addBox(0.76, 1.65, -0.18, 0.82, 0.62, 0.08, [0.14, 0.04, 0.05], 0.05);
        // Horned Demon Head
        b.addBox(0, 2.22, 0.04, 0.46, 0.48, 0.44, [0.58, 0.09, 0.1], 0.15);
        b.addCone(-0.2, 2.46, 0.02, 0.09, 0.48, 5, [0.12, 0.04, 0.05], 0);
        b.addCone(0.2, 2.46, 0.02, 0.09, 0.48, 5, [0.12, 0.04, 0.05], 0);
        // Burning yellow-orange eyes & teeth
        b.addBox(-0.11, 2.27, 0.27, 0.1, 0.07, 0.04, [1.0, 0.78, 0.15], 1.3);
        b.addBox(0.11, 2.27, 0.27, 0.1, 0.07, 0.04, [1.0, 0.78, 0.15], 1.3);
        b.addBox(0, 2.06, 0.27, 0.24, 0.08, 0.04, [0.95, 0.88, 0.8], 0.4);
        // Clawed arms reaching forward (+Z)
        b.addBox(-0.52, 1.5, 0.24, 0.18, 0.2, 0.65, [0.42, 0.06, 0.08], 0.1);
        b.addBox(0.52, 1.5, 0.24, 0.18, 0.2, 0.65, [0.42, 0.06, 0.08], 0.1);
        this.meshes.monsterDemon = this.uploadMesh(b);
      }

      // 6c. Backrooms Hazmat Agent (백룸 전용 요원 — 노란 방호복 + 방독면)
      {
        const b = new GeoBuilder();
        const suitY = [0.96, 0.78, 0.1];
        const trimB = [0.1, 0.11, 0.12];
        // Yellow hazmat boots & legs
        b.addBox(-0.17, 0.52, 0, 0.22, 1.04, 0.24, suitY, 0.08);
        b.addBox(0.17, 0.52, 0, 0.22, 1.04, 0.24, suitY, 0.08);
        b.addBox(-0.17, 0.1, 0.04, 0.24, 0.2, 0.3, trimB, 0);
        b.addBox(0.17, 0.1, 0.04, 0.24, 0.2, 0.3, trimB, 0);
        // Yellow hazmat torso + black oxygen tank & harness
        b.addBox(0, 1.4, 0, 0.66, 0.86, 0.38, suitY, 0.08);
        b.addBox(0, 1.42, -0.24, 0.36, 0.58, 0.16, trimB, 0);
        b.addBox(-0.2, 1.4, 0.2, 0.08, 0.84, 0.05, trimB, 0);
        b.addBox(0.2, 1.4, 0.2, 0.08, 0.84, 0.05, trimB, 0);
        // Yellow hazmat arms + black gloves
        b.addBox(-0.44, 1.38, 0.12, 0.18, 0.74, 0.2, suitY, 0.08);
        b.addBox(0.44, 1.38, 0.12, 0.18, 0.74, 0.2, suitY, 0.08);
        b.addBox(-0.44, 0.98, 0.16, 0.19, 0.16, 0.22, trimB, 0);
        b.addBox(0.44, 0.98, 0.16, 0.19, 0.16, 0.22, trimB, 0);
        // Yellow hood + Black full-face Gas Mask (+Z face!)
        b.addBox(0, 2.04, 0, 0.48, 0.48, 0.46, suitY, 0.08);
        b.addBox(0, 2.02, 0.22, 0.38, 0.36, 0.1, trimB, 0);
        // Visor lenses (eerie toxic-green tint)
        b.addBox(-0.09, 2.08, 0.28, 0.12, 0.1, 0.03, [0.25, 0.95, 0.42], 0.9);
        b.addBox(0.09, 2.08, 0.28, 0.12, 0.1, 0.03, [0.25, 0.95, 0.42], 0.9);
        // Twin Gas Mask Respirator Filter Canisters
        b.addBox(-0.1, 1.92, 0.3, 0.12, 0.12, 0.14, [0.16, 0.28, 0.18], 0.15);
        b.addBox(0.1, 1.92, 0.3, 0.12, 0.12, 0.14, [0.16, 0.28, 0.18], 0.15);
        this.meshes.monsterAgent = this.uploadMesh(b);
      }

      // 6c. Ceiling Magma Sac / Telegraph Fissure (천장 용암 예고 오브젝트)
      {
        const b = new GeoBuilder();
        b.addBox(0, 0.28, 0, 1.5, 0.22, 1.5, [0.18, 0.05, 0.04], 0.2);
        b.addOctahedron(0, 0.02, 0, 0.62, 0.42, 0.62, [1.0, 0.38, 0.06], 1.2);
        b.addCone(0, -0.45, 0, 0.2, 0.35, 6, [1.0, 0.62, 0.15], 1.3);
        this.meshes.lavaSac = this.uploadMesh(b);
      }

      // 7. Chasing Horror Monster (뒤에서 쫓아오는 거대 괴물/귀신)
      {
        const b = new GeoBuilder();
        // Hulking dark torso
        b.addBox(0, 1.65, 0, 1.15, 1.35, 0.72, [0.09, 0.06, 0.09], 0);
        // Glowing bloody rib markings
        b.addBox(0, 1.65, 0.37, 0.65, 0.12, 0.04, [0.85, 0.08, 0.14], 0.75);
        b.addBox(0, 1.42, 0.37, 0.5, 0.1, 0.04, [0.85, 0.08, 0.14], 0.75);
        // Skull / Horned head
        b.addBox(0, 2.58, 0.08, 0.64, 0.66, 0.62, [0.16, 0.12, 0.15], 0);
        b.addCone(-0.28, 2.86, 0, 0.12, 0.55, 5, [0.25, 0.08, 0.1], 0.2);
        b.addCone(0.28, 2.86, 0, 0.12, 0.55, 5, [0.25, 0.08, 0.1], 0.2);
        // Piercing glowing crimson eyes
        b.addBox(-0.15, 2.62, 0.4, 0.13, 0.09, 0.05, [1.0, 0.1, 0.12], 1.3);
        b.addBox(0.15, 2.62, 0.4, 0.13, 0.09, 0.05, [1.0, 0.1, 0.12], 1.3);
        // Jagged jaw
        b.addBox(0, 2.38, 0.4, 0.36, 0.14, 0.06, [0.75, 0.72, 0.72], 0.25);
        // Legs
        b.addBox(-0.34, 0.55, 0, 0.34, 1.1, 0.36, [0.08, 0.06, 0.08], 0);
        b.addBox(0.34, 0.55, 0, 0.34, 1.1, 0.36, [0.08, 0.06, 0.08], 0);
        // Long reaching claws forward (+Z)
        b.addBox(-0.74, 1.75, 0.48, 0.26, 0.26, 1.05, [0.12, 0.08, 0.1], 0);
        b.addBox(0.74, 1.75, 0.48, 0.26, 0.26, 1.05, [0.12, 0.08, 0.1], 0);
        b.addCone(-0.74, 1.75, 1.15, 0.12, 0.35, 4, [0.65, 0.12, 0.15], 0.4);
        b.addCone(0.74, 1.75, 1.15, 0.12, 0.35, 4, [0.65, 0.12, 0.15], 0.4);
        this.meshes.chaserMonster = this.uploadMesh(b);
      }

      // 8. Item Meshes (7 distinct recognizable 3D icons)
      // Stamina: glowing green-yellow bolt/crystal
      {
        const b = new GeoBuilder();
        b.addBox(0, 0.18, 0, 0.22, 0.38, 0.14, [0.35, 1.0, 0.55], 0.85);
        b.addBox(-0.08, -0.1, 0, 0.22, 0.36, 0.14, [0.85, 1.0, 0.3], 0.85);
        this.meshes.item_stamina = this.uploadMesh(b);
      }
      // Purple Clock (upright classic alarm/pocket clock face on XY plane, readable front & back)
      {
        const b = new GeoBuilder();
        // Upright purple outer bezel & top crown/bells
        b.addBox(0, 0, 0, 0.72, 0.72, 0.16, [0.58, 0.2, 0.95], 0.75);
        b.addBox(0, 0, 0, 0.82, 0.52, 0.14, [0.58, 0.2, 0.95], 0.75);
        b.addBox(0, 0, 0, 0.52, 0.82, 0.14, [0.58, 0.2, 0.95], 0.75);
        // Top alarm bells + crown
        b.addBox(0, 0.48, 0, 0.14, 0.14, 0.12, [0.95, 0.8, 0.3], 0.9);
        b.addBox(-0.3, 0.42, 0, 0.18, 0.12, 0.12, [0.75, 0.4, 1.0], 0.85);
        b.addBox(0.3, 0.42, 0, 0.18, 0.12, 0.12, [0.75, 0.4, 1.0], 0.85);
        // Bright white dial faces (front +Z and back -Z)
        b.addBox(0, 0, 0.09, 0.54, 0.54, 0.03, [0.96, 0.94, 1.0], 0.95);
        b.addBox(0, 0, -0.09, 0.54, 0.54, 0.03, [0.96, 0.94, 1.0], 0.95);
        // Distinct dark purple clock hands (12 o'clock & 3 o'clock) on both sides
        b.addBox(0, 0.12, 0.115, 0.06, 0.24, 0.03, [0.22, 0.05, 0.38], 0.4);
        b.addBox(0.09, 0, 0.115, 0.18, 0.06, 0.03, [0.22, 0.05, 0.38], 0.4);
        b.addBox(0, 0.12, -0.115, 0.06, 0.24, 0.03, [0.22, 0.05, 0.38], 0.4);
        b.addBox(-0.09, 0, -0.115, 0.18, 0.06, 0.03, [0.22, 0.05, 0.38], 0.4);
        this.meshes.item_clock = this.uploadMesh(b);
      }
      // Blue Shield (classic wide-shouldered pointed Heater Shield with silver-cyan trim)
      {
        const b = new GeoBuilder();
        // Metallic silver-blue outer frame
        b.addBox(0, 0.22, 0, 0.68, 0.42, 0.11, [0.68, 0.9, 1.0], 0.85);
        b.addBox(0, -0.06, 0, 0.52, 0.22, 0.11, [0.68, 0.9, 1.0], 0.85);
        b.addBox(0, -0.24, 0, 0.32, 0.18, 0.11, [0.68, 0.9, 1.0], 0.85);
        b.addBox(0, -0.38, 0, 0.14, 0.14, 0.11, [0.68, 0.9, 1.0], 0.85);
        // Deep royal-blue inner shield plate (front + back)
        b.addBox(0, 0.22, 0, 0.54, 0.32, 0.14, [0.12, 0.42, 0.98], 0.95);
        b.addBox(0, -0.05, 0, 0.38, 0.18, 0.14, [0.12, 0.42, 0.98], 0.95);
        b.addBox(0, -0.22, 0, 0.2, 0.14, 0.14, [0.12, 0.42, 0.98], 0.95);
        // Bright glowing emblem center diamond
        b.addOctahedron(0, 0.12, 0, 0.14, 0.18, 0.11, [0.85, 0.98, 1.0], 1.15);
        this.meshes.item_shield = this.uploadMesh(b);
      }
      // Heart
      {
        const b = new GeoBuilder();
        b.addBox(-0.14, 0.14, 0, 0.26, 0.26, 0.18, [1.0, 0.2, 0.32], 0.9);
        b.addBox(0.14, 0.14, 0, 0.26, 0.26, 0.18, [1.0, 0.2, 0.32], 0.9);
        b.addOctahedron(0, -0.04, 0, 0.28, 0.28, 0.14, [1.0, 0.15, 0.28], 0.9);
        this.meshes.item_heart = this.uploadMesh(b);
      }
      // Sky-blue Round Ice Shard (spherical glowing frost orb + crisp ice crystal spikes)
      {
        const b = new GeoBuilder();
        b.addOctahedron(0, 0, 0, 0.34, 0.34, 0.34, [0.42, 0.92, 1.0], 1.0);
        b.addOctahedron(0, 0, 0, 0.26, 0.46, 0.26, [0.75, 0.98, 1.0], 1.05);
        b.addOctahedron(0, 0, 0, 0.46, 0.24, 0.24, [0.75, 0.98, 1.0], 1.05);
        b.addOctahedron(0, 0, 0, 0.24, 0.24, 0.46, [0.75, 0.98, 1.0], 1.05);
        this.meshes.item_ice = this.uploadMesh(b);
      }
      // Pistol Pickup
      {
        const b = new GeoBuilder();
        b.addBox(0.05, 0.1, 0, 0.52, 0.16, 0.12, [0.75, 0.78, 0.84], 0.65);
        b.addBox(-0.12, -0.1, 0, 0.15, 0.26, 0.11, [0.45, 0.32, 0.22], 0.5);
        b.addBox(0.28, 0.2, 0, 0.06, 0.05, 0.05, [1.0, 0.8, 0.2], 1.1);
        this.meshes.item_pistol = this.uploadMesh(b);
      }
      // Bazooka Pickup (strictly horizontal X-axis heavy tube — NO vertical Y cross!)
      {
        const b = new GeoBuilder();
        // Main olive-green horizontal launcher barrel along X
        b.addBox(0, 0.05, 0, 0.96, 0.24, 0.24, [0.24, 0.52, 0.22], 0.65);
        // Dark metallic muzzle ring & rear vent ring along X
        b.addBox(0.42, 0.05, 0, 0.14, 0.3, 0.3, [0.2, 0.22, 0.24], 0.45);
        b.addBox(-0.46, 0.05, 0, 0.12, 0.28, 0.28, [0.18, 0.2, 0.22], 0.45);
        // Bright orange-red warhead tip protruding forward along +X
        b.addBox(0.56, 0.05, 0, 0.18, 0.16, 0.16, [1.0, 0.34, 0.12], 1.1);
        this.meshes.item_bazooka = this.uploadMesh(b);
      }

      // 9. First-person Pistol & Bazooka Viewmodels
      {
        const b = new GeoBuilder();
        b.addBox(0, 0, -0.18, 0.09, 0.11, 0.42, [0.26, 0.28, 0.32], 0.12);
        b.addBox(0, -0.11, 0.0, 0.08, 0.16, 0.11, [0.18, 0.14, 0.12], 0.05);
        b.addBox(0, 0.07, -0.35, 0.025, 0.025, 0.04, [0.3, 1.0, 0.5], 1.0);
        this.meshes.fpPistol = this.uploadMesh(b);
      }
      {
        const b = new GeoBuilder();
        b.addBox(0, 0, -0.35, 0.18, 0.18, 1.05, [0.22, 0.3, 0.2], 0.12);
        b.addBox(0, 0, -0.88, 0.22, 0.22, 0.12, [0.16, 0.16, 0.18], 0.1);
        b.addBox(0, 0.02, -0.92, 0.11, 0.11, 0.16, [0.95, 0.25, 0.15], 0.9);
        this.meshes.fpBazooka = this.uploadMesh(b);
      }

      // 10. Sphere/Octa for Explosion & Rocket
      {
        const b = new GeoBuilder();
        b.addOctahedron(0, 0, 0, 1, 1, 1, [1, 0.55, 0.15], 1.3);
        this.meshes.explosion = this.uploadMesh(b);
      }
    }

    beginFrame(eye, target, up, fovDeg, fogColor, fogDensity, flashPos, flashDir, tint = [1, 1, 1], ambient = 0.09, brightness = 1.25) {
      const gl = this.gl;
      this.resize();
      gl.clearColor(fogColor[0], fogColor[1], fogColor[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      Mat4.perspective(this.proj, (fovDeg * Math.PI) / 180, this.aspect, 0.1, 120);
      Mat4.lookAt(this.view, eye, target, up);

      gl.uniformMatrix4fv(this.loc.uProj, false, this.proj);
      gl.uniformMatrix4fv(this.loc.uView, false, this.view);
      gl.uniform3fv(this.loc.uFlashPos, flashPos);
      gl.uniform3fv(this.loc.uFlashDir, flashDir);
      gl.uniform3fv(this.loc.uFogColor, fogColor);
      gl.uniform1f(this.loc.uFogDensity, fogDensity);
      gl.uniform3fv(this.loc.uTint, tint);
      gl.uniform1f(this.loc.uAmbient, ambient);
      gl.uniform1f(this.loc.uBrightness, brightness);
      gl.uniform4fv(this.loc.uLavaLights, new Float32Array(16));
    }

    setLavaLights(lights) {
      const buf = new Float32Array(16);
      for (let i = 0; i < Math.min(4, lights.length); i++) {
        const l = lights[i];
        buf[i * 4 + 0] = l[0];
        buf[i * 4 + 1] = l[1];
        buf[i * 4 + 2] = l[2];
        buf[i * 4 + 3] = l[3];
      }
      this.gl.uniform4fv(this.loc.uLavaLights, buf);
    }

    beginViewModelPass() {
      const gl = this.gl;
      gl.clear(gl.DEPTH_BUFFER_BIT);
      Mat4.perspective(this.proj, (62 * Math.PI) / 180, this.aspect, 0.04, 10);
      Mat4.identity(this.view);
      gl.uniformMatrix4fv(this.loc.uProj, false, this.proj);
      gl.uniformMatrix4fv(this.loc.uView, false, this.view);
      gl.uniform3f(this.loc.uFlashPos, 0, 0.1, 0.2);
      gl.uniform3f(this.loc.uFlashDir, 0, 0, -1);
      gl.uniform1f(this.loc.uFogDensity, 0.02);
      gl.uniform1f(this.loc.uAmbient, 0.36);
    }

    drawMesh(mesh, tx, ty, tz, rx, ry, rz, sx, sy, sz, colorMul = [1, 1, 1], emissiveAdd = 0, useTex = false) {
      const gl = this.gl;
      Mat4.compose(this.model, tx, ty, tz, rx, ry, rz, sx, sy, sz);
      gl.uniformMatrix4fv(this.loc.uModel, false, this.model);
      gl.uniform3fv(this.loc.uColorMul, colorMul);
      gl.uniform1f(this.loc.uEmissiveAdd, emissiveAdd);
      gl.uniform1f(this.loc.uUseTex, useTex ? 1.0 : 0.0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pos);
      gl.enableVertexAttribArray(this.loc.aPos);
      gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.norm);
      gl.enableVertexAttribArray(this.loc.aNorm);
      gl.vertexAttribPointer(this.loc.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.col);
      gl.enableVertexAttribArray(this.loc.aCol);
      gl.vertexAttribPointer(this.loc.aCol, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.em);
      gl.enableVertexAttribArray(this.loc.aEmissive);
      gl.vertexAttribPointer(this.loc.aEmissive, 1, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    drawBox(tx, ty, tz, w, h, d, ry = 0, color = [0.5, 0.5, 0.5], emissive = 0, useTex = true, rx = 0, rz = 0) {
      this.drawMesh(this.meshes.box, tx, ty, tz, rx, ry, rz, w, h, d, color, emissive, useTex);
    }
  }

  window.Engine3D = Engine3D;
  window.GeoBuilder = GeoBuilder;
})();
