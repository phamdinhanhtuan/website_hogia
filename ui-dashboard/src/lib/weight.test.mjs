// Chạy bằng test runner có sẵn của Node (không thêm thư viện): npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatWeight, parseToGrams, splitWeight } from "./weight.ts";

test("BR-WGT-02: hiển thị thông minh — dưới 1 kg dùng gram", () => {
  assert.equal(formatWeight(900), "900 g");
  assert.equal(formatWeight(0), "0 g");
  assert.equal(formatWeight(999), "999 g");
});

test("BR-WGT-02: từ 1 kg dùng kg, bỏ số 0 thừa, dấu phẩy thập phân", () => {
  assert.equal(formatWeight(19_000), "19 kg");
  assert.equal(formatWeight(6_250), "6,25 kg");
  assert.equal(formatWeight(19_050), "19,05 kg");
  assert.equal(formatWeight(1_234_567), "1.234,567 kg");
  assert.equal(formatWeight(-50), "−50 g");
});

test("BR-WGT-01: từ chối số thực", () => {
  assert.throws(() => formatWeight(0.9));
  assert.throws(() => formatWeight(19_000.5));
});

test("splitWeight tách số và đơn vị cho màn cân", () => {
  assert.deepEqual(splitWeight(13_000), { value: "13", unit: "kg" });
  assert.deepEqual(splitWeight(900), { value: "900", unit: "g" });
});

test("BR-WGT-03: đọc số gõ tay thành số nguyên gram, không qua phép nhân số thực", () => {
  assert.equal(parseToGrams("13", "kg"), 13_000);
  assert.equal(parseToGrams("6,25", "kg"), 6_250);
  assert.equal(parseToGrams("0,9", "kg"), 900);
  assert.equal(parseToGrams("19,05", "kg"), 19_050);
  // 0,1 + 0,2 kiểu số thực sẽ lệch; chuỗi thì không
  assert.equal(parseToGrams("0,3", "kg"), 300);
  assert.equal(parseToGrams("13000", "g"), 13_000);
  for (const v of [parseToGrams("6,25", "kg"), parseToGrams("13000", "g")]) assert.ok(Number.isInteger(v));
});

test("BR-WGT-03: chặn nhập sai", () => {
  assert.equal(parseToGrams("1,2345", "kg"), null, "quá 3 chữ số lẻ (< 1 g)");
  assert.equal(parseToGrams("12,5", "g"), null, "gram không có phần lẻ");
  assert.equal(parseToGrams("", "kg"), null);
  assert.equal(parseToGrams("abc", "kg"), null);
  assert.equal(parseToGrams("-5", "kg"), null);
});
