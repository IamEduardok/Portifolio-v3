import { Component, ElementRef, OnDestroy, signal, viewChild } from '@angular/core';
import type { HandLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision';

type Point = { x: number; y: number };

@Component({
  selector: 'app-gesture-demo',
  templateUrl: './gesture-demo.html',
  styleUrl: './gesture-demo.css',
})
export class GestureDemo implements OnDestroy {
  readonly tool = signal<'draw' | 'cube'>('draw');
  readonly size = signal(100);
  readonly mode = signal<'mouse' | 'loading' | 'camera'>('mouse');
  readonly previewOn = signal(false);
  readonly previewRatio = signal('4 / 3');
  readonly warning = signal('');
  readonly cursor = signal<Point | undefined>(undefined);
  readonly handsVisible = signal(0);
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('preview');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('drawing');
  private pointerId?: number;
  private previous?: Point;
  private cameraRun = 0;
  private stream?: MediaStream;
  private detector?: HandLandmarker;
  private frame = 0;
  private scaling?: { distance: number; size: number };
  private pinching = false;

  select(tool: 'draw' | 'cube'): void {
    this.resetGesture();
    this.pointerId = undefined;
    this.tool.set(tool);
  }

  resize(value: number): void {
    this.size.set(Math.round(Math.min(175, Math.max(50, value))));
  }

  pointerDown(event: PointerEvent): void {
    if (this.mode() !== 'mouse' || event.button !== 0 || this.pointerId !== undefined) return;
    this.pointerId = event.pointerId;
    this.canvas().nativeElement.setPointerCapture(event.pointerId);
    this.pointerMove(event);
  }

  pointerMove(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId) return;
    const bounds = this.canvas().nativeElement.getBoundingClientRect();
    this.ink({ x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height });
  }

  pointerUp(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = undefined;
    this.previous = undefined;
  }

  clear(): void {
    const canvas = this.canvas().nativeElement;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    this.previous = undefined;
  }

  async startCamera(): Promise<void> {
    const video = this.video()?.nativeElement;
    if (!video || this.mode() !== 'mouse') return;
    this.pointerId = undefined;
    this.resetGesture();
    this.warning.set('');
    this.mode.set('loading');
    const run = ++this.cameraRun;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('secure-context');
      const stream = this.stream ?? await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (run !== this.cameraRun) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      for (const track of stream.getVideoTracks()) {
        track.onended = () => this.cameraFailed(run, 'A câmera foi desconectada.');
      }

      video.srcObject = stream;
      this.previewOn.set(true);
      await video.play();
      if (run !== this.cameraRun) return;
    } catch (error) {
      this.cameraFailed(run, this.cameraErrorMessage(error));
      return;
    }

    try {
      const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
      if (run !== this.cameraRun) return;
      const files = await FilesetResolver.forVisionTasks('assets/mediapipe-wasm');
      if (run !== this.cameraRun) return;
      const detector = await HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: 'assets/hand-landmarker.task', delegate: 'CPU' },
        runningMode: 'VIDEO',
        numHands: 2,
      });
      if (run !== this.cameraRun) {
        detector.close();
        return;
      }
      this.detector = detector;
      this.mode.set('camera');
      this.trackHands(run, video, detector);
    } catch {
      this.trackingFailed(run, 'A câmera está ativa, mas o MediaPipe não conseguiu carregar.');
    }
  }

  useMouse(): void {
    this.stopCamera();
    this.warning.set('');
  }

  fitPreview(video: HTMLVideoElement): void {
    if (video.videoWidth && video.videoHeight) this.previewRatio.set(`${video.videoWidth} / ${video.videoHeight}`);
  }

  ngOnDestroy(): void { this.stopCamera(); }

  private stopCamera(): void {
    this.cameraRun++;
    this.stopTracking();
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = undefined;
    const video = this.video()?.nativeElement;
    if (video) {
      video.pause();
      video.srcObject = null;
    }
    this.previewOn.set(false);
    this.previewRatio.set('4 / 3');
  }

  private stopTracking(): void {
    cancelAnimationFrame(this.frame);
    this.detector?.close();
    this.detector = undefined;
    this.resetGesture();
    this.cursor.set(undefined);
    this.handsVisible.set(0);
    this.mode.set('mouse');
  }

  private cameraErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      switch (error.name) {
        case 'NotAllowedError': return 'A câmera está bloqueada. Libere o acesso nas permissões deste site.';
        case 'NotFoundError': return 'Nenhuma câmera foi encontrada.';
        case 'NotReadableError':
        case 'AbortError': return 'O navegador não conseguiu acessar a câmera. Feche outros apps que possam estar usando a webcam.';
      }
      if (error.message === 'secure-context') return 'Use HTTPS ou localhost para ativar a câmera.';
    }
    return 'O navegador não conseguiu exibir o vídeo da câmera.';
  }

  private cameraFailed(run: number, message: string): void {
    if (run !== this.cameraRun) return;
    this.stopCamera();
    this.warning.set(message + ' Você pode continuar com o mouse.');
  }

  private trackingFailed(run: number, message: string): void {
    if (run !== this.cameraRun) return;
    this.stopTracking();
    this.warning.set(message + ' Use o mouse sobre o vídeo ou tente ativar os gestos novamente.');
  }

  private trackHands(run: number, video: HTMLVideoElement, detector: HandLandmarker): void {
    let lastFrame = -1;
    let lastInference = -Infinity;
    const read = (now: number) => {
      if (run !== this.cameraRun) return;
      if (video.readyState >= 2 && video.currentTime !== lastFrame && now - lastInference >= 40) {
        lastFrame = video.currentTime;
        lastInference = now;
        try {
          const result = detector.detectForVideo(video, now);
          this.interpretHands(result.landmarks, video.videoWidth / video.videoHeight);
        } catch {
          this.trackingFailed(run, 'O rastreamento de mãos foi interrompido.');
          return;
        }
      }
      this.frame = requestAnimationFrame(read);
    };
    this.frame = requestAnimationFrame(read);
  }

  private interpretHands(hands: NormalizedLandmark[][], aspect: number): void {
    this.handsVisible.set(hands.length);
    const hand = hands[0];
    const distance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * aspect, a.y - b.y);
    if (this.tool() === 'cube') {
      this.cursor.set(undefined);
      const gap = hands.length === 2 ? distance(hand[9], hands[1][9]) : 0;
      if (gap < 0.05) {
        this.scaling = undefined;
        return;
      }
      this.scaling ??= { distance: gap, size: this.size() };
      this.resize(this.size() * 0.65 + (this.scaling.size * gap / this.scaling.distance) * 0.35);
      return;
    }

    if (!hand) {
      this.cursor.set(undefined);
      this.resetGesture();
      return;
    }
    const point = { x: 1 - hand[8].x, y: hand[8].y };
    this.cursor.set(point);
    const palm = Math.max(0.01, distance(hand[0], hand[9]));
    this.pinching = distance(hand[4], hand[8]) / palm < (this.pinching ? 0.47 : 0.35);
    if (this.pinching) this.ink(point);
    else this.previous = undefined;
  }

  private resetGesture(): void {
    this.pinching = false;
    this.previous = undefined;
    this.scaling = undefined;
  }

  private ink(point: Point): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const x = point.x * canvas.width;
    const y = point.y * canvas.height;
    ctx.strokeStyle = '#ffe19c';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (this.previous) {
      ctx.moveTo(this.previous.x * canvas.width, this.previous.y * canvas.height);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    this.previous = point;
  }
}
