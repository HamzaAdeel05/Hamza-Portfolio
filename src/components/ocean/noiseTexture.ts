import { DataTexture, FloatType, NearestFilter, RGBAFormat } from "three";

const SIZE = 256; // matches the mask in noiseLookup.glsl
const fract = (x: number) => x - Math.floor(x);

/** hash21() from noise.glsl. */
function hash(x: number, y: number) {
  let [a, b, c] = [fract(x * 0.1031), fract(y * 0.1031), fract(x * 0.1031)];
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d; b += d; c += d;
  return fract((a + b) * c);
}

/** Corner values of each noise cell from -128 to 127, repeating beyond. */
export function createNoiseTexture() {
  const data = new Float32Array(SIZE * SIZE * 4);
  const signed = (i: number) => (i < SIZE / 2 ? i : i - SIZE);
  const corner = (x: number, y: number) => hash(signed(x % SIZE), signed(y % SIZE));
  for (let y = 0, n = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      data[n++] = corner(x, y);
      data[n++] = corner(x + 1, y);
      data[n++] = corner(x, y + 1);
      data[n++] = corner(x + 1, y + 1);
    }
  }
  const texture = new DataTexture(data, SIZE, SIZE, RGBAFormat, FloatType);
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.needsUpdate = true;
  return texture;
}
