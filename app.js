(function () {
  "use strict";

  const state = { mode: "encrypt", output: "" };
  const elements = {
    tabs: Array.from(document.querySelectorAll(".mode-tab")),
    encryptPanel: document.getElementById("encrypt-panel"),
    decryptPanel: document.getElementById("decrypt-panel"),
    inputHeading: document.getElementById("input-heading"),
    outputHeading: document.getElementById("output-heading"),
    runLabel: document.getElementById("run-label"),
    plainText: document.getElementById("plain-text"),
    cipherText: document.getElementById("cipher-text"),
    keyE: document.getElementById("key-e"),
    keyN: document.getElementById("key-n"),
    runButton: document.getElementById("run-operation"),
    loadExample: document.getElementById("load-example"),
    copyButton: document.getElementById("copy-output"),
    resultBox: document.getElementById("result-box"),
    resultValue: document.getElementById("result-value"),
    resultPlaceholder: document.getElementById("result-placeholder"),
    status: document.getElementById("status-message"),
    metrics: document.getElementById("metrics"),
    metricBlocks: document.getElementById("metric-blocks"),
    metricModulus: document.getElementById("metric-modulus"),
    metricThirdLabel: document.getElementById("metric-third-label"),
    metricThird: document.getElementById("metric-third"),
    recoveryCard: document.getElementById("recovery-card"),
    recoveredP: document.getElementById("recovered-p"),
    recoveredQ: document.getElementById("recovered-q"),
    recoveredPhi: document.getElementById("recovered-phi"),
    recoveredD: document.getElementById("recovered-d"),
  };

  function clearResult() {
    state.output = "";
    elements.resultValue.hidden = true;
    elements.resultPlaceholder.hidden = false;
    elements.resultPlaceholder.textContent =
      state.mode === "encrypt"
        ? "Your encrypted message will appear here."
        : "The recovered plaintext will appear here.";
    elements.resultBox.classList.remove("is-error", "is-success");
    elements.status.textContent = "";
    elements.status.classList.remove("is-error");
    elements.metrics.hidden = true;
    elements.recoveryCard.hidden = true;
    elements.copyButton.disabled = true;
  }

  function setMode(mode) {
    state.mode = mode;
    const isEncrypt = mode === "encrypt";

    elements.tabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    elements.encryptPanel.hidden = !isEncrypt;
    elements.decryptPanel.hidden = isEncrypt;
    elements.inputHeading.textContent = isEncrypt ? "Plaintext message" : "Ciphertext blocks";
    elements.outputHeading.textContent = isEncrypt ? "Encrypted blocks" : "Recovered plaintext";
    elements.runLabel.textContent = isEncrypt ? "Encrypt message" : "Factor key & decrypt";
    clearResult();
  }

  function showResult(value, metrics) {
    state.output = value;
    elements.resultValue.textContent = value;
    elements.resultValue.hidden = false;
    elements.resultPlaceholder.hidden = true;
    elements.resultBox.classList.remove("is-error");
    elements.resultBox.classList.add("is-success");
    elements.copyButton.disabled = false;
    elements.metrics.hidden = false;
    elements.metricBlocks.textContent = String(metrics.blocks);
    elements.metricModulus.textContent = String(metrics.modulus);
    elements.metricThirdLabel.textContent = metrics.thirdLabel;
    elements.metricThird.textContent = String(metrics.third);
  }

  function showError(error) {
    state.output = "";
    elements.resultValue.hidden = true;
    elements.resultPlaceholder.hidden = false;
    elements.resultPlaceholder.textContent = "The operation could not be completed.";
    elements.resultBox.classList.remove("is-success");
    elements.resultBox.classList.add("is-error");
    elements.status.textContent = error instanceof Error ? error.message : String(error);
    elements.status.classList.add("is-error");
    elements.metrics.hidden = true;
    elements.recoveryCard.hidden = true;
    elements.copyButton.disabled = true;
  }

  function runOperation() {
    elements.status.textContent = "";
    elements.status.classList.remove("is-error");

    try {
      if (state.mode === "encrypt") {
        const result = RSA.encryptText(
          elements.plainText.value,
          elements.keyE.value,
          elements.keyN.value,
        );
        showResult(result.ciphertext, {
          blocks: result.blocks.length,
          modulus: result.n,
          thirdLabel: "UTF-8 BYTES",
          third: result.byteLength,
        });
        elements.status.textContent = "Encryption complete using modular exponentiation.";
        elements.cipherText.value = result.ciphertext;
      } else {
        const result = RSA.decryptText(
          elements.cipherText.value,
          elements.keyE.value,
          elements.keyN.value,
        );
        showResult(result.plaintext, {
          blocks: result.blocks.length,
          modulus: result.n,
          thirdLabel: "FACTOR STEPS",
          third: result.attempts,
        });
        elements.recoveredP.textContent = String(result.p);
        elements.recoveredQ.textContent = String(result.q);
        elements.recoveredPhi.textContent = String(result.phi);
        elements.recoveredD.textContent = String(result.d);
        elements.recoveryCard.hidden = false;
        elements.status.textContent = "Private key recovered and ciphertext decrypted.";
      }
    } catch (error) {
      showError(error);
    }
  }

  function loadExample(shouldFocus = false) {
    elements.keyE.value = "17";
    elements.keyN.value = "3233";
    elements.plainText.value = "HELLO RSA";
    elements.cipherText.value = RSA.encryptText("HELLO RSA", "17", "3233").ciphertext;
    clearResult();
    if (shouldFocus) {
      if (state.mode === "decrypt") elements.cipherText.focus();
      else elements.plainText.focus();
    }
  }

  async function copyOutput() {
    if (!state.output) return;
    try {
      await navigator.clipboard.writeText(state.output);
      const original = elements.copyButton.innerHTML;
      elements.copyButton.textContent = "Copied";
      window.setTimeout(() => {
        elements.copyButton.innerHTML = original;
      }, 1500);
    } catch {
      elements.resultValue.focus();
      elements.status.textContent = "Select the result and copy it manually.";
    }
  }

  elements.tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + direction + elements.tabs.length) % elements.tabs.length;
      elements.tabs[nextIndex].focus();
      setMode(elements.tabs[nextIndex].dataset.mode);
    });
  });

  elements.runButton.addEventListener("click", runOperation);
  elements.loadExample.addEventListener("click", () => loadExample(true));
  elements.copyButton.addEventListener("click", copyOutput);
  document.getElementById("current-year").textContent = String(new Date().getFullYear());

  loadExample();
})();
