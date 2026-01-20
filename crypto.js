

const CryptoMethods = {
    descriptions: {
        caesar: "Caesar Cipher shifts each letter by a fixed number of positions in the alphabet. For example, with shift 3, A becomes D, B becomes E, etc.",
        base64: "Base64 encoding converts binary data into ASCII text format using 64 different characters. Commonly used for data transmission.",
        rot13: "ROT13 is a special case of Caesar cipher with shift 13. Applying ROT13 twice returns the original text.",
        binary: "Binary encoding converts each character into its 8-bit binary representation (0s and 1s).",
        hex: "Hexadecimal encoding converts each character into its hexadecimal (base-16) representation.",
        morse: "Morse code represents characters as sequences of dots (.) and dashes (-), separated by spaces.",
        reverse: "Reverse text simply reverses the order of characters in the text.",
        atbash: "Atbash cipher replaces each letter with its opposite in the alphabet (A↔Z, B↔Y, etc.).",
        vigenere: "Vigenère cipher uses a keyword to shift letters by different amounts, making it more secure than Caesar cipher.",
        affine: "Affine cipher uses a mathematical function (ax + b) mod 26 to encrypt each letter."
    },

    caesar: {
        encrypt: (text, shift = 3) => {
            return text.replace(/[a-zA-Z]/g, (char) => {
                const start = char <= 'Z' ? 65 : 97;
                return String.fromCharCode(((char.charCodeAt(0) - start + shift) % 26) + start);
            });
        },
        decrypt: (text, shift = 3) => {
            return CryptoMethods.caesar.encrypt(text, 26 - (shift % 26));
        }
    },

    base64: {
        encrypt: (text) => {
            try {
                return btoa(unescape(encodeURIComponent(text)));
            } catch (e) {
                throw new Error('Failed to encode to Base64');
            }
        },
        decrypt: (text) => {
            try {
                return decodeURIComponent(escape(atob(text)));
            } catch (e) {
                throw new Error('Invalid Base64 string');
            }
        }
    },

    rot13: {
        encrypt: (text) => {
            return CryptoMethods.caesar.encrypt(text, 13);
        },
        decrypt: (text) => {
            return CryptoMethods.caesar.encrypt(text, 13); // ROT13 is its own inverse
        }
    },

    binary: {
        encrypt: (text) => {
            return text.split('').map(char => {
                return char.charCodeAt(0).toString(2).padStart(8, '0');
            }).join(' ');
        },
        decrypt: (text) => {
            try {
                return text.split(' ').map(bin => {
                    return String.fromCharCode(parseInt(bin, 2));
                }).join('');
            } catch (e) {
                throw new Error('Invalid binary string');
            }
        }
    },

    hex: {
        encrypt: (text) => {
            return text.split('').map(char => {
                return char.charCodeAt(0).toString(16).padStart(2, '0');
            }).join(' ');
        },
        decrypt: (text) => {
            try {
                return text.split(' ').map(hex => {
                    return String.fromCharCode(parseInt(hex, 16));
                }).join('');
            } catch (e) {
                throw new Error('Invalid hexadecimal string');
            }
        }
    },

    morse: {
        morseMap: {
            'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
            'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
            'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
            'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
            'Y': '-.--', 'Z': '--..', '0': '-----', '1': '.----', '2': '..---',
            '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
            '8': '---..', '9': '----.', ' ': '/'
        },
        encrypt: (text) => {
            const morseMap = CryptoMethods.morse.morseMap;
            return text.toUpperCase().split('').map(char => {
                return morseMap[char] || char;
            }).join(' ');
        },
        decrypt: (text) => {
            const morseMap = CryptoMethods.morse.morseMap;
            const reverseMap = Object.fromEntries(
                Object.entries(morseMap).map(([k, v]) => [v, k])
            );
            return text.split(' ').map(code => {
                return reverseMap[code] || code;
            }).join('');
        }
    },

    reverse: {
        encrypt: (text) => {
            return text.split('').reverse().join('');
        },
        decrypt: (text) => {
            return text.split('').reverse().join('');
        }
    },

    atbash: {
        encrypt: (text) => {
            return text.replace(/[a-zA-Z]/g, (char) => {
                const start = char <= 'Z' ? 65 : 97;
                return String.fromCharCode(start + (25 - (char.charCodeAt(0) - start)));
            });
        },
        decrypt: (text) => {
            return CryptoMethods.atbash.encrypt(text); // Atbash is its own inverse
        }
    },

    vigenere: {
        encrypt: (text, key = 'KEY') => {
            if (!key || key.length === 0) {
                throw new Error('Vigenère cipher requires a key');
            }
            key = key.toUpperCase();
            let keyIndex = 0;
            return text.replace(/[a-zA-Z]/g, (char) => {
                const start = char <= 'Z' ? 65 : 97;
                const shift = key.charCodeAt(keyIndex % key.length) - 65;
                keyIndex++;
                return String.fromCharCode(((char.charCodeAt(0) - start + shift) % 26) + start);
            });
        },
        decrypt: (text, key = 'KEY') => {
            if (!key || key.length === 0) {
                throw new Error('Vigenère cipher requires a key');
            }
            key = key.toUpperCase();
            let keyIndex = 0;
            return text.replace(/[a-zA-Z]/g, (char) => {
                const start = char <= 'Z' ? 65 : 97;
                const shift = key.charCodeAt(keyIndex % key.length) - 65;
                keyIndex++;
                return String.fromCharCode(((char.charCodeAt(0) - start - shift + 26) % 26) + start);
            });
        }
    },

    affine: {
        gcd: (a, b) => {
            while (b !== 0) {
                let temp = b;
                b = a % b;
                a = temp;
            }
            return a;
        },
        modInverse: (a, m) => {
            for (let x = 1; x < m; x++) {
                if ((a * x) % m === 1) return x;
            }
            return 1;
        },
        encrypt: (text, a = 5, b = 8) => {
            if (CryptoMethods.affine.gcd(a, 26) !== 1) {
                throw new Error('Parameter A must be coprime with 26');
            }
            return text.replace(/[a-zA-Z]/g, (char) => {
                const start = char <= 'Z' ? 65 : 97;
                const x = char.charCodeAt(0) - start;
                const encrypted = (a * x + b) % 26;
                return String.fromCharCode(encrypted + start);
            });
        },
        decrypt: (text, a = 5, b = 8) => {
            if (CryptoMethods.affine.gcd(a, 26) !== 1) {
                throw new Error('Parameter A must be coprime with 26');
            }
            const aInv = CryptoMethods.affine.modInverse(a, 26);
            return text.replace(/[a-zA-Z]/g, (char) => {
                const start = char <= 'Z' ? 65 : 97;
                const y = char.charCodeAt(0) - start;
                const decrypted = (aInv * (y - b + 26)) % 26;
                return String.fromCharCode(decrypted + start);
            });
        }
    }
};
