export type Direction = 'left' | 'right' | 'up' | 'down';

export function drawAvatar(canvas: CanvasRenderingContext2D, facing: Direction, stride: number): void {
  const ink = '#18151e';
  const hair = '#29232b';
  const curl = '#484052';
  const skinShade = '#9c5d44';
  const skin = '#cf8c64';
  const skinLight = '#e7ac7b';
  const fabricShade = '#a09b98';
  const fabric = '#e9dfcc';
  const fabricLight = '#fff2d4';
  const jeans = '#42596c';
  const jeansShade = '#283746';
  const phase = Math.floor(stride * 10) % 4;
  const step = phase === 1 ? 2 : phase === 3 ? -2 : 0;
  const profile = facing === 'left' || facing === 'right';
  const back = facing === 'up';

  const pixel = (color: string, x: number, y: number, width: number, height: number) => {
    canvas.fillStyle = color;
    canvas.fillRect(x, y, width, height);
  };

  canvas.clearRect(0, 0, 26, 32);
  pixel('#08100e80', 5, 29, 16, 2);
  pixel('#08100e80', 7, 31, 12, 1);
  canvas.save();
  if (facing === 'left') {
    canvas.translate(26, 0);
    canvas.scale(-1, 1);
  }

  // Legs and shoes move in opposite phases, with the hips centered.
  for (const [x, offset] of [[8, step], [14, -step]]) {
    pixel(ink, x, 22, 5, 8 + offset);
    pixel(jeansShade, x + 1, 22, 3, 6 + offset);
    pixel(jeans, x + 1, 23, 2, 4 + offset);
    pixel(fabricShade, x + 1, 28 + offset, 3, 1);
  }

  // The wide sleeves and shaded forearms define the muscular silhouette.
  if (profile) {
    pixel(ink, 7, 13, 12, 11);
    pixel(fabricShade, 8, 14, 10, 8);
    pixel(fabric, 10, 14, 8, 7);
    pixel(ink, 9, 15, 7, 9);
    pixel(fabricLight, 10, 15, 5, 3);
    pixel(skinShade, 10, 18, 5, 5);
    pixel(skin, 11, 18, 4, 3);
    pixel(skinLight, 12, 18, 2, 2);
    pixel(fabricLight, 16, 14, 2, 1);
  } else {
    pixel(ink, 5, 13, 16, 4);
    pixel(ink, 3, 15, 20, 5);
    pixel(ink, 2, 18, 6, 5);
    pixel(ink, 18, 18, 6, 5);
    pixel(ink, 7, 17, 12, 7);
    pixel(fabricShade, 4, 16, 18, 3);
    pixel(fabric, 5, 14, 16, 3);
    pixel(fabric, 8, 16, 10, 7);
    pixel(fabricLight, 5, 15, 15, 1);
    pixel(fabricShade, 8, 21, 10, 2);
    pixel(skinShade, 3, 19, 4, 3);
    pixel(skinShade, 19, 19, 4, 3);
    pixel(skin, 3, 18, 4, 3);
    pixel(skin, 19, 18, 4, 3);
    pixel(skinLight, 4, 18, 2, 2);
    pixel(skinLight, 20, 18, 2, 2);
    if (!back) {
      pixel(fabricLight, 8, 16, 4, 2);
      pixel(fabricLight, 14, 16, 4, 2);
      pixel(fabricShade, 12, 17, 2, 4);
      pixel(fabricLight, 12, 18, 1, 1);
    }
  }
  pixel(skinShade, 11, 12, 4, 3);

  // Curly hair, a defined chin and a thin moustache from the reference photo.
  pixel(ink, 7, 2, 12, 9);
  pixel(ink, 9, 1, 3, 2);
  pixel(ink, 13, 0, 3, 2);
  pixel(ink, 17, 1, 3, 3);
  pixel(ink, 5, 4, 4, 5);
  pixel(ink, 18, 3, 3, 6);
  pixel(hair, 7, 3, 12, 6);
  pixel(hair, 9, 2, 8, 2);
  pixel(curl, 8, 4, 2, 1);
  pixel(curl, 11, 3, 2, 1);
  pixel(curl, 15, 2, 2, 1);
  pixel(curl, 15, 5, 3, 1);
  pixel(curl, 18, 4, 2, 1);
  if (back) {
    pixel(ink, 8, 8, 10, 5);
    pixel(hair, 9, 8, 8, 4);
    pixel(curl, 10, 8, 2, 1);
    pixel(curl, 14, 9, 2, 1);
    pixel(skinShade, 11, 13, 4, 1);
  } else if (profile) {
    pixel(ink, 10, 7, 10, 6);
    pixel(skinShade, 11, 8, 9, 4);
    pixel(skin, 13, 8, 6, 4);
    pixel(skinLight, 17, 10, 3, 1);
    pixel(ink, 17, 8, 2, 1);
    pixel(hair, 17, 11, 2, 1);
    pixel(hair, 15, 12, 4, 1);
  } else {
    pixel(ink, 8, 7, 10, 7);
    pixel(skinShade, 7, 9, 12, 3);
    pixel(skin, 9, 7, 8, 6);
    pixel(skinLight, 10, 9, 6, 2);
    pixel(hair, 9, 7, 2, 1);
    pixel(hair, 12, 7, 1, 2);
    pixel(hair, 15, 7, 2, 1);
    pixel(ink, 10, 9, 1, 1);
    pixel(ink, 15, 9, 1, 1);
    pixel(hair, 11, 11, 4, 1);
    pixel(fabricLight, 12, 12, 2, 1);
    pixel(hair, 11, 13, 4, 1);
  }
  canvas.restore();
}
