document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const themeToggleButton = document.getElementById('theme-toggle');
    const body = document.body;
    const inputText = document.getElementById('input-text');
    const outputText = document.getElementById('output-text');
    const inputLabel = document.getElementById('input-label');
    const outputLabel = document.getElementById('output-label');
    const copyButton = document.getElementById('copy-button');
    const clearButton = document.getElementById('clear-button');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // --- Translator Logic ---
    const arToFrancoMap = {
        'أ': '2', 'إ': '2', 'آ': '2', 'ؤ': '2', 'ئ': '2', 'ء': '2', 'ا': 'a',
        'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'د': 'd', 'ذ': 'dh',
        'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ف': 'f', 'ق': 'q',
        'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y',
        'ح': '7', 'خ': '5', 'ص': '9', 'ض': "9'", 'ط': '6', 'ظ': "6'",
        'ع': '3', 'غ': '8', 'ة': 'a', 'ى': 'a'
    };

    const francoToArMap = {
        "th": "ث", "sh": "ش", "dh": "ذ", "6'": "ظ", "9'": "ض",
        '2': 'ء', '3': 'ع', '5': 'خ', '6': 'ط', '7': 'ح', '8': 'غ', '9': 'ص',
        'a': 'ا', 'b': 'ب', 't': 'ت', 'g': 'ج', 'd': 'د', 'r': 'ر', 'z': 'ز',
        's': 'س', 'f': 'ف', 'q': 'ق', 'k': 'ك', 'l': 'ل', 'm': 'م', 'n': 'ن',
        'h': 'ه', 'w': 'و', 'y': 'ي'
    };

    const francoKeys = Object.keys(francoToArMap).sort((a, b) => b.length - a.length);
    const francoRegex = new RegExp(francoKeys.join('|'), 'gi');

    const translateArToFranco = (text) => {
        return text.split('').map(char => arToFrancoMap[char] || char).join('');
    };

    const translateFrancoToAr = (text) => {
        return text.replace(francoRegex, (matched) => francoToArMap[matched.toLowerCase()] || matched);
    };

    const translate = (text, direction) => {
        return direction === 'ar-to-franco' ? translateArToFranco(text) : translateFrancoToAr(text);
    };

    // --- Theme Switcher ---
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            body.classList.add('dark');
        } else {
            body.classList.remove('dark');
        }
    };

    themeToggleButton.addEventListener('click', () => {
        const newTheme = body.classList.contains('dark') ? 'light' : 'dark';
        localStorage.setItem('theme', newTheme);
        applyTheme(newTheme);
    });

    // Load saved theme or use system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));


    // --- Main App Logic ---
    inputText.addEventListener('input', () => {
        const text = inputText.value;

        if (text.trim() === '') {
            outputText.value = '';
            clearButton.classList.remove('visible');
            return;
        }

        clearButton.classList.add('visible');

        const arabicRegex = /[\u0600-\u06FF]/;
        const isArabic = arabicRegex.test(text);
        const direction = isArabic ? 'ar-to-franco' : 'franco-to-ar';

        if (isArabic) {
            inputLabel.textContent = 'العربية';
            outputLabel.textContent = 'الفرانكو';
            inputText.dir = 'rtl';
            outputText.dir = 'ltr';
        } else {
            inputLabel.textContent = 'الفرانكو';
            outputLabel.textContent = 'العربية';
            inputText.dir = 'ltr';
            outputText.dir = 'rtl';
        }

        outputText.value = translate(text, direction);
    });

    // --- Button Actions ---
    clearButton.addEventListener('click', () => {
        inputText.value = '';
        outputText.value = '';
        clearButton.classList.remove('visible');
        inputText.focus();
    });

    copyButton.addEventListener('click', () => {
        if (outputText.value) {
            navigator.clipboard.writeText(outputText.value)
                .then(() => showToast("تم نسخ النتيجة إلى الحافظة"))
                .catch(err => console.error('Failed to copy: ', err));
        }
    });

    // --- Toast Notification ---
    let toastTimeout;
    const showToast = (message) => {
        clearTimeout(toastTimeout);
        toastMessage.textContent = message;
        toast.classList.add('show');
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };
});