import { describe, expect, test } from "bun:test";
import { calculate } from "../public/calculator-core.js";

describe("Kalkulator aritmetika sederhana", () => {
  test.each([
    [7, "+", 5, 12],
    [7, "-", 5, 2],
    [7, "*", 5, 35],
    [7, "/", 2, 3.5],
  ])("menghitung %d %s %d", (left, operator, right, expected) => {
    expect(calculate(left, operator, right)).toBe(expected);
  });

  test("menolak pembagian dengan nol", () => {
    expect(() => calculate(10, "/", 0)).toThrow("Tidak bisa membagi dengan nol");
  });

  test("menolak operator yang tidak dikenal", () => {
    expect(() => calculate(2, "%", 2)).toThrow("Operator tidak dikenal");
  });
});
