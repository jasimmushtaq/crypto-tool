

class CryptoApp {
    constructor() {
        this.currentMethod = 'caesar';
        this.currentMode = 'encrypt';
        this.initElements();
        this.initEventListeners();
        this.updateDescription();
        this.updateOptions();
    }

    initElements() {
        this.methodSelect = document.getElementById('cryptoMethod');
        this.inputText = document.getElementById('inputText');
        this.outputText = document.getElementById('outputText');
        this.descriptionText = document.getElementById('descriptionText');
        
        this.encryptBtn = document.getElementById('encryptBtn');
        this.decryptBtn = document.getElementById('decryptBtn');
        this.convertBtn = document.getElementById('convertBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.clearBtn = document.getElementById('clearInput');
        this.swapBtn = document.getElementById('swapBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        this.caesarShift = document.getElementById('caesarShift');
        this.vigenereKey = document.getElementById('vigenereKey');
        this.affineA = document.getElementById('affineA');
        this.affineB = document.getElementById('affineB');
        
        this.caesarOptions = document.getElementById('caesarOptions');
        this.vigenereOptions = document.getElementById('vigenereOptions');
        this.affineOptions = document.getElementById('affineOptions');
        
        this.inputCharCount = document.getElementById('inputCharCount');
        this.outputCharCount = document.getElementById('outputCharCount');
        
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toastMessage');
    }

    initEventListeners() {
        this.methodSelect.addEventListener('change', () => {
            this.currentMethod = this.methodSelect.value;
            this.updateDescription();
            this.updateOptions();
            this.convert();
        });

        this.encryptBtn.addEventListener('click', () => {
            this.setMode('encrypt');
        });
        this.decryptBtn.addEventListener('click', () => {
            this.setMode('decrypt');
        });

        this.inputText.addEventListener('input', () => {
            this.updateCharCount(this.inputText, this.inputCharCount);
            this.convert();
        });

        this.caesarShift.addEventListener('input', () => this.convert());
        this.vigenereKey.addEventListener('input', () => this.convert());
        this.affineA.addEventListener('input', () => this.convert());
        this.affineB.addEventListener('input', () => this.convert());

        this.convertBtn.addEventListener('click', () => this.convert());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.clearBtn.addEventListener('click', () => this.clearInput());
        this.swapBtn.addEventListener('click', () => this.swapTexts());
        this.resetBtn.addEventListener('click', () => this.reset());
    }

    setMode(mode) {
        this.currentMode = mode;
        if (mode === 'encrypt') {
            this.encryptBtn.classList.add('active');
            this.decryptBtn.classList.remove('active');
        } else {
            this.decryptBtn.classList.add('active');
            this.encryptBtn.classList.remove('active');
        }
        this.convert();
    }

    updateDescription() {
        const description = CryptoMethods.descriptions[this.currentMethod];
        this.descriptionText.textContent = description;
    }

    updateOptions() {
        // Hide all options
        this.caesarOptions.style.display = 'none';
        this.vigenereOptions.style.display = 'none';
        this.affineOptions.style.display = 'none';

        switch (this.currentMethod) {
            case 'caesar':
                this.caesarOptions.style.display = 'block';
                break;
            case 'vigenere':
                this.vigenereOptions.style.display = 'block';
                break;
            case 'affine':
                this.affineOptions.style.display = 'block';
                break;
        }
    }

    convert() {
        const input = this.inputText.value;
        if (!input) {
            this.outputText.value = '';
            this.updateCharCount(this.outputText, this.outputCharCount);
            return;
        }

        try {
            let result;
            const method = CryptoMethods[this.currentMethod];

            let params = [];
            switch (this.currentMethod) {
                case 'caesar':
                    params = [parseInt(this.caesarShift.value) || 3];
                    break;
                case 'vigenere':
                    params = [this.vigenereKey.value || 'KEY'];
                    break;
                case 'affine':
                    params = [
                        parseInt(this.affineA.value) || 5,
                        parseInt(this.affineB.value) || 8
                    ];
                    break;
            }

            if (this.currentMode === 'encrypt') {
                result = method.encrypt(input, ...params);
            } else {
                result = method.decrypt(input, ...params);
            }

            this.outputText.value = result;
            this.updateCharCount(this.outputText, this.outputCharCount);
        } catch (error) {
            this.showToast('Error: ' + error.message, 'error');
            this.outputText.value = '';
            this.updateCharCount(this.outputText, this.outputCharCount);
        }
    }

    updateCharCount(textarea, countElement) {
        const count = textarea.value.length;
        countElement.textContent = `${count} character${count !== 1 ? 's' : ''}`;
    }

    async copyToClipboard() {
        const text = this.outputText.value;
        if (!text) {
            this.showToast('Nothing to copy!', 'warning');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard!', 'success');
        } catch (err) {
            this.outputText.select();
            document.execCommand('copy');
            this.showToast('Copied to clipboard!', 'success');
        }
    }

    clearInput() {
        this.inputText.value = '';
        this.outputText.value = '';
        this.updateCharCount(this.inputText, this.inputCharCount);
        this.updateCharCount(this.outputText, this.outputCharCount);
        this.inputText.focus();
    }

    swapTexts() {
        const temp = this.inputText.value;
        this.inputText.value = this.outputText.value;
        this.outputText.value = temp;
        this.updateCharCount(this.inputText, this.inputCharCount);
        this.updateCharCount(this.outputText, this.outputCharCount);
        this.convert();
        this.showToast('Input and output swapped!', 'info');
    }

    reset() {
        this.inputText.value = '';
        this.outputText.value = '';
        
        this.methodSelect.value = 'caesar';
        this.currentMethod = 'caesar';
        
        this.setMode('encrypt');
        
        this.caesarShift.value = 3;
        this.vigenereKey.value = 'KEY';
        this.affineA.value = 5;
        this.affineB.value = 8;
        
        this.updateDescription();
        this.updateOptions();
        this.updateCharCount(this.inputText, this.inputCharCount);
        this.updateCharCount(this.outputText, this.outputCharCount);
        
        this.showToast('Reset to defaults!', 'info');
    }

    showToast(message, type = 'success') {
        this.toastMessage.textContent = message;
        this.toast.className = 'toast';
        
        if (type === 'error') {
            this.toast.style.background = '#dc3545';
        } else if (type === 'warning') {
            this.toast.style.background = '#ffc107';
            this.toast.style.color = '#333';
        } else if (type === 'info') {
            this.toast.style.background = '#17a2b8';
        } else {
            this.toast.style.background = '#28a745';
            this.toast.style.color = 'white';
        }
        
        this.toast.classList.add('show');
        
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CryptoApp();
});
