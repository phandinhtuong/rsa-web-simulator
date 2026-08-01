# RSA-Web simulation

This GitHub Pages site reproduces the original `RSA-Web` interface and its
coursework behavior without redesigning it.

**Live site:** https://phandinhtuong.github.io/rsa-web-simulator/

The Encrypt and Decrypt controls use the original browser script. The original
PHP test form is represented by `controller.html`, because GitHub Pages only
serves static files and cannot execute `controller.php`.

## Use the included teaching key

- `e`: `17`
- `n`: `3233`

Enter plaintext and select **Encrypt**. To decrypt, paste the resulting decimal
blocks back into **Input text** and select **Decrypt**.

> Coursework demo only: textbook RSA without padding is not secure for real data.
