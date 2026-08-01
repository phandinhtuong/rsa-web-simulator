(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RSA = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function modPow(base, exponent, modulus) {
    if (modulus <= 1n) throw new Error("The modulus n must be greater than 1.");
    if (exponent < 0n) throw new Error("The exponent cannot be negative.");

    let result = 1n;
    let factor = ((base % modulus) + modulus) % modulus;
    let power = exponent;

    while (power > 0n) {
      if (power & 1n) result = (result * factor) % modulus;
      factor = (factor * factor) % modulus;
      power >>= 1n;
    }

    return result;
  }

  function gcd(a, b) {
    let left = a < 0n ? -a : a;
    let right = b < 0n ? -b : b;
    while (right !== 0n) [left, right] = [right, left % right];
    return left;
  }

  function extendedGcd(a, b) {
    let oldR = a;
    let r = b;
    let oldS = 1n;
    let s = 0n;

    while (r !== 0n) {
      const quotient = oldR / r;
      [oldR, r] = [r, oldR - quotient * r];
      [oldS, s] = [s, oldS - quotient * s];
    }

    return { gcd: oldR, coefficient: oldS };
  }

  function modularInverse(value, modulus) {
    const result = extendedGcd(value, modulus);
    if (result.gcd !== 1n) {
      throw new Error("e and φ(n) are not coprime, so no private key exists.");
    }
    return ((result.coefficient % modulus) + modulus) % modulus;
  }

  function integerSqrt(value) {
    if (value < 0n) throw new Error("Cannot calculate the square root of a negative number.");
    if (value < 2n) return value;

    let estimate = 1n << BigInt(Math.ceil(value.toString(2).length / 2));
    let next = (estimate + value / estimate) >> 1n;
    while (next < estimate) {
      estimate = next;
      next = (estimate + value / estimate) >> 1n;
    }
    return estimate;
  }

  function isPrime(value) {
    if (value < 2n) return false;
    if (value === 2n || value === 3n) return true;
    if (value % 2n === 0n || value % 3n === 0n) return false;

    for (let divisor = 5n; divisor * divisor <= value; divisor += 6n) {
      if (value % divisor === 0n || value % (divisor + 2n) === 0n) return false;
    }
    return true;
  }

  function factorSemiprime(n, maxAttempts = 1000000) {
    if (n < 6n) throw new Error("n is too small to be a semiprime modulus.");
    if (n > 1000000000000n) {
      throw new Error("Cryptanalysis is limited to n ≤ 1,000,000,000,000 to keep the browser responsive.");
    }
    if (n % 2n === 0n) {
      const other = n / 2n;
      if (isPrime(other)) return { p: 2n, q: other, attempts: 1 };
    }

    // Trial division quickly finds the deliberately small factors used in class examples.
    let attempts = 0;
    for (let divisor = 3n; divisor * divisor <= n && attempts < maxAttempts; divisor += 2n) {
      attempts += 1;
      if (n % divisor === 0n) {
        const other = n / divisor;
        if (!isPrime(divisor) || !isPrime(other)) {
          throw new Error("n factors, but it is not the product of two prime numbers.");
        }
        return { p: divisor, q: other, attempts };
      }
    }

    // Fermat's method also handles moderately larger primes when p and q are close.
    let a = integerSqrt(n);
    if (a * a < n) a += 1n;
    for (let fermatAttempts = 0; fermatAttempts < maxAttempts; fermatAttempts += 1, a += 1n) {
      const difference = a * a - n;
      const b = integerSqrt(difference);
      if (b * b === difference) {
        const p = a - b;
        const q = a + b;
        if (p > 1n && isPrime(p) && isPrime(q)) {
          return { p, q, attempts: attempts + fermatAttempts + 1 };
        }
      }
    }

    throw new Error("Could not factor n within the one-million-step classroom limit.");
  }

  function parsePositiveInteger(value, name) {
    const text = String(value).trim();
    if (!/^\d+$/.test(text)) throw new Error(`${name} must be a positive whole number.`);
    return BigInt(text);
  }

  function validatePublicKey(eValue, nValue) {
    const e = parsePositiveInteger(eValue, "e");
    const n = parsePositiveInteger(nValue, "n");
    if (e <= 1n) throw new Error("The public exponent e must be greater than 1.");
    if (n <= 255n) throw new Error("The modulus n must be greater than 255 for UTF-8 bytes.");
    if (e >= n) throw new Error("For this simulator, e must be smaller than n.");
    return { e, n };
  }

  function parseCiphertext(value, n) {
    const text = String(value).trim();
    if (!text) throw new Error("Enter at least one ciphertext block.");

    return text.split(/[\s,]+/).map((token) => {
      if (!/^\d+$/.test(token)) {
        throw new Error("Ciphertext must contain decimal blocks separated by spaces.");
      }
      const block = BigInt(token);
      if (block >= n) throw new Error(`Ciphertext block ${token} must be smaller than n.`);
      return block;
    });
  }

  function encryptText(text, eValue, nValue) {
    const { e, n } = validatePublicKey(eValue, nValue);
    const bytes = new TextEncoder().encode(String(text));
    if (bytes.length === 0) throw new Error("Enter a message to encrypt.");

    const blocks = Array.from(bytes, (byte) => modPow(BigInt(byte), e, n));
    return {
      blocks,
      ciphertext: blocks.map(String).join(" "),
      byteLength: bytes.length,
      e,
      n,
    };
  }

  function recoverPrivateKey(e, n) {
    const factored = factorSemiprime(n);
    const phi = (factored.p - 1n) * (factored.q - 1n);
    if (gcd(e, phi) !== 1n) {
      throw new Error("e is not coprime with φ(n); this is not a valid RSA public key.");
    }
    const d = modularInverse(e, phi);
    return { ...factored, phi, d };
  }

  function decryptText(ciphertext, eValue, nValue) {
    const { e, n } = validatePublicKey(eValue, nValue);
    const blocks = parseCiphertext(ciphertext, n);
    const recovered = recoverPrivateKey(e, n);
    const decoded = blocks.map((block) => modPow(block, recovered.d, n));

    for (const byte of decoded) {
      if (byte < 0n || byte > 255n) {
        throw new Error("A decrypted block is outside the UTF-8 byte range; check the key and ciphertext.");
      }
    }

    let plaintext;
    try {
      plaintext = new TextDecoder("utf-8", { fatal: true }).decode(
        new Uint8Array(decoded.map(Number)),
      );
    } catch {
      throw new Error("The decrypted bytes are not valid UTF-8; check the key and ciphertext.");
    }

    return { plaintext, blocks, e, n, ...recovered };
  }

  return {
    decryptText,
    encryptText,
    factorSemiprime,
    gcd,
    integerSqrt,
    isPrime,
    modPow,
    modularInverse,
    parseCiphertext,
    recoverPrivateKey,
    validatePublicKey,
  };
});
