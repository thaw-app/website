'use client';

import { useEffect, useRef } from 'react';

// A corner of the square the two triangles cover.
const vertex = `attribute vec2 corner;void main(){gl_Position=vec4(corner,0.,1.);}`;

// Slow smoke read as a halftone: a soft field, warped by itself, sampled once at the middle of
// each cell of a grid turned 45 degrees, and each cell's dot as large as the field is there.
const fragment = `
precision highp float;
uniform float time;
uniform float scale;
uniform float cell;
uniform float reach;
uniform vec3 tint;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float smoke(vec2 p){
  vec2 pull=vec2(soft(p+vec2(0.,time*.5)),soft(p+vec2(5.2,-time*.35)));
  return soft(p+2.4*pull+vec2(time*.22,0.));
}
void main(){
  vec2 at=gl_FragCoord.xy/scale;
  vec2 grid=vec2(at.x-at.y,at.x+at.y)*.7071/cell;
  vec2 mid=floor(grid)+.5;
  vec2 where=vec2(mid.x+mid.y,mid.y-mid.x)*.7071*cell;
  float lit=smoothstep(.36,.74,smoke(where*vec2(.002,.0046)*reach));
  float edge=1.1/cell;
  float ink=1.-smoothstep(lit*.54-edge,lit*.54+edge,length(grid-mid));
  gl_FragColor=vec4(tint,1.)*ink*step(.02,lit);
}`;

// The side of a cell in CSS pixels, how many device pixels are drawn for one at most, and how
// much of a second of the field passes in a second.
const cell = 7;
const sharpest = 1.5;
const pace = 0.1;
// The width the field is drawn for; narrower than this it is seen from further off.
const wide = 1100;

/** The colour of text at an element as red, green and blue from 0 to 1, however it was written. */
function textColour(element: Element): [number, number, number] {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return [1, 1, 1];
  context.fillStyle = getComputedStyle(element).color;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return [red / 255, green / 255, blue / 255];
}

/**
 * A field of dots that drifts like smoke, for whatever stands over it to be read against. The
 * dots are in the colour text has where the field stands, and how faint it is is its
 * container's to say. It is drawn only while it is on screen, and stays still for a reader who
 * asked for less motion.
 */
export function HalftoneField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's useProgram, not a hook
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const time = gl.getUniformLocation(program, 'time');
    const scale = gl.getUniformLocation(program, 'scale');
    const reach = gl.getUniformLocation(program, 'reach');
    gl.uniform3fv(gl.getUniformLocation(program, 'tint'), textColour(canvas));
    gl.uniform1f(gl.getUniformLocation(program, 'cell'), cell);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let visible = false;

    const draw = (now: number) => {
      gl.uniform1f(time, still ? 0 : (now / 1000) * pace);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => {
      draw(now);
      if (visible && !still) frame = requestAnimationFrame(loop);
    };
    const size = () => {
      const sharp = Math.min(sharpest, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * sharp);
      canvas.height = Math.round(canvas.clientHeight * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(scale, sharp);
      // A narrow screen sees more of the field, so it has both light and dark in it too.
      gl.uniform1f(reach, Math.min(2.4, Math.max(1, wide / Math.max(1, canvas.clientWidth))));
      draw(performance.now());
    };

    const sized = new ResizeObserver(size);
    sized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(loop);
    });
    seen.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      // The context is the canvas's for good, so it is kept: in development the effect runs twice.
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
