import { useEffect, useRef } from "react";

const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

/**
 * Full-bleed fragment-shader canvas.
 * - renders at a fraction of device resolution (`scale`) to stay cheap
 * - pauses itself when scrolled out of view
 * - `uniforms(time)` is called every frame and may return numbers or vec2/3/4 arrays
 */
export default function ShaderCanvas({ frag, uniforms, scale = 0.5, className = "", style }) {
  const canvasRef = useRef(null);
  const uniformsRef = useRef(uniforms);
  uniformsRef.current = uniforms;

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true, powerPreference: "low-power" });
    if (!gl) return undefined;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
      return s;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program));
      return undefined;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);

    const locations = {};
    const loc = (name) => (name in locations ? locations[name] : (locations[name] = gl.getUniformLocation(program, name)));

    let width = 1;
    let height = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(canvas.clientWidth * dpr * scale));
      height = Math.max(1, Math.round(canvas.clientHeight * dpr * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let visible = true;
    let frame = 0;

    const draw = (now) => {
      const time = reduceMotion ? 8 : (now - start) / 1000;
      gl.uniform2f(loc("uRes"), width, height);
      gl.uniform1f(loc("uTime"), time);
      const values = uniformsRef.current ? uniformsRef.current(time) : null;
      if (values) {
        for (const key in values) {
          const v = values[key];
          const l = loc(key);
          if (!l) continue;
          if (typeof v === "number") gl.uniform1f(l, v);
          else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
          else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
          else if (v.length === 4) gl.uniform4f(l, v[0], v[1], v[2], v[3]);
        }
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now) => {
      frame = 0;
      if (!visible) return;
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const intersection = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(loop);
      },
      { rootMargin: "120px" }
    );
    intersection.observe(canvas);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [frag, scale]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", height: "100%", ...style }}
    />
  );
}
