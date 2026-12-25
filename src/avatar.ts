export type Direction = 'left' | 'right' | 'up' | 'down';

export function drawAvatar(canvas: CanvasRenderingContext2D, facing: Direction, stride: number): void {
  const ink = '#1e1922';
  const phase = Math.floor(stride * 9) % 4;
  const step = phase === 1 ? 1 : phase === 3 ? -1 : 0;
  const side = facing === 'left' || facing === 'right';

  const pixel = (color: string, x: number, y: number, width: number, height: number) => {
    canvas.fillStyle = color;
    canvas.fillRect(x, y, width, height);
  };

  canvas.clearRect(0, 0, 18, 24);
  pixel('#09171599', 3, 21, 12, 2);
  pixel('#09171599', 5, 23, 8, 1);
  canvas.save();
  if (facing === 'left') {
    canvas.translate(18, 0);
    canvas.scale(-1, 1);
  }
  pixel('#12191e', 5, 17, 4, 4 + step);
  pixel('#12191e', 10, 17, 4, 4 - step);
  pixel('#526572', 6, 18, 2, 1 + step);
  pixel('#526572', 11, 18, 2, 1 - step);
  pixel(ink, 4, 10, 11, 8);
  pixel(ink, 2, 12, 15, 4);
  pixel('#a65035', 3, 12, 13, 3);
  pixel('#bd683c', 5, 11, 9, 6);
  pixel('#efaa61', 5, 11, 8, 2);
  pixel('#d88d5d', 3, 15, 2, 1);
  pixel('#d88d5d', 14, 15, 2, 1);
  if (facing !== 'up') pixel('#61382a', side ? 12 : 9, 13, 1, 4);

  pixel(ink, 5, 1, 8, 1);
  pixel(ink, 3, 2, 12, 8);
  pixel(ink, 5, 10, 8, 1);
  pixel('#533c32', 5, 2, 8, 3);
  pixel('#724e36', 5, 3, 6, 1);
  if (facing === 'up') {
    pixel('#45312d', 4, 5, 10, 4);
    pixel('#533c32', 5, 9, 8, 1);
  } else {
    pixel('#bd7958', side ? 8 : 5, 5, side ? 7 : 8, 4);
    pixel('#e7ab7c', side ? 10 : 6, 6, side ? 5 : 6, 3);
    pixel('#e7ab7c', side ? 10 : 6, 9, side ? 4 : 6, 1);
    if (!side) pixel(ink, 7, 6, 1, 2);
    pixel(ink, side ? 12 : 11, 6, 1, 2);
  }
  canvas.restore();
}
