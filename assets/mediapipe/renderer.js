import * as THREE from "../mediapipe-runtime/three.module.js";
import { UIManager } from "./uiManager.js";

const trackingDot = document.getElementById("tracking-dot");
const trackingText = document.getElementById("tracking-text");
const fpsValue = document.getElementById("fps-value");
const cursorEl = document.getElementById("cursor");

const navItems = document.querySelectorAll(".nav-item");
const subPanel = document.getElementById("sub-panel");
const shapeTools = document.getElementById("shape-tools");
const colorRow = document.getElementById("color-row");

const drawRadial = document.getElementById("draw-radial");
const drawRadialSvg = document.getElementById("draw-radial-svg");
const drawHub = document.getElementById("draw-hub");
const drawCanvas = document.getElementById("draw-canvas");
const drawCtx = drawCanvas.getContext("2d");
const threeCanvasContainer = document.getElementById("three-canvas");

// Estado — nav ativo: "draw" | "browser" | "windows" | "files" | "settings"

let currentColor = "#2563eb";
let isPinching = false;
let isDrawing = false;
let lastPoint = null;
let dragLastNorm = null;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getActiveObject() {
  return ui.activeNav === "draw" ? currentShape : null;
}

function updateThreeVisibility() {
  threeCanvasContainer.classList.toggle("visible", Boolean(getActiveObject()));
  if (currentShape) currentShape.visible = ui.activeNav === "draw";
}

// Menu radial de todos os menus expandidos
// por linhas tracejadas (layout replicado de uma referência visual).

const RADIAL_MENUS = {

    draw: {
        title: "DRAW",
        items: [
            { icon: "draw", action: "pencil" },
            { icon: "sphere", action: "sphere" },
            { icon: "cylinder", action: "cylinder" },
            { icon: "paint", action: "paint" },
            { icon: "pyramid", action: "pyramid" },
            { icon: "eraser", action: "eraser" },
            { icon: "cube", action: "cube" }
        ]
    },

};

let currentRadial = "draw";
const RADIAL_LAYOUTS = {

    seven:[

        {x:0,y:-150},
        {x:110,y:-100},
        {x:150,y:15},
        {x:90,y:120},
        {x:-90,y:120},
        {x:-150,y:15},
        {x:-110,y:-100}

    ],

};

function layoutDrawRadial(){

    const menu = RADIAL_MENUS[currentRadial];

    drawHub.textContent = menu.title;

    const buttons = drawRadial.querySelectorAll(".radial-item");

    buttons.forEach(btn=>{
        btn.style.display="none";
    });

    drawRadialSvg.innerHTML="";

    menu.items.forEach((item,index)=>{

        const btn = buttons[index];

        const pos = RADIAL_LAYOUTS.seven[index];

        btn.style.display="flex";

        btn.style.left = `${pos.x-38}px`;

        btn.style.top = `${pos.y-38}px`;

        btn.dataset.action = item.action;

        const img = btn.querySelector("img");

        img.src = `icons/${item.icon}.png`;

        drawRadialSvg.innerHTML += `

        <line

        x1="260"

        y1="260"

        x2="${260+pos.x}"

        y2="${260+pos.y}"

        />

        `;

    });

}
layoutDrawRadial();

function openDrawRadial() {
  drawRadial.classList.add("visible");
}
function closeDrawRadial() {
  drawRadial.classList.remove("visible");
}
function loadRadialMenu(menuName){

    currentRadial = menuName;

    layoutDrawRadial();

}

drawHub.addEventListener("click", closeDrawRadial);

drawRadial.querySelectorAll(".radial-item").forEach((btn)=>{

btn.onclick=()=>{

const action = btn.dataset.action;

switch(action){

// DRAW

case "pencil":
    clearShape();

break;

case "eraser":

    drawCtx.clearRect(
        0,
        0,
        drawCanvas.width,
        drawCanvas.height
    );

break;

case "paint":

    subPanel.classList.add("visible");

    colorRow.style.display="flex";

    shapeTools.style.display="none";

break;

case "cube":

    rebuildShape("box");

break;

case "sphere":

    rebuildShape("sphere");

break;

case "cylinder":

    rebuildShape("cylinder");

break;

case "pyramid":

    rebuildShape("pyramid");

break;

}
closeDrawRadial();
};

});

shapeTools.querySelectorAll(".tool-btn").forEach((btn) => {
  btn.addEventListener("click", () => {

    rebuildShape(btn.dataset.shape);

    // Esconde o painel de ferramentas
    subPanel.classList.remove("visible");
    shapeTools.style.display = "none";
    colorRow.style.display = "none";

  });
});

colorRow.querySelectorAll(".color-swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentColor = btn.dataset.color;
    colorRow.querySelectorAll(".color-swatch").forEach((b) => b.classList.toggle("active", b === btn));
    drawCtx.strokeStyle = currentColor;
    if (currentShape) currentShape.material.color.set(currentColor);
  });
});

// Canvas de desenho

function resizeCanvas() {
  const radialScale = Math.min(1, window.innerWidth / 400, window.innerHeight / 400);
  document.documentElement.style.setProperty("--radial-scale", radialScale);
  drawCanvas.width = window.innerWidth;
  drawCanvas.height = window.innerHeight;
  drawCtx.lineJoin = "round";
  drawCtx.lineCap = "round";
  drawCtx.lineWidth = 4;
  drawCtx.strokeStyle = currentColor;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function startDrawing() { isDrawing = true; lastPoint = null; }
function stopDrawing() { isDrawing = false; lastPoint = null; }

function drawTo(x, y) {
  if (lastPoint) {
    drawCtx.beginPath();
    drawCtx.moveTo(lastPoint.x, lastPoint.y);
    drawCtx.lineTo(x, y);
    drawCtx.stroke();
  }
  lastPoint = { x, y };
}

// Cena 3D (WebGL)  formas geométricas (modo "Windows")

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 4;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setSize(window.innerWidth, window.innerHeight);
threeCanvasContainer.appendChild(renderer.domElement);

const SHAPE_GEOMETRIES = {
  box: () => new THREE.BoxGeometry(1, 1, 1),
  sphere: () => new THREE.SphereGeometry(0.6, 32, 32),
  cylinder: () => new THREE.CylinderGeometry(0.5, 0.5, 1.1, 32),
  pyramid: () => new THREE.ConeGeometry(0.7, 1.2, 4),
};

let currentShape = null;
let currentShapeType = null;

function clearShape() {
  if (!currentShape) return;
  scene.remove(currentShape);
  currentShape.geometry.dispose();
  currentShape.material.dispose();
  currentShape = null;
  currentShapeType = null;
  updateThreeVisibility();
}

function rebuildShape(shapeType) {
  if (currentShapeType === shapeType) return;
  const previousScale = currentShape ? currentShape.scale.x : 1;
  clearShape();

  const geometry = SHAPE_GEOMETRIES[shapeType]();
  const material = new THREE.MeshBasicMaterial({ color: currentColor });
  currentShape = new THREE.Mesh(geometry, material);
  currentShape.scale.setScalar(previousScale);
  scene.add(currentShape);
  currentShapeType = shapeType;

  shapeTools.querySelectorAll(".tool-btn").forEach((b) => b.classList.toggle("active", b.dataset.shape === shapeType));
  updateThreeVisibility();
}

const ui = new UIManager({
  navItems,
  subPanel,
  shapeTools,
  colorRow,
  threeCanvasContainer,
  openRadial: openDrawRadial,
  closeRadial: closeDrawRadial,
  loadRadialMenu,
  stopDrawing,
  resetDrag: () => { dragLastNorm = null; },
  ensureDefaultShape: () => {
    if (!currentShape) rebuildShape("box");
  },
  syncVisibility: updateThreeVisibility,
});

ui.bindNavigation();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Loop de render + contador de FPS real

let frameCount = 0;
let lastFpsUpdate = performance.now();

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);

  frameCount++;
  const now = performance.now();
  if (now - lastFpsUpdate >= 1000) {
    fpsValue.textContent = frameCount;
    frameCount = 0;
    lastFpsUpdate = now;
  }
}
animate();

// Interação por gesto: hover + Pinca (uma mão) "clica" em QUALQUER
// elemento .hand-clickable visível na tela.

function updateHoveredClickable(clientX, clientY) {
  const elements = document.querySelectorAll(".hand-clickable");
  let found = null;
  elements.forEach((el) => {
    if (el.offsetParent === null) {
      el.classList.remove("hovered");
      return;
    }
    const rect = el.getBoundingClientRect();
    const inside =
      clientX >= rect.left && clientX <= rect.right &&
      clientY >= rect.top && clientY <= rect.bottom;
    el.classList.toggle("hovered", inside);
    if (inside) found = el;
  });
  return found;
}

// Entrada local da versão web, no lugar dos eventos recebidos por WebSocket.
export function updateHands(hands) {
  const right = hands.find(hand => hand.label === "Right");
  const left = hands.find(hand => hand.label === "Left");
  const active = getActiveObject();
  const pinchingBefore = isPinching;
  isPinching = right?.gesture === "Pinca";
  cursorEl.hidden = !right;
  cursorEl.classList.toggle("selecting", isPinching);

  if (active && left && right) {
    const gap = Math.hypot(left.x - right.x, left.y - right.y);
    active.scale.setScalar(clamp(gap * 3.2, 0.3, 3.2));
  }

  if (right) {
    const x = right.x * window.innerWidth;
    const y = right.y * window.innerHeight;
    cursorEl.style.left = x + "px";
    cursorEl.style.top = y + "px";
    const hovered = updateHoveredClickable(x, y);
    if (isPinching && !pinchingBefore) {
      if (hovered) hovered.click();
      else if (!active && ui.activeNav === "draw") startDrawing();
    }
    if (isDrawing && isPinching && !hovered) drawTo(x, y);
    if (active && isPinching && !hovered && !left && pinchingBefore) {
      if (dragLastNorm) {
        active.rotation.y += (right.x - dragLastNorm.x) * 6;
        active.rotation.x += (right.y - dragLastNorm.y) * 6;
      }
      dragLastNorm = right;
      active.position.x = (right.x - 0.5) * 4.5;
      active.position.y = (0.5 - right.y) * 3.2;
    } else {
      dragLastNorm = null;
    }
  } else {
    updateHoveredClickable(-1, -1);
  }
  if (!isPinching) {
    dragLastNorm = null;
    stopDrawing();
  }
  if (left?.gesture === "Mao aberta" && previousLeftGesture !== left.gesture && ui.activeNav === "draw" && !active) {
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
  }
  previousLeftGesture = left?.gesture;
}

let previousLeftGesture;
trackingDot.classList.add("online");
trackingText.textContent = "ON";
cursorEl.hidden = true;
ui.open("draw");
