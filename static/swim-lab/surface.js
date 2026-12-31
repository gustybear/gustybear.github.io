/** Smooth, depth-tested surface layer for the procedural swimmer. */
const finite3 = (v) =>
  Array.isArray(v) &&
  v.length >= 3 &&
  Number.isFinite(v[0]) &&
  Number.isFinite(v[1]) &&
  Number.isFinite(v[2]);
function materialGroup([r, g, b]) {
  if (r > 90 && r > g * 1.08 && g > b * 1.03) return "skin";
  if (Math.max(r, g, b) < 80) return "dark";
  if (r < g * 0.7 && g > 70) return "fabric";
  return Math.round(r / 24) + ":" + Math.round(g / 24) + ":" + Math.round(b / 24);
}
const pointKey = (p, m) =>
  m + "/" + Math.round(p[0] * 1e6) + "," + Math.round(p[1] * 1e6) + "," + Math.round(p[2] * 1e6);
const validFace = (f) =>
  f && f.points?.length >= 3 && f.points.every(finite3) && finite3(f.baseColor);
function topology(faces) {
  const map = new Map(),
    records = [];
  let vertexCount = 0;
  for (let i = 0; i < faces.length; i++) {
    const f = faces[i];
    if (!validFace(f)) continue;
    const group = materialGroup(f.baseColor);
    const ids = Int32Array.from(f.points, (p) => {
      const key = pointKey(p, group);
      if (!map.has(key)) map.set(key, map.size);
      return map.get(key);
    });
    records.push({ index: i, count: f.points.length, group, ids, unique: [...new Set(ids)] });
    vertexCount += (f.points.length - 2) * 3;
  }
  return { records, faceCount: faces.length, vertexCount, sums: new Float32Array(map.size * 3) };
}
function compatible(cache, faces) {
  if (!cache || cache.faceCount !== faces.length || cache.records.length !== faces.length)
    return false;
  for (const r of cache.records) {
    const f = faces[r.index];
    if (!validFace(f) || f.points.length !== r.count || materialGroup(f.baseColor) !== r.group)
      return false;
  }
  return true;
}
/** Pack triangles. Pass the previous result to cache stable procedural connectivity. */
export function packSurface(faces, reuse = new Float32Array(0)) {
  const cache = compatible(reuse?.topology, faces) ? reuse.topology : topology(faces);
  const sums = cache.sums;
  sums.fill(0);
  for (const r of cache.records) {
    const f = faces[r.index],
      p = f.points,
      a = p[0];
    let area = 0;
    for (let j = 1; j < p.length - 1; j++) {
      const b = p[j],
        c = p[j + 1],
        ux = b[0] - a[0],
        uy = b[1] - a[1],
        uz = b[2] - a[2],
        vx = c[0] - a[0],
        vy = c[1] - a[1],
        vz = c[2] - a[2];
      area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * 0.5;
    }
    let n = f.normal;
    if (!finite3(n)) {
      const b = p[1],
        c = p[2],
        ux = b[0] - a[0],
        uy = b[1] - a[1],
        uz = b[2] - a[2],
        vx = c[0] - a[0],
        vy = c[1] - a[1],
        vz = c[2] - a[2];
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    }
    let length = Math.hypot(n[0], n[1], n[2]);
    if (length < 1e-12) {
      n = [0, 1, 0];
      length = 1;
    }
    const weight = Math.max(area, 1e-12) / length;
    for (const id of r.unique) {
      const k = id * 3;
      sums[k] += n[0] * weight;
      sums[k + 1] += n[1] * weight;
      sums[k + 2] += n[2] * weight;
    }
  }
  for (let i = 0; i < sums.length; i += 3) {
    const length = Math.hypot(sums[i], sums[i + 1], sums[i + 2]);
    if (length > 1e-12) {
      sums[i] /= length;
      sums[i + 1] /= length;
      sums[i + 2] /= length;
    } else {
      sums[i] = 0;
      sums[i + 1] = 1;
      sums[i + 2] = 0;
    }
  }
  const floatCount = cache.vertexCount * 9;
  const old = reuse instanceof Float32Array ? reuse : reuse?.buffer;
  const buffer =
    old instanceof Float32Array && old.length >= floatCount
      ? old
      : new Float32Array(Math.max(1024, 2 ** Math.ceil(Math.log2(Math.max(1, floatCount)))));
  let offset = 0;
  for (const r of cache.records) {
    const f = faces[r.index],
      red = Math.max(0, Math.min(255, f.baseColor[0])) / 255,
      green = Math.max(0, Math.min(255, f.baseColor[1])) / 255,
      blue = Math.max(0, Math.min(255, f.baseColor[2])) / 255;
    for (let j = 1; j < f.points.length - 1; j++)
      for (let corner = 0; corner < 3; corner++) {
        const index = corner === 0 ? 0 : corner === 1 ? j : j + 1,
          p = f.points[index],
          k = r.ids[index] * 3;
        buffer[offset++] = p[0];
        buffer[offset++] = p[1];
        buffer[offset++] = p[2];
        buffer[offset++] = sums[k];
        buffer[offset++] = sums[k + 1];
        buffer[offset++] = sums[k + 2];
        buffer[offset++] = red;
        buffer[offset++] = green;
        buffer[offset++] = blue;
      }
  }
  return { buffer, vertexCount: cache.vertexCount, floatCount, topology: cache };
}
const VERTEX = `
attribute vec3 aPosition, aNormal, aColor;
uniform highp vec3 uTarget, uRight, uUp;
uniform mediump vec3 uBack;
uniform vec2 uSize, uOrigin;
uniform float uScale, uOrthographic;
varying mediump vec3 vNormal, vColor, vPosition;
void main() {
  vec3 delta=aPosition-uTarget;
  float depth=dot(delta,uBack);
  float w=mix(max(.35,1.0-depth/13.0),1.0,uOrthographic);
  vec2 projected=vec2(dot(delta,uRight),-dot(delta,uUp))*uScale;
  vec2 clip=(projected+(uOrigin-.5*uSize)*w)/uSize*vec2(2.0,-2.0);
  gl_Position=vec4(clip,-depth/16.0,w);
  vNormal=aNormal; vColor=aColor; vPosition=aPosition;
}`;
const FRAGMENT = `
precision mediump float;
uniform mediump vec3 uBack;
varying mediump vec3 vNormal, vColor, vPosition;
void main() {
  vec3 n=normalize(vNormal);
  vec3 key=normalize(vec3(-.35,.85,.5));
  vec3 fill=normalize(vec3(.45,-.6,.65));
  vec3 view=normalize(uBack);
  float diffuse=.36+.52*max(0.0,dot(n,key))+.26*max(0.0,dot(n,fill));
  float bright=max(max(vColor.r,vColor.g),vColor.b);
  float wet=mix(.10,.17,smoothstep(.2,.75,bright));
  float specular=pow(max(0.0,dot(n,normalize(key+view))),32.0)*wet;
  float rim=pow(1.0-max(0.0,dot(n,view)),3.0)*.05;
  vec3 rgb=vColor*diffuse+vec3(.85,.94,1.0)*(specular+rim);
  float water=clamp((-vPosition.y-.025)*.25,0.0,.12);
  gl_FragColor=vec4(clamp(mix(rgb,vec3(.20,.62,.72),water),0.0,1.0),1.0);
}`;

/** Returns null when unavailable; draw returns false while the context is lost. */
export function createSurfaceRenderer(ownerDocument) {
  let canvas, gl;
  try {
    canvas = ownerDocument.createElement("canvas");
    gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
  } catch {
    return null;
  }
  if (!gl) return null;
  let program = null,
    vertexBuffer = null,
    locations = null,
    disposed = false,
    lost = false;
  let packed = new Float32Array(0),
    capacity = 0;
  function initialize() {
    const shaders = [];
    try {
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
      ]) {
        const shader = gl.createShader(type);
        if (!shader) throw new Error("Shader allocation failed");
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error("Shader compilation failed");
      }
      program = gl.createProgram();
      if (!program) throw new Error("Program allocation failed");
      shaders.forEach((shader) => gl.attachShader(program, shader));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader link failed");
      vertexBuffer = gl.createBuffer();
      if (!vertexBuffer) throw new Error("Buffer allocation failed");
      locations = {};
      for (const name of ["aPosition", "aNormal", "aColor"])
        locations[name] = gl.getAttribLocation(program, name);
      for (const name of [
        "uTarget",
        "uBack",
        "uRight",
        "uUp",
        "uSize",
        "uOrigin",
        "uScale",
        "uOrthographic",
      ])
        locations[name] = gl.getUniformLocation(program, name);
      capacity = 0;
      return true;
    } catch {
      if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
      if (program) gl.deleteProgram(program);
      vertexBuffer = null;
      program = null;
      locations = null;
      return false;
    } finally {
      shaders.forEach((shader) => gl.deleteShader(shader));
    }
  }
  if (!initialize()) return null;
  function onLost(event) {
    event.preventDefault();
    lost = true;
    program = null;
    vertexBuffer = null;
    locations = null;
  }
  function onRestored() {
    if (!disposed) {
      lost = false;
      initialize();
    }
  }
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  function draw(faces, camera, width, height, pixelRatio = 1) {
    if (disposed || lost || !program || gl.isContextLost()) return false;
    const w = Math.max(1, Math.round(width * pixelRatio)),
      h = Math.max(1, Math.round(height * pixelRatio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const data = packSurface(faces, packed);
    packed = data;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    if (capacity < data.buffer.byteLength) {
      gl.bufferData(gl.ARRAY_BUFFER, data.buffer.byteLength, gl.DYNAMIC_DRAW);
      capacity = data.buffer.byteLength;
    }
    if (data.floatCount)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.buffer.subarray(0, data.floatCount));
    for (const [i, name] of ["aPosition", "aNormal", "aColor"].entries()) {
      gl.enableVertexAttribArray(locations[name]);
      gl.vertexAttribPointer(locations[name], 3, gl.FLOAT, false, 36, i * 12);
    }
    for (const [name, value] of [
      ["uTarget", camera.target],
      ["uBack", camera.back],
      ["uRight", camera.right],
      ["uUp", camera.up],
    ])
      gl.uniform3fv(locations[name], value);
    gl.uniform2f(locations.uSize, width, height);
    gl.uniform2fv(locations.uOrigin, camera.origin);
    gl.uniform1f(locations.uScale, camera.scale);
    gl.uniform1f(locations.uOrthographic, camera.orthographic ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, data.vertexCount);
    return !gl.isContextLost();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
    if (program) gl.deleteProgram(program);
    vertexBuffer = null;
    program = null;
    packed = new Float32Array(0);
    canvas.width = 1;
    canvas.height = 1;
  }
  return { canvas, draw, dispose };
}
