// Drag offsets, grid snapping and occupied-cell behavior adapted from
// PortfolioWebXP (Larissa Cristina, MIT). See assets/licenses/portfoliowebxp.txt.
import { AfterViewInit, Directive, ElementRef, inject, OnDestroy } from '@angular/core';

type Cell = { col: number; row: number };
type Drag = {
  item: HTMLElement;
  pointer: number;
  x: number;
  y: number;
  left: number;
  top: number;
  moved: boolean;
};
const storageKey = 'oficina.desktop-icons.v1';

@Directive({
  selector: '[appDesktopIconGrid]',
  host: {
    '(pointerdown)': 'begin($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'end($event)',
    '(pointercancel)': 'cancel($event)',
    '(pointerleave)': 'leave($event)',
    '(lostpointercapture)': 'cancel($event)',
    '(dragstart)': '$event.preventDefault()',
  },
})
export class DesktopIconGrid implements AfterViewInit, OnDestroy {
  private readonly grid = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly listeners = new AbortController();
  private readonly resize = new ResizeObserver(() => this.layout());
  private readonly children = new MutationObserver(() => this.layout());
  private readonly cells = new Map<HTMLElement, Cell>();
  private readonly saved = this.readPositions();
  private columns = 1;
  private rows = 3;
  private drag?: Drag;
  private suppressClick = false;

  ngAfterViewInit(): void {
    this.grid.addEventListener('click', event => {
      if (!this.suppressClick || event.detail === 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { capture: true, signal: this.listeners.signal });
    this.resize.observe(this.grid);
    this.children.observe(this.grid, { childList: true });
    this.layout();
  }

  ngOnDestroy(): void {
    this.listeners.abort();
    this.resize.disconnect();
    this.children.disconnect();
  }

  begin(event: PointerEvent): void {
    if (event.button !== 0 || !event.isPrimary || this.drag) return;
    this.suppressClick = false;
    const item = (event.target as Element).closest<HTMLElement>('[data-desktop-icon]');
    if (!item || !this.cells.has(item)) return;
    this.drag = { item, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      left: item.offsetLeft, top: item.offsetTop, moved: false };
  }

  move(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    if (event.buttons === 0 && event.pointerType === 'mouse') {
      this.cancel(event);
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) {
      this.grid.setPointerCapture(event.pointerId);
      drag.moved = true;
      drag.item.classList.add('desktop-icon-dragging');
    }
    const { left, top } = this.getPosition(drag, event);
    drag.item.style.translate = `${left - drag.left}px ${top - drag.top}px`;
  }

  end(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    if (drag.moved) {
      const { left, top } = this.getPosition(drag, event);
      const gap = Number.parseFloat(getComputedStyle(this.grid).gap);
      const col = Math.round(left / (drag.item.offsetWidth + gap));
      const row = Math.round(top / (drag.item.offsetHeight + gap));
      if (col < this.columns && row < this.rows && !this.occupied(col, row, drag.item)) {
        this.place(drag.item, { col, row });
        for (const [item, cell] of this.cells) {
          const id = item.dataset['desktopIcon'];
          if (id) this.saved[id] = cell;
        }
        try { localStorage.setItem(storageKey, JSON.stringify(this.saved)); } catch { /* Storage may be disabled. */ }
      }
    }
    this.cancel(event);
  }

  cancel(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    this.suppressClick = drag.moved;
    drag.item.style.translate = '';
    drag.item.classList.remove('desktop-icon-dragging');
    this.drag = undefined;
  }

  leave(event: PointerEvent): void {
    if (!this.drag?.moved) this.cancel(event);
  }

  private getPosition(drag: Drag, event: PointerEvent): { left: number; top: number } {
    const left = drag.left + event.clientX - drag.x;
    const top = drag.top + event.clientY - drag.y;
    return {
      left: Math.max(0, Math.min(left, this.grid.clientWidth - drag.item.offsetWidth)),
      top: Math.max(0, Math.min(top, this.grid.clientHeight - drag.item.offsetHeight)),
    };
  }

  private layout(): void {
    if (!this.grid.clientWidth || this.drag?.moved) return;
    const items = Array.from(this.grid.querySelectorAll<HTMLElement>(':scope > [data-desktop-icon]'));
    const gap = Number.parseFloat(getComputedStyle(this.grid).gap);
    this.columns = Math.max(1, Math.floor((this.grid.clientWidth + gap) / (96 + gap)));
    this.rows = Math.max(3, Math.ceil(items.length / this.columns));
    this.grid.style.setProperty('--desktop-columns', String(this.columns));
    this.grid.style.setProperty('--desktop-rows', String(this.rows));
    this.cells.clear();

    for (const item of items) {
      const saved = this.saved[item.dataset['desktopIcon']!];
      if (saved && saved.col < this.columns && saved.row < this.rows && !this.occupied(saved.col, saved.row)) {
        this.place(item, saved);
      }
    }
    let slot = 0;
    for (const item of items) {
      if (this.cells.has(item)) continue;
      while (this.occupied(Math.floor(slot / this.rows), slot % this.rows)) slot++;
      this.place(item, { col: Math.floor(slot / this.rows), row: slot % this.rows });
    }
  }

  private occupied(col: number, row: number, ignore?: HTMLElement): boolean {
    return [...this.cells].some(([item, cell]) => item !== ignore && cell.col === col && cell.row === row);
  }

  private place(item: HTMLElement, cell: Cell): void {
    this.cells.set(item, cell);
    item.style.gridColumnStart = String(cell.col + 1);
    item.style.gridRowStart = String(cell.row + 1);
  }

  private readPositions(): Record<string, Cell> {
    const saved: Record<string, Cell> = Object.create(null);
    try {
      for (const [key, cell] of Object.entries<Cell>(JSON.parse(localStorage.getItem(storageKey) ?? '{}'))) {
        if (cell && Number.isInteger(cell.col) && cell.col >= 0 && Number.isInteger(cell.row) && cell.row >= 0) saved[key] = cell;
      }
    } catch { /* Use the default positions when storage is unavailable. */ }
    return saved;
  }
}
