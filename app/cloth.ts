// The stage light is fixed. Cache one draped sheet at full width, then gather
// its rows along the moving draw-line. No new textures or full-frame pixel
// reads in the animation loop.
type Sheet = HTMLCanvasElement;
const tau = Math.PI * 2;
const clamp = (x: number) => Math.max(0, Math.min(x, 1));
const smooth = (x: number) => x*x*(3-2*x);

function foldFabric(image: HTMLImageElement, w: number, h: number): Sheet {
  const sheet = document.createElement('canvas');
  sheet.width = w;
  sheet.height = h;
  const ctx = sheet.getContext('2d')!;
  // Mirror the actual cloth at its selvages. A join never cuts a stripe.
  const tile = document.createElement('canvas');
  const tw = image.naturalWidth, th = image.naturalHeight;
  tile.width = tw; tile.height = th;
  const sampler = tile.getContext('2d')!;
  sampler.drawImage(image, 0, 0);
  const wool = sampler.getImageData(0, 0, tw, th).data;
  const pixels = ctx.createImageData(w, h);
  const { data } = pixels;
  const repeat = (x: number, size: number) => {
    const n = Math.floor(Math.abs(x)) % (size * 2);
    return n < size ? n : 2 * size - n - 1;
  };
  const folds = Math.max(5, Math.min(10, Math.round(w / h * 5.5 + 1)));
  const pitch = w / folds;
  const arc = new Float32Array(w), depth = new Float32Array(w);
  const scale = th / h * .94;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const sway = .45 * Math.sin(5 * v - .9);
    let length = 0;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const phase = tau * folds * u + sway * Math.sin(9 * u + 4 * v)
        + .38 * Math.sin(u * 19 - v * 2) + .24 * Math.sin(u * 28 + v * 5);
      // A cross section of the folds in camera space. A broad, smooth
      // crest rolls over into a narrower crease with a secondary fold.
      const z = pitch * (.215 * Math.cos(phase) - .034 * Math.cos(2 * phase + .3)
        + .023 * Math.sin(phase * 2.87 - v * 9 + .4 * Math.sin(u * 14)));
      depth[x] = z;
      if (x) length += Math.sqrt(1 + (z - depth[x-1]) ** 2);
      arc[x] = length;
    }
    for (let x = 0; x < w; x++) {
      const u = x / w, z = depth[x] / pitch;
      const slope = (depth[Math.min(w - 1, x + 1)] - depth[Math.max(0, x - 1)]) / 2;
      const incidence = Math.max(0, (.87 - .49 * slope) / Math.sqrt(1 + slope*slope));
      const light = (.53 + .40*incidence + .39*z + .045 * Math.pow(incidence, 14))
        * (.73 + .27 * Math.sin(Math.PI * (.06 + .85*v))) * (.79 + .21 * u);
      // Texture coordinates follow arc length over the folds, not projected x.
      const s = repeat(arc[x] / length * w * scale * 1.37 + 12, tw);
      const t = repeat((y + pitch * (.04 + z * .15) * Math.sin(v * 4 + u * 10)) * scale, th);
      const source = 4 * (s + tw * t), dest = 4 * (x + w*y);
      data[dest] = wool[source] * light;
      data[dest+1] = wool[source+1] * light * .90;
      data[dest+2] = wool[source+2] * light * .86;
      data[dest+3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sheet;
}

export function createDrape(canvas: HTMLCanvasElement, texture: HTMLImageElement) {
  const ctx = canvas.getContext('2d')!;
  let cloth: Sheet;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, 1850/w);
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (cloth && width === canvas.width && height === canvas.height) return;
    canvas.width = width; canvas.height = height;
    cloth = foldFabric(texture, Math.max(540, Math.ceil(width/2)), Math.max(420, height));
  }

  function render(progress: number) {
    if (!cloth) return;
    const w = canvas.width, h = canvas.height;
    const density = w / canvas.clientWidth;
    ctx.clearRect(0,0,w,h);
    for (const right of [false, true]) {
      ctx.save();
      if (right) { ctx.translate(w,0); ctx.scale(-1,1); }
      // The upper rail travels first. Tension reaches the hem last, with a
      // short damped swing beyond the resting point before gravity takes over.
      const edge = (v: number) => {
        const delay = .125 * v*v + (right ? .022 : 0);
        const t = clamp((progress - delay) / .85);
        const pull = smooth(1 - (1 - t) ** 2);
        const waist = right ? .565 : .586;
        const curve = v < waist ? ((waist-v)/waist) ** 1.9 : ((v-waist)/(1-waist)) ** 1.43 * .54;
        const hem = .034 + curve * .092 + .0023 * Math.sin(v * 14 + (right ? .7 : 0));
        const swing = .024 * Math.sin((t-.57)*Math.PI*4.3) * Math.sin(t*Math.PI)**2 * v*v;
        return w * (.5 + (hem-.5)*pull - swing) + (1-pull) * 1.5;
      };
      const side = new Path2D();
      side.moveTo(edge(0),0);
      for (let i=1; i<=120; i++) side.lineTo(edge(i/120),h*i/120);
      const seam = (color: string, line: number) => {
        ctx.lineWidth = line*density;
        ctx.strokeStyle = color;
        ctx.stroke(side);
      };
      ctx.shadowColor = 'rgba(15,4,2,.65)';
      ctx.shadowOffsetX = 5*density;
      ctx.shadowBlur = 14*density;
      seam('#3f171b', 5);
      ctx.shadowColor = 'transparent';
      const stride = progress === 1 ? 1 : 2;
      for (let y=0; y<h; y+=stride) {
        const v = (y+.5)/h;
        const width = edge(v);
        const shift = width * (.008*Math.sin(12*v+2*progress) + .034*Math.sin(progress*Math.PI*3-v*4)*Math.sin(progress*Math.PI));
        const start = (right ? .063 : .021)*cloth.width + shift * .5;
        ctx.drawImage(cloth, start, cloth.height*y/h, cloth.width*.89, cloth.height*stride/h, 0, y, width, stride);
      }
      seam('#481921',4.4);
      seam('#cca065',2.1);
      ctx.setLineDash([2*density, 2.8*density]);
      seam('#f3d69a',1.2);
      ctx.restore();
    }
  }
  return {resize, render};
}
