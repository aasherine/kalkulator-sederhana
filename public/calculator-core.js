export function calculate(left, operator, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError("Masukkan angka yang valid");
  }

  let result;
  switch (operator) {
    case "+":
      result = left + right;
      break;
    case "-":
      result = left - right;
      break;
    case "*":
      result = left * right;
      break;
    case "/":
      if (right === 0) {
        throw new RangeError("Tidak bisa membagi dengan nol");
      }
      result = left / right;
      break;
    default:
      throw new TypeError("Operator tidak dikenal");
  }

  if (!Number.isFinite(result)) {
    throw new RangeError("Hasil berada di luar batas angka");
  }

  return result;
}
