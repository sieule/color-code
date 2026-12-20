/* =========================================================
 * code-color - i18n (vi/en/ja)
 * Từ điển mặc định được nhúng trực tiếp (không cần lang.json)
 * ========================================================= */

/* ---------- TỪ ĐIỂN MẶC ĐỊNH (thay cho lang.json) ---------- */
const DEFAULT_TRANSLATIONS = {
  vi: {
    page_title: "Chuyển đổi mã màu",
    heading: "Chuyển đổi mã màu",
    lang_label: "Ngôn ngữ",
    button_home: "Về trang chủ",
    label_rgb: "RGB:",
    placeholder_rgb: "VD: 255, 0, 0",
    button_to_hex: "Chuyển sang HEX",
    label_hex: "HEX:",
    placeholder_hex: "VD: #FF0000",
    button_to_rgb: "Chuyển sang RGB",
    alert_invalid_rgb: "Dữ liệu RGB không hợp lệ! Hãy nhập dạng: 255, 0, 0.",
    alert_invalid_hex: "Dữ liệu HEX không hợp lệ! Hãy nhập dạng: #FF0000."
  },
  en: {
    page_title: "Color Code Converter",
    heading: "Color Code Converter",
    lang_label: "Language",
    button_home: "Back to Home",
    label_rgb: "RGB:",
    placeholder_rgb: "e.g. 255, 0, 0",
    button_to_hex: "Convert to HEX",
    label_hex: "HEX:",
    placeholder_hex: "e.g. #FF0000",
    button_to_rgb: "Convert to RGB",
    alert_invalid_rgb: "Invalid RGB data! Please enter in the format: 255, 0, 0.",
    alert_invalid_hex: "Invalid HEX data! Please enter in the format: #FF0000."
  },
  ja: {
    page_title: "カラーコード変換",
    heading: "カラーコード変換",
    lang_label: "言語",
    button_home: "ホームに戻る",
    label_rgb: "RGB:",
    placeholder_rgb: "例: 255, 0, 0",
    button_to_hex: "HEXに変換",
    label_hex: "HEX:",
    placeholder_hex: "例: #FF0000",
    button_to_rgb: "RGBに変換",
    alert_invalid_rgb: "RGBデータが無効です！255, 0, 0 の形式で入力してください。",
    alert_invalid_hex: "HEXデータが無効です！#FF0000 の形式で入力してください。"
  }
};

/* ---------- STATE ---------- */
let translations = {};
let currentLang = localStorage.getItem('lang') || 'vi';

/* ====================== i18n ====================== */

function t(key) {
    if (!translations[currentLang]) return key;
    const val = translations[currentLang][key];
    return val != null ? val : key;
}

function loadLang() {
    translations = JSON.parse(JSON.stringify(DEFAULT_TRANSLATIONS));
    if (!translations[currentLang]) currentLang = 'vi';
}

function applyLanguage(lang) {
    if (!translations[lang]) lang = 'vi';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;
}

/* ====================== LOGIC ====================== */

function rgbToHex(r, g, b) {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
    return result
        ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
        : null;
}

/* Parse RGB "255, 0, 0" → { r, g, b } | null */
function parseRgb(str) {
    const parts = String(str).split(',').map(s => s.trim());
    if (parts.length !== 3) return null;
    const nums = parts.map(p => {
        const n = parseInt(p, 10);
        return Number.isFinite(n) ? n : NaN;
    });
    if (nums.some(n => isNaN(n) || n < 0 || n > 255)) return null;
    return { r: nums[0], g: nums[1], b: nums[2] };
}

/* ====================== ERROR UI ====================== */

function showError(inputEl, msg) {
    const wrap = inputEl.closest('.converter');
    if (!wrap) return;
    wrap.classList.add('has-error');
    const err = wrap.querySelector('.field-error');
    if (err) err.textContent = msg;
}

function clearError(inputEl) {
    const wrap = inputEl.closest('.converter');
    if (!wrap) return;
    wrap.classList.remove('has-error');
    const err = wrap.querySelector('.field-error');
    if (err) err.textContent = '';
}

/* ====================== SWATCH ====================== */

function updateSwatch(swatchEl, color) {
    if (!swatchEl) return;
    if (color) {
        swatchEl.style.background = color;
        swatchEl.classList.add('active');
    } else {
        swatchEl.style.background = '';
        swatchEl.classList.remove('active');
    }
}

/* ====================== CONVERT ====================== */

function convertToHex(opts = {}) {
    const rgbInput = document.getElementById('rgb-input');
    const hexInput = document.getElementById('hex-input');
    const swatch   = document.getElementById('rgb-swatch');

    const parsed = parseRgb(rgbInput.value);
    if (!parsed) {
        if (!opts.silent) showError(rgbInput, t('alert_invalid_rgb'));
        updateSwatch(swatch, null);
        return false;
    }

    clearError(rgbInput);
    const hex = rgbToHex(parsed.r, parsed.g, parsed.b);
    hexInput.value = hex;
    updateSwatch(swatch, hex);
    clearError(hexInput);
    return true;
}

function convertToRgb(opts = {}) {
    const rgbInput = document.getElementById('rgb-input');
    const hexInput = document.getElementById('hex-input');
    const swatch   = document.getElementById('hex-swatch');

    const rgb = hexToRgb(hexInput.value);
    if (!rgb) {
        if (!opts.silent) showError(hexInput, t('alert_invalid_hex'));
        updateSwatch(swatch, null);
        return false;
    }

    clearError(hexInput);
    rgbInput.value = rgb;
    updateSwatch(swatch, hexInput.value.startsWith('#') ? hexInput.value : '#' + hexInput.value);
    clearError(rgbInput);
    return true;
}

/* ====================== SETUP EVENTS ====================== */

function setupEvents() {
    const rgbInput = document.getElementById('rgb-input');
    const hexInput = document.getElementById('hex-input');
    const hexSwatch = document.getElementById('hex-swatch');

    /* Nút chuyển đổi */
    document.getElementById('to-hex').addEventListener('click', () => convertToHex());
    document.getElementById('to-rgb').addEventListener('click', () => convertToRgb());

    /* Live conversion khi gõ */
    rgbInput.addEventListener('input', () => {
        const value = rgbInput.value.trim();
        if (!value) { clearError(rgbInput); updateSwatch(document.getElementById('rgb-swatch'), null); return; }
        const parsed = parseRgb(value);
        const swatch = document.getElementById('rgb-swatch');
        if (parsed) {
            clearError(rgbInput);
            updateSwatch(swatch, rgbToHex(parsed.r, parsed.g, parsed.b));
            // Không auto-fill hex để tránh giật khi đang gõ dở; chỉ preview swatch
        } else {
            updateSwatch(swatch, null);
        }
    });

    hexInput.addEventListener('input', () => {
        const value = hexInput.value.trim();
        if (!value) { clearError(hexInput); updateSwatch(hexSwatch, null); return; }
        const rgb = hexToRgb(value);
        if (rgb) {
            clearError(hexInput);
            updateSwatch(hexSwatch, value.startsWith('#') ? value : '#' + value);
        } else {
            updateSwatch(hexSwatch, null);
        }
    });

    /* Enter để chuyển */
    rgbInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); convertToHex(); }
    });
    hexInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); convertToRgb(); }
    });
}

/* ====================== INIT ====================== */

function init() {
    loadLang(); // đồng bộ

    setupEvents();

    document.getElementById('langSelect')
        .addEventListener('change', e => applyLanguage(e.target.value));

    applyLanguage(currentLang);
}

init();