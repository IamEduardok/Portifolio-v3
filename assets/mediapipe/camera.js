const app = document.querySelector("#spatial-app");
const gate = document.querySelector("#camera-gate");
const status = document.querySelector("#camera-status");
const retry = document.querySelector("#camera-retry");
const video = document.querySelector("#camera-feed");
const overlay = document.querySelector("#tracking-canvas");
const display = overlay.getContext("2d");
const input = document.createElement("canvas");
const capture = input.getContext("2d");
const fingers = [[8, 6], [12, 10], [16, 14], [20, 18]];
const connections = [
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[17,0],
];
const history = new Map();
let stream;
let detector;
let frame;
let run = 0;

// Same pinch threshold and smoothing window used by the desktop classifier.
function classify(points, label) {
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  if (distance(points[4], points[8]) / Math.max(distance(points[0], points[9]), 1e-6) < 0.35) return "Pinca";
  const [index, middle, ring, pinky] = fingers.map(([tip, pip]) => points[tip].y < points[pip].y);
  const thumb = label === "Right" ? points[4].x < points[2].x : points[4].x > points[2].x;
  const count = [index, middle, ring, pinky, thumb].filter(Boolean).length;
  if (count === 0) return "Punho fechado";
  if (count >= 4) return "Mao aberta";
  if (index && !middle && !ring && !pinky) return "Apontando";
  return "Indefinido";
}

function smooth(label, gesture) {
  const recent = history.get(label) ?? [];
  recent.push(gesture);
  if (recent.length > 5) recent.shift();
  history.set(label, recent);
  const counts = new Map();
  for (const value of recent) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].reduce((best, entry) => entry[1] > best[1] ? entry : best)[0];
}

function project(point) {
  const scale = Math.max(innerWidth / input.width, innerHeight / input.height);
  const width = input.width * scale;
  const height = input.height * scale;
  return { x: point.x * width + (innerWidth - width) / 2, y: point.y * height + (innerHeight - height) / 2 };
}

function annotate(points, label, gesture) {
  const projected = points.map(project);
  display.strokeStyle = "#fff";
  display.lineWidth = 2;
  display.beginPath();
  for (const [start, end] of connections) {
    display.moveTo(projected[start].x, projected[start].y);
    display.lineTo(projected[end].x, projected[end].y);
  }
  display.stroke();
  display.fillStyle = "#47ee71";
  for (const point of projected) {
    display.beginPath();
    display.arc(point.x, point.y, 3, 0, Math.PI * 2);
    display.fill();
  }
  display.fillStyle = "#ffca54";
  display.font = "14px system-ui";
  display.fillText(label + ": " + gesture, projected[0].x, projected[0].y + 24);
  return projected[8];
}

function stop() {
  run++;
  cancelAnimationFrame(frame);
  video.srcObject = null;
  stream?.getTracks().forEach(track => track.stop());
  stream = undefined;
  const previous = detector;
  detector = undefined;
  previous?.close();
  history.clear();
}

function fail(message) {
  stop();
  app.hidden = true;
  gate.hidden = false;
  status.textContent = message;
  status.setAttribute("role", "alert");
  retry.hidden = false;
}

function track(current, updateHands) {
  let lastVideoTime = -1;
  let lastInference = -Infinity;
  const next = now => {
    if (current !== run) return;
    if (video.readyState >= 2 && video.currentTime !== lastVideoTime && now - lastInference >= 33) {
      lastVideoTime = video.currentTime;
      lastInference = now;
      try {
        const width = Math.min(640, video.videoWidth);
        const height = Math.round(width * video.videoHeight / video.videoWidth);
        if (input.width !== width || input.height !== height) {
          input.width = width;
          input.height = height;
          capture.setTransform(-1, 0, 0, 1, width, 0);
        }
        capture.drawImage(video, 0, 0, width, height);
        const result = detector.detectForVideo(input, now);
        if (overlay.width !== innerWidth || overlay.height !== innerHeight) {
          overlay.width = innerWidth;
          overlay.height = innerHeight;
        }
        display.clearRect(0, 0, overlay.width, overlay.height);
        const hands = result.landmarks.map((points, i) => {
          const label = result.handedness[i][0].categoryName;
          const gesture = smooth(label, classify(points, label));
          const cursor = annotate(points, label, gesture);
          return { label, gesture, x: cursor.x / innerWidth, y: cursor.y / innerHeight };
        });
        for (const label of history.keys()) {
          if (!hands.some(hand => hand.label === label)) history.delete(label);
        }
        updateHands(hands);
      } catch {
        fail("O rastreamento das mãos foi interrompido. Tente abrir a câmera novamente.");
        return;
      }
    }
    frame = requestAnimationFrame(next);
  };
  frame = requestAnimationFrame(next);
}

async function start() {
  const current = ++run;
  retry.hidden = true;
  status.setAttribute("role", "status");
  status.textContent = "Aguardando permissão da câmera…";
  if (!navigator.mediaDevices?.getUserMedia) {
    fail("O projeto precisa da câmera para abrir. Acesse o portfólio por HTTPS ou localhost.");
    return;
  }
  try {
    const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    if (current !== run) {
      media.getTracks().forEach(track => track.stop());
      return;
    }
    stream = media;
  } catch (error) {
    if (current !== run) return;
    fail(error.name === "NotAllowedError"
      ? "O projeto precisa da câmera para abrir. Permita o acesso nas configurações deste site e tente novamente."
      : "O projeto precisa da câmera para abrir. Verifique se a webcam está conectada e disponível.");
    return;
  }
  try {
    stream.getVideoTracks()[0].onended = () => {
      if (current === run) fail("A câmera foi desconectada. O projeto precisa dela para funcionar.");
    };
    status.textContent = "Carregando o rastreamento de mãos…";
    app.hidden = false;
    video.muted = true;
    video.srcObject = stream;
    await video.play();
    if (current !== run) return;
    const { FilesetResolver, HandLandmarker } = await import("../mediapipe-runtime/vision_bundle.mjs");
    if (current !== run) return;
    const files = await FilesetResolver.forVisionTasks("../mediapipe-wasm");
    if (current !== run) return;
    const model = await HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "../hand-landmarker.task", delegate: "CPU" },
      runningMode: "VIDEO",
      numHands: 2,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });
    if (current !== run) {
      model.close();
      return;
    }
    detector = model;
    const { updateHands } = await import("./renderer.js");
    if (current !== run) return;
    gate.hidden = true;
    track(current, updateHands);
  } catch {
    if (current === run) fail("A câmera abriu, mas a interface de gestos não carregou. Tente novamente.");
  }
}

window.addEventListener("pagehide", stop);
retry.addEventListener("click", start);
start();
