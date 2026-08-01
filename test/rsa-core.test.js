const assert = require("node:assert/strict");
const test = require("node:test");
const RSA = require("../rsa-core.js");

test("modPow matches the classic RSA example", () => {
  assert.equal(RSA.modPow(65n, 17n, 3233n), 2790n);
});

test("modular inverse recovers the private exponent", () => {
  assert.equal(RSA.modularInverse(17n, 3120n), 2753n);
});

test("factorSemiprime recovers both primes", () => {
  const result = RSA.factorSemiprime(3233n);
  assert.deepEqual([result.p, result.q].sort(), [53n, 61n]);
});

test("text encrypts and decrypts through recovered key", () => {
  const encrypted = RSA.encryptText("HELLO RSA", "17", "3233");
  const decrypted = RSA.decryptText(encrypted.ciphertext, "17", "3233");
  assert.equal(decrypted.plaintext, "HELLO RSA");
  assert.equal(decrypted.d, 2753n);
});

test("UTF-8 text makes a round trip", () => {
  const encrypted = RSA.encryptText("Xin chào 👋", "17", "3233");
  const decrypted = RSA.decryptText(encrypted.ciphertext, "17", "3233");
  assert.equal(decrypted.plaintext, "Xin chào 👋");
});

test("invalid public keys and cipher blocks are rejected", () => {
  assert.throws(() => RSA.encryptText("A", "1", "3233"), /greater than 1/);
  assert.throws(() => RSA.encryptText("A", "17", "255"), /greater than 255/);
  assert.throws(() => RSA.decryptText("3233", "17", "3233"), /smaller than n/);
});
