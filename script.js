const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

const coordView = document.getElementById("coordView"); // 座標表示

// ----------------------
// キャンバスリサイズ
// ----------------------
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  draw();
}
window.addEventListener("resize", resizeCanvas);

// ----------------------
// 画像
// ----------------------
const bg = new Image();
bg.src = "./img/bg.png";

const orb = new Image();
orb.src = "./img/circle.png";

// 読み込みフラグ
let bgReady = false;
let orbReady = false;

// 背景元サイズ
let bgW = 0, bgH = 0;

// 玉元サイズ
let orbW = 0, orbH = 0;

// 元座標
const base = [
  { x: 265, y: 15 },
  { x: 190, y: 70 },
  { x: 135, y: 145 },
  { x: 135, y: 240 },
  { x: 270, y: 290 },
  { x: 270, y: 380 },
  { x: 325, y: 190 },
  { x: 425, y: 190 },
];

// 描画用オブジェ
let objs = base.map(o => ({
  x: o.x,
  y: o.y,
  w: 0,
  h: 0,
  drawX: 0,
  drawY: 0,
}));

// ----------------------
// 画像ロード
// ----------------------
bg.onload = () => {
  bgW = bg.width;
  bgH = bg.height;
  bgReady = true;
  resizeCanvas();
};

orb.onload = () => {
  orbW = orb.width;
  orbH = orb.height;
  orbReady = true;
  resizeCanvas();
};

// ----------------------
// 描画
// ----------------------
function draw() {
  if (!bgReady || !orbReady) return;

  const cw = canvas.width;
  const ch = canvas.height;

  ctx.clearRect(0, 0, cw, ch);

  // 背景スケール
  const scale = Math.min(cw / bgW, ch / bgH);
  const drawBgW = bgW * scale;
  const drawBgH = bgH * scale;

  const bgX = (cw - drawBgW) / 2;
  const bgY = (ch - drawBgH) / 2;

  ctx.drawImage(bg, bgX, bgY, drawBgW, drawBgH);

  // 玉描画
  objs.forEach(o => {
    const ox = bgX + o.x * scale;
    const oy = bgY + o.y * scale;
    const ow = orbW * scale;
    const oh = orbH * scale;

    o.drawX = ox;
    o.drawY = oy;
    o.w = ow;
    o.h = oh;

    ctx.drawImage(orb, ox, oy, ow, oh);
  });
}

// --------------------------------------------------------
// ★ マウス/タッチ 共通処理（これがスマホ対応の決定版）
// --------------------------------------------------------

let dragging = null;
let offsetX = 0;
let offsetY = 0;

// PC とスマホの両方から x,y を取得する関数
function getPointerPos(e) {
  const rect = canvas.getBoundingClientRect();

  if (e.touches) {
    return {
      x: e.touches[0].clientX - rect.left,
      y: e.touches[0].clientY - rect.top
    };
  } else {
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }
}

// --- 開始（mousedown + touchstart 両対応）
function pointerDown(e) {
  const pos = getPointerPos(e);
  const x = pos.x;
  const y = pos.y;

  objs.forEach((o, i) => {
    if (x >= o.drawX && x <= o.drawX + o.w &&
        y >= o.drawY && y <= o.drawY + o.h) {
      dragging = i;
      offsetX = x - o.drawX;
      offsetY = y - o.drawY;
    }
  });
}
canvas.addEventListener("mousedown", pointerDown);
canvas.addEventListener("touchstart", pointerDown, { passive: false });


// --- 移動（mousemove + touchmove 両対応）
function pointerMove(e) {
  if (dragging === null) return;

  e.preventDefault(); // スクロール抑制（スマホ用）

  const pos = getPointerPos(e);
  const x = pos.x;
  const y = pos.y;

  const cw = canvas.width;
  const ch = canvas.height;

  const scale = Math.min(cw / bgW, ch / bgH);
  const bgX = (cw - bgW * scale) / 2;
  const bgY = (ch - bgH * scale) / 2;

  objs[dragging].x = (x - bgX - offsetX) / scale;
  objs[dragging].y = (y - bgY - offsetY) / scale;

  // 座標表示
  coordView.textContent =
    `X: ${objs[dragging].x.toFixed(1)} , Y: ${objs[dragging].y.toFixed(1)}`;

  draw();
}
canvas.addEventListener("mousemove", pointerMove);
canvas.addEventListener("touchmove", pointerMove, { passive: false });


// --- 終了（mouseup + touchend 両対応）
function pointerUp() {
  dragging = null;
  coordView.textContent = "";
}
canvas.addEventListener("mouseup", pointerUp);
canvas.addEventListener("mouseleave", pointerUp);
canvas.addEventListener("touchend", pointerUp);
canvas.addEventListener("touchcancel", pointerUp);
