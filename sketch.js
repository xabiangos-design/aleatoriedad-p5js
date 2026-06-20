/*
 * MANIFIESTO EXPERIMENTAL: FILOSOFIA DEL ERROR
 * ------------------------------------------------------------
 * Sketch unico para generar ocho paginas tipograficas en PNG.
 * Requiere p5.js y HelveticaNeueLTStd-Md.otf en esta carpeta.
 *
 * Normativa compartida:
 * - Canvas vertical 900 x 1200 px.
 * - Solo blanco puro y negro puro. No hay alpha, grises ni blur.
 * - Grandes vacios frente a masas tipograficas densas.
 * - Estructura asimetrica cercana a la seccion aurea.
 * - Fallos mecanicos: slicing, copy(), erosion binaria y ruido duro.
 */

const PAGE_W = 900;
const PAGE_H = 1200;
const PHI = 1.61803398875;
const WORDS = [
  "Accesible",
  "Sostenible",
  "Escalable",
  "Identificable",
  "Funcional",
  "Intuitivo",
  "Coherente",
  "Memorable"
];

let manifestoFont;
let pages = [];
let currentPage = 0;
let exportInProgress = false;
let lastExportAt = -1000;

function preload() {
  // La fuente debe convivir con sketch.js en la misma carpeta.
  manifestoFont = loadFont("HelveticaNeueLTStd-Md.otf");
}

function setup() {
  createCanvas(PAGE_W, PAGE_H);
  pixelDensity(1);
  frameRate(18);
  textFont(manifestoFont);
  pages = WORDS.map((word, index) => generatePageData(word, index));

  /*
   * Interceptamos Cmd+S / Ctrl+S antes de que el navegador abra
   * su dialogo convencional. El keyPressed() inferior mantiene
   * el mismo comportamiento dentro del flujo habitual de p5.js.
   */
  window.addEventListener("keydown", interceptBrowserSave, { passive: false });
}

function draw() {
  const animatedTime = frameCount / 18;
  drawPage(this, pages[currentPage], animatedTime, true);
}

/*
 * PROCESAR LENGUAJE MEDIANTE PROGRAMACION
 * ---------------------------------------
 * WORDS es un array. split("") descompone cada palabra en caracteres.
 * A partir de esa estructura textual generamos ritmos, fragmentos y
 * repeticiones. random() introduce accidentes controlados por semilla.
 */
function generatePageData(word, index) {
  const seed = floor(random(100000, 999999));
  randomSeed(seed);

  const chars = word.split(""); // Uso explicito de split().
  const number = nf(index + 1, 2);

  return {
    seed,
    word,
    chars,
    number,
    // Concatenacion de strings para construir marcas de maquina.
    machineCode: "ERR_" + number + "_" + chars.join("-").toUpperCase(),
    fileName: number + "_" + word.toLowerCase(),
    mode: index % 4,
    anchorX: random([PAGE_W / PHI, PAGE_W * (1 - 1 / PHI), PAGE_W * 0.5]),
    anchorY: random([PAGE_H / PHI, PAGE_H * (1 - 1 / PHI), PAGE_H * 0.54]),
    angle: random([-HALF_PI, 0, 0, 0]),
    scale: random(0.86, 1.28),
    density: floor(random(5, 11)),
    sliceCount: floor(random(12, 28)),
    erosion: floor(random(22, 46)),
    pointStride: floor(random(2, 6)),
    // Pequenos desplazamientos preparados para seguir iterando.
    jitter: random(6, 30)
  };
}

/*
 * CONSTRUIR UN SISTEMA VISUAL COHERENTE
 * -------------------------------------
 * Todas las paginas pasan por la misma secuencia. Las variaciones de
 * mode, seed y parametros cambian el ritmo y la jerarquia, pero no el
 * ADN grafico: blanco/negro, vacio, masa, corte, abrasion y registro.
 */
function drawPage(target, page, time, isAnimated) {
  randomSeed(page.seed + floor(time * 9));
  noiseSeed(page.seed);
  target.push();
  target.background(255);
  target.noSmooth();

  drawRegistrationMarks(target, page);
  drawTypographicMass(target, page, time, isAnimated);
  drawPointsDeformation(target, page, time);
  drawHardNoise(target, page, time);
  drawPageIdentity(target, page);

  // Ultimo pase: slicing global que rompe tambien numero y microtexto.
  applyGlitchSlices(target, page, time, isAnimated);
  drawForcedErrors(target, page, time);
  forceBinary(target);
  target.pop();
}

function drawRegistrationMarks(pg, page) {
  pg.push();
  pg.stroke(0);
  pg.strokeWeight(1);
  pg.noFill();

  // Guias parciales: sugieren una reticula que la propia pagina desobedece.
  const gx = floor(PAGE_W / PHI);
  const gy = floor(PAGE_H / PHI);
  pg.line(22, gy, 22 + random(18, 130), gy);
  pg.line(gx, 18, gx, 18 + random(30, 190));
  pg.rect(PAGE_W - 55, 28, 27, 27);

  for (let i = 0; i < 4; i++) {
    const y = 84 + i * 13;
    pg.line(PAGE_W - 140, y, PAGE_W - 35 - random(0, 42), y);
  }
  pg.pop();

  pg.push();
  pg.fill(0);
  pg.noStroke();
  pg.textFont(manifestoFont);
  pg.textSize(10);
  pg.text(page.machineCode, 25, PAGE_H - 30);
  pg.text("COPIA FALLIDA / " + page.chars.length + " CARACTERES", PAGE_W - 255, PAGE_H - 30);
  pg.pop();
}

/*
 * TRANSFORMAR TIPOGRAFIA EN MATERIA VISUAL
 * ----------------------------------------
 * Dibujamos la palabra repetida en un buffer. Despues usamos get() y
 * copy() para desplazar recortes rectangulares con bordes totalmente
 * nitidos. La tipografia deja de ser una etiqueta y se vuelve mancha.
 */
function drawTypographicMass(pg, page, time, isAnimated) {
  const layer = createGraphics(PAGE_W, PAGE_H);
  layer.pixelDensity(1);
  layer.noSmooth();
  layer.background(255);
  layer.fill(0);
  layer.noStroke();
  layer.textFont(manifestoFont);
  layer.textAlign(LEFT, BASELINE);

  const baseSize = constrain((PAGE_W / max(3.3, page.word.length * 0.61)) * page.scale, 128, 360);
  const phase = isAnimated ? sin(time * 3.1 + page.seed) * page.jitter : 0;

  layer.push();
  layer.translate(page.anchorX + phase, page.anchorY);
  layer.rotate(page.angle);

  for (let i = 0; i < page.density; i++) {
    const band = i - floor(page.density / 2);
    const y = band * random(baseSize * 0.16, baseSize * 0.43);
    const x = random(-PAGE_W * 0.78, -PAGE_W * 0.13) + (i % 3) * random(-22, 54);
    layer.textSize(baseSize * random(0.82, 1.18));
    layer.text(page.word.toUpperCase(), x, y);

    // Fragmentos verbales: caracteres y silabas obtenidos desde el array.
    if (i % 2 === 0) {
      const cut = floor(random(1, page.chars.length));
      const fragment = page.chars.slice(0, cut).join("").toUpperCase();
      layer.text(fragment, x + random(-80, 150), y + random(-20, 35));
    }
  }
  layer.pop();

  applyErosion(layer, page.erosion);
  applyLayerSlices(layer, page, time);
  pg.image(layer, 0, 0);
}

/*
 * EROSION BINARIA CON PIXELS
 * --------------------------
 * No usamos filtros suaves. pixels[] perfora pequenos dientes blancos
 * dentro de la masa negra. Cada pixel escrito queda en blanco puro y
 * opaco: RGB 255, alpha 255.
 */
function applyErosion(pg, amount) {
  pg.loadPixels();
  const d = pg.pixelDensity();
  const w = pg.width * d;
  const h = pg.height * d;

  for (let i = 0; i < amount; i++) {
    const x0 = floor(random(0, w));
    const y0 = floor(random(h * 0.18, h * 0.88));
    const biteW = floor(random(4, 48));
    const biteH = floor(random(1, 5));

    for (let y = y0; y < min(h, y0 + biteH); y++) {
      for (let x = x0; x < min(w, x0 + biteW); x++) {
        const p = 4 * (x + y * w);
        pg.pixels[p] = 255;
        pg.pixels[p + 1] = 255;
        pg.pixels[p + 2] = 255;
        pg.pixels[p + 3] = 255;
      }
    }
  }
  pg.updatePixels();
}

/*
 * GLITCH LOCAL CON get() + copy()
 * -------------------------------
 * Cada banda se recorta como imagen y reaparece desplazada. No hay
 * interpolacion ni transparencia: son cortes secos de fotocopiadora.
 */
function applyLayerSlices(layer, page, time) {
  for (let i = 0; i < page.sliceCount; i++) {
    const y = floor(random(PAGE_H * 0.16, PAGE_H * 0.86));
    const h = floor(random(2, 26));
    const x = floor(random(0, PAGE_W * 0.42));
    const w = floor(random(PAGE_W * 0.34, PAGE_W));
    const moving = floor(sin(time * (1.8 + i * 0.09) + i) * page.jitter);
    const dx = floor(random(-75, 75) + moving);
    const strip = layer.get(x, y, w, h); // Manipulacion del texto como imagen.
    layer.copy(strip, 0, 0, w, h, x + dx, y, w, h);
  }
}

/*
 * DEFORMACION DIGITAL MEDIANTE textToPoints()
 * -------------------------------------------
 * Convertimos letras en coordenadas. Los puntos se reorganizan como
 * bloques cuadrados negros, nunca circulos suaves ni trazos grises.
 */
function drawPointsDeformation(pg, page, time) {
  const sample = page.chars.slice(0, min(3, page.chars.length)).join("").toUpperCase();
  const size = 210;
  const points = manifestoFont.textToPoints(sample, 0, 0, size, {
    sampleFactor: 0.2,
    simplifyThreshold: 0
  });

  pg.push();
  pg.translate(random(20, 115), PAGE_H * random(0.69, 0.84));
  pg.fill(0);
  pg.noStroke();

  for (let i = 0; i < points.length; i += page.pointStride) {
    const pt = points[i];
    const rupture = i % 7 === 0 ? sin(time * 4 + i) * page.jitter * 1.8 : 0;
    const block = i % 11 === 0 ? 8 : 3;
    pg.rect(pt.x + rupture, pt.y + random(-3, 3), block, block);
  }
  pg.pop();
}

/*
 * RUIDO DURO
 * ----------
 * Interferencias sin alpha: rectangulos de blanco o negro puro.
 * La concentracion lateral conserva areas grandes de respiracion.
 */
function drawHardNoise(pg, page, time) {
  pg.push();
  pg.noStroke();
  const pulse = floor(abs(sin(time * 2.4)) * 20);
  const marks = 34 + pulse;

  for (let i = 0; i < marks; i++) {
    const black = random() > 0.32;
    pg.fill(black ? 0 : 255);
    const x = random() > 0.72 ? random(PAGE_W) : random(PAGE_W * 0.7, PAGE_W);
    const y = random(PAGE_H);
    const w = random() > 0.8 ? random(22, 130) : random(1, 9);
    const h = random() > 0.84 ? random(2, 11) : 1;
    pg.rect(floor(x), floor(y), floor(w), floor(h));
  }
  pg.pop();
}

function drawPageIdentity(pg, page) {
  pg.push();
  pg.noStroke();
  pg.fill(0);
  pg.textFont(manifestoFont);

  // Jerarquia fuerte: numeracion sobredimensionada y palabra secundaria.
  pg.textSize(random(170, 270));
  pg.text(page.number, random(-28, 42), random(190, 350));

  pg.textSize(24);
  pg.text(page.word.toUpperCase(), PAGE_W - 280, PAGE_H - 72);

  // Manipulacion textual: caracteres aislados como inventario roto.
  pg.textSize(11);
  page.chars.forEach((char, i) => {
    pg.text(char.toUpperCase(), PAGE_W - 44, 240 + i * 23);
  });
  pg.pop();
}

/*
 * GLITCH GLOBAL
 * -------------
 * copy() desplaza porciones del propio poster ya compuesto. Asi se
 * generan errores de registro que afectan a toda la pagina.
 */
function applyGlitchSlices(pg, page, time, isAnimated) {
  const snapshot = pg.get();
  const count = floor(page.sliceCount * 0.62);

  for (let i = 0; i < count; i++) {
    const y = floor(random(90, PAGE_H - 90));
    const h = floor(random(1, 15));
    const x = floor(random(0, PAGE_W * 0.55));
    const w = floor(random(PAGE_W * 0.25, PAGE_W - x));
    const liveShift = isAnimated ? sin(time * 5.4 + i * 0.6) * page.jitter : 0;
    const dx = floor(random(-52, 52) + liveShift);
    pg.copy(snapshot, x, y, w, h, x + dx, y, w, h);
  }
}

/*
 * POSIBILIDAD DE FORZAR ERRORES
 * ----------------------------
 * Estos fallos no dependen de que random() tenga suerte: garantizan
 * interrupciones visibles y dejan una base clara para seguir iterando.
 */
function drawForcedErrors(pg, page, time) {
  pg.push();
  pg.noStroke();

  if (page.mode === 0 || page.mode === 3) {
    pg.fill(255);
    pg.rect(0, floor(page.anchorY + sin(time * 3) * 22), PAGE_W, random(6, 20));
  }

  if (page.mode === 1 || page.mode === 2) {
    pg.fill(0);
    const x = floor(PAGE_W / PHI + sin(time * 2.7) * 28);
    pg.rect(x, 0, random(3, 14), PAGE_H * random(0.22, 0.64));
  }

  // Banda inferior de "atasco" mecanico con bordes rectos.
  if (page.mode === 2) {
    pg.fill(0);
    for (let i = 0; i < 16; i++) {
      pg.rect(i * 59 + random(-4, 4), PAGE_H - 150, random(8, 42), random(2, 9));
    }
  }
  pg.pop();
}

/*
 * PALETA ESTRICTAMENTE BINARIA
 * ---------------------------
 * El rasterizado tipografico del navegador suele introducir pixeles
 * intermedios en los bordes. Este umbral final elimina cualquier gris
 * residual y fija todos los pixeles como negro o blanco puro, opacos.
 */
function forceBinary(pg) {
  pg.loadPixels();
  for (let i = 0; i < pg.pixels.length; i += 4) {
    const binary = pg.pixels[i] < 128 ? 0 : 255;
    pg.pixels[i] = binary;
    pg.pixels[i + 1] = binary;
    pg.pixels[i + 2] = binary;
    pg.pixels[i + 3] = 255;
  }
  pg.updatePixels();
}

function keyPressed() {
  if ((key === "s" || key === "S") && (keyIsDown(CONTROL) || keyIsDown(91))) {
    exportAllPages();
    return false;
  }

  if (keyCode === RIGHT_ARROW) {
    currentPage = (currentPage + 1) % pages.length;
    return false;
  }

  if (keyCode === LEFT_ARROW) {
    currentPage = (currentPage - 1 + pages.length) % pages.length;
    return false;
  }

  if (key >= "1" && key <= "8") {
    currentPage = Number(key) - 1;
    return false;
  }

  // R fuerza una nueva tanda de ocho variaciones para seguir iterando.
  if (key === "r" || key === "R") {
    pages = WORDS.map((word, index) => generatePageData(word, index));
    return false;
  }
}

function interceptBrowserSave(event) {
  const wantsSave = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s";
  if (!wantsSave) return;
  event.preventDefault();
  exportAllPages();
}

/*
 * ITERAR, SELECCIONAR Y EXPORTAR
 * -----------------------------
 * Cmd+S o Ctrl+S renderiza las ocho paginas en buffers independientes.
 * Cada exportacion usa una captura estatica coherente con la vista viva.
 * Los parametros aleatorios permanecen editables en generatePageData().
 */
function exportAllPages() {
  // El listener del navegador y keyPressed() pueden recibir el mismo gesto.
  // Este margen evita descargas duplicadas sin alterar el atajo.
  if (exportInProgress || millis() - lastExportAt < 500) return;
  exportInProgress = true;
  lastExportAt = millis();

  pages.forEach((page, index) => {
    const exportPage = createGraphics(PAGE_W, PAGE_H);
    exportPage.pixelDensity(1);
    exportPage.noSmooth();
    const exportTime = 20 + index * 1.37;
    drawPage(exportPage, page, exportTime, false);
    saveCanvas(exportPage.canvas, page.fileName, "png");
  });

  exportInProgress = false;
}
