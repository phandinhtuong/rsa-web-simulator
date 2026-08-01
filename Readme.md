# RSA Lab

An interactive, static reconstruction of the original RSA-Web coursework project.
It encrypts UTF-8 text with a public RSA key and demonstrates cryptanalysis by
factoring a deliberately small modulus, recovering the private key, and decrypting
the ciphertext—all inside the browser.

**Live site:** https://phandinhtuong.github.io/rsa-web-simulator/

> Textbook RSA without padding is not secure for real data. This repository is an
> educational visualization only.

## Run locally

Serve the repository with any static server, for example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Test

```powershell
node --test
```

## Original requirement notes

Requirement:
    Encryption: 
        Input: plain text, public key (e,n)
        Output: cipher text
        Encryption flow:
            The plaintext is an English document. Each word of the plain text is encoded as follows
                DOG -> 3*26^2 + 14*26 + 6 = 2398
                CAT -> 2*26^2 + 0*26 + 6 = 19
            Each encoded word then is encrypted using RSA with the public key (e,n)
                Applying square and multiply for determining modulat exponent
    Cryptanalysis:
        Input: cipher text, public key (e,n)
        Output: plaintext
        Hint:
            Determine primes p, q, s.t. n = p * q
            Calculate phi(n)
            Determine private key d
                By using extended Euclidean algorithm
            Decrypt with private key d
                Applying square and multiply for determining modular exponent

Java:
    Main: display input, output, n, e
    TextNumberTransformation: transform 
        String regex = "ƒ";
        String[] getWordArrayByN(String text):
        String[] getWordArray(String text):
        String encodeWord(String plainWord):
        String decodeWord(String cipherWord):
        String[] encodeWordArray(String[] plainWordArray):
        String[] decodeWordArray(String[] cipherWordArray):
        String encodeText(String plainText):
        String decodeText(String cipherText):
    WordNumberTransformation:
        int characterSpace = 95: space, char, numb, punct
        BigInt powerOfBig(BigInteger big, int power):
        BigInt sumOfPower(int numberOfChar): a number to check the length of text
        int findNumberOfChar(BigInt textInNumber):
        int findMultiplicand(int power, BigInt textInNumber):
        String numberToWord(BigInt wordInNumber):
        BigInt wordToNumber(String word):
    SquareAndMultiply:
        BigInt squareAndMultiply(BigInt x, BigInt e, BigInt n):
    ModularExponent:
        long power(long A, long B, long C):
    ModularMultiInverse:
        BigInt modInverse(BigInt e, BigInt phi):
    findPrivateKey FindD:
        BigInt findD(BigInt p, BigInt q, BigInt e):
    findPrivateKey findPQ:
        BigInt sqrt(BigInt x):
        boolean isPrime(long n):
        PandQ findPandQ(BigInt n):
    findPrivateKey.object PandQ:
        long p:
        long q:


Main flow:
    Input input, e, n; check valid.
    Encrypt button:
        String longCipherText = textNumberTrans.encodeText(plainText):
            String[] plainWordArray = getWordArrayByN(plainText):
                int numberOfCharEachWord = WordNumberTrans.findNumberOfChar(n):
                    if (textInNumber < sumOfPower(numberOfChar)) return numberOfChar:
                        sumOfPower: = add(powerOfBig(Long.toString(characterSpace)), numberOfChar):
                String[] wordArrayByN = new String[text.length()/numberOfCharEachWord];
                wordArrayByN = text.split("(?<=\\G.{"+numberOfCharEachWord+"})");
            String[] cipherWordArray = encodeWordArray(plainWordArray):
                String[] cipherWordArray = new String[plainWordArray.length];
                loop for cipherWordArray.length: cipherWordArray[i] = encodeWord(plainWordArray[i]):
                    BigInt plainWordInNumber = wordToNumber(plainWord):
                    BigInt cipherWordInNumber = squareAndMultiply(plainWordInNumber, e, n):
                        z = x ^ e mod n;
                    String cipherWord = numberToWord(cipherWordInNumber):
                        in numberOfChar = findNumberOfChar(wordInNumber);
                        int power = numberOfChar - 1;
                        int multiplicand = 0;
                        multiplicand = findMultiplicand(power, wordInNumber):
                            int multiplicand = characterSpace;
                            checkPower =  textInNumber.subtract((powerOfBig(new BigInteger(Long.toString(characterSpace)), power).multiply(new BigInteger(String.valueOf(multiplicand)))));
                        BigInteger letterInNumber = (powerOfBig(new BigInteger(Long.toString(characterSpace)), power)).multiply(new BigInteger(String.valueOf(multiplicand)));
                        wordInNumber = wordInNumber.subtract(letterInNumber);
                        multiplicand = characterSpace + 1 - multiplicand;
                        letter = (char) (multiplicand -1 + ' ');
                        returnText += letter;
            String cipherText += cipherWordArray[i];
