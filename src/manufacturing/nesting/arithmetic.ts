/** Layout-coordinate addition/subtraction of the exact shortest decimal values
 * supplied by binary64 inputs. This avoids cancellation inventing a tiny gap
 * requiring another kerf. No quantisation, unit snapping, epsilon or blank
 * resizing. Multiplication/area metrics retain binary64 reconstruction bounds. */
function decimal(n: number): [bigint, number] {
  if (!Number.isFinite(n)) throw new Error("Nonfinite layout dimension.");
  const [mantissa, exponent = "0"] = n.toString().split("e");
  const decimals = mantissa.includes(".") ? mantissa.length - mantissa.indexOf(".") - 1 : 0;
  return [BigInt(mantissa.replace(".", "")), Number(exponent) - decimals];
}
function combine(a: number, b: number, subtract: boolean): number {
  const [x, ex] = decimal(a), [y, ey] = decimal(b), e = Math.min(ex, ey);
  const p = BigInt(10), value = x * p ** BigInt(ex - e) + (subtract ? -y : y) * p ** BigInt(ey - e);
  const result = Number(`${value}e${e}`);
  if (!Number.isFinite(result)) throw new Error("Layout coordinate overflow.");
  return result;
}
export const mmAdd = (a: number, b: number) => combine(a, b, false);
export const mmSubtract = (a: number, b: number) => combine(a, b, true);
