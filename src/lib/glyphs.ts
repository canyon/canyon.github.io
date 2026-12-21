// A photograph as text: each character's ink stands for the brightness under it, for the hero's darkroom panel.
import sharp from 'sharp';

// From sparse to dense: on a dark ground, a denser glyph reads brighter.
const RAMP = " `.-':_,^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";

/** `cols` × `rows` characters from the centre crop of `file`, the same crop object-fit: cover makes. */
export async function glyphs(file: string, cols: number, rows: number) {
  const { data } = await sharp(file)
    .rotate()
    .resize(cols, rows, { fit: 'cover' })
    .greyscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const last = RAMP.length - 1;
  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) line += RAMP[Math.round((data[y * cols + x] / 255) * last)];
    lines.push(line);
  }
  return lines.join('\n');
}
