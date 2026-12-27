import { Component, ElementRef, signal, viewChild } from '@angular/core';

type Point = { x: number; y: number };

@Component({
  selector: 'app-gesture-demo',
  templateUrl: './gesture-demo.html',
  styleUrl: './gesture-demo.css',
})
export class GestureDemo {
  readonly tool = signal<'draw' | 'cube'>('draw');
  readonly size = signal(100);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('drawing');
  private pointerId?: number;
  private previous?: Point;

  select(tool: 'draw' | 'cube'): void {
    this.previous = undefined;
    this.pointerId = undefined;
    this.tool.set(tool);
  }

  resize(value: number): void {
    this.size.set(Math.round(Math.min(175, Math.max(50, value))));
  }

  pointerDown(event: PointerEvent): void {
    if (event.button !== 0 || this.pointerId !== undefined) return;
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
