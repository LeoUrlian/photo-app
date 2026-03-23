export async function applyFrame(
  photoDataUrl: string,
  frameUrl: string,
  width = 1080,
  height = 1920,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context não disponível');

  const photo = await loadImage(photoDataUrl);

  // Tenta carregar a moldura, mas não quebra se não existir
  let frame: HTMLImageElement | null = null;
  try {
    frame = await loadImage(frameUrl);
  } catch {
    // frame.png não existe — continua sem moldura
  }

  drawImageCover(ctx, photo, 0, 0, width, height);
  if (frame) ctx.drawImage(frame, 0, 0, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao exportar canvas como Blob'));
      },
      'image/jpeg',
      0.92,
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  const imgRatio = img.width / img.height;
  const destRatio = dw / dh;

  let sx: number, sy: number, sw: number, sh: number;

  if (imgRatio > destRatio) {
    sh = img.height;
    sw = img.height * destRatio;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    sw = img.width;
    sh = img.width / destRatio;
    sx = 0;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}
