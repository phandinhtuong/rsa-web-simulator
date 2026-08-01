function modPow(base, exponent, modulus) {
  if (modulus <= 1n || exponent < 0n) throw new Error("Invalid RSA key");
  let result = 1n;
  base %= modulus;
  while (exponent > 0n) {
    if (exponent & 1n) result = (result * base) % modulus;
    base = (base * base) % modulus;
    exponent >>= 1n;
  }
  return result;
}

function extendedGcd(a, b) {
  let oldR = a, r = b, oldS = 1n, s = 0n;
  while (r !== 0n) {
    const quotient = oldR / r;
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
  }
  return [oldR, oldS];
}

function modularInverse(value, modulus) {
  const [gcd, coefficient] = extendedGcd(value, modulus);
  if (gcd !== 1n) throw new Error("e is not invertible modulo phi(n)");
  return ((coefficient % modulus) + modulus) % modulus;
}

function integerSqrt(value) {
  if (value < 0n) throw new Error("Cannot take a negative square root");
  if (value < 2n) return value;
  let estimate = 1n << BigInt(Math.ceil(value.toString(2).length / 2));
  let next = (estimate + value / estimate) >> 1n;
  while (next < estimate) {
    estimate = next;
    next = (estimate + value / estimate) >> 1n;
  }
  return estimate;
}

function factorCloseSemiprime(n) {
  let a = integerSqrt(n);
  if (a * a < n) a += 1n;
  for (let attempts = 0; attempts < 1000000; attempts++, a++) {
    const difference = a * a - n;
    const b = integerSqrt(difference);
    if (b * b === difference) {
      const p = a + b;
      const q = a - b;
      if (p > 1n && q > 1n && p * q === n) return [p, q];
    }
  }
  throw new Error("Could not factor n within the coursework-demo limit");
}

function readPublicKey() {
  const e = BigInt(document.getElementById("inputE").value.trim());
  const n = BigInt(document.getElementById("inputN").value.trim());
  if (e <= 1n || n <= 255n) throw new Error("Enter e > 1 and n > 255");
  return { e, n };
}

function encrypt() {
  const { e, n } = readPublicKey();
  const bytes = new TextEncoder().encode(document.getElementById("inputText").value);
  return Array.from(bytes, byte => modPow(BigInt(byte), e, n).toString()).join(" ");
}

function decrypt() {
  const { e, n } = readPublicKey();
  const [p, q] = factorCloseSemiprime(n);
  const d = modularInverse(e, (p - 1n) * (q - 1n));
  const tokens = document.getElementById("inputText").value.trim().split(/\s+/);
  if (tokens.length === 1 && tokens[0] === "") return "";
  const bytes = tokens.map(token => {
    if (!/^\d+$/.test(token)) throw new Error("Cipher text must contain decimal blocks");
    const decoded = modPow(BigInt(token), d, n);
    if (decoded < 0n || decoded > 255n) throw new Error("Decoded block is not a byte");
    return Number(decoded);
  });
  return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes));
}

function setStatus(message, isError) {
  document.getElementById("statusMessage").textContent = message;
  document.getElementById("outputPanel").classList.toggle("is-error", isError);
}

function showResult(operation, successMessage) {
  try {
    document.getElementById("output").value = operation();
    setStatus(successMessage, false);
  } catch (error) {
    document.getElementById("output").value = "Error: " + error.message;
    setStatus(error.message, true);
  }
}

document.getElementById("encryptButton").addEventListener("click", () => {
  showResult(encrypt, "Encryption completed");
});
document.getElementById("decryptButton").addEventListener("click", () => {
  showResult(decrypt, "Key recovered and message decrypted");
});

document.getElementById("loadExampleButton").addEventListener("click", () => {
  document.getElementById("inputText").value = "HELLO";
  document.getElementById("inputE").value = "17";
  document.getElementById("inputN").value = "3233";
  document.getElementById("output").value = "";
  setStatus("Example loaded — select Encrypt message", false);
});

document.getElementById("useOutputButton").addEventListener("click", () => {
  const output = document.getElementById("output").value;
  if (output && !output.startsWith("Error:")) {
    document.getElementById("inputText").value = output;
    setStatus("Output copied to the message field", false);
  }
});
