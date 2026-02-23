/*! charsheet-player.js
 *  Player-mode overlay for Masks RPG character sheets.
 *  Loaded by player.php; overrides charsheet.js save/load to use server storage.
 *  Requires window.PLAYER_MODE to be set before this script runs.
 */

// ─── Inline SHA-256 (Geraint Luff, public domain) ────────────────────────────
function sha256(ascii) {
    function rightRotate(value, amount) {
        return (value >>> amount) | (value << (32 - amount));
    }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), lengthProperty = 'length';
    var i, j, result = '', words = [];
    var asciiBitLength = ascii[lengthProperty] * 8;
    var hash = sha256.h = sha256.h || [];
    var k    = sha256.k = sha256.k || [];
    var primeCounter = k[lengthProperty];
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
            for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
            hash[primeCounter]    = (mathPow(candidate, 0.5)   * maxWord) | 0;
            k[primeCounter++]     = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        }
    }
    ascii += '\x80';
    while (ascii[lengthProperty] % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii[lengthProperty]; i++) {
        j = ascii.charCodeAt(i);
        if (j >> 8) return;
        words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words[lengthProperty]] = ((asciiBitLength / maxWord) | 0);
    words[words[lengthProperty]] = asciiBitLength;
    for (j = 0; j < words[lengthProperty];) {
        var w = words.slice(j, j += 16);
        var oldHash = hash;
        hash = hash.slice(0, 8);
        for (i = 0; i < 64; i++) {
            var w15 = w[i - 15], w2 = w[i - 2];
            var a = hash[0], e = hash[4];
            var temp1 = hash[7]
                + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                + ((e & hash[5]) ^ ((~e) & hash[6]))
                + k[i]
                + (w[i] = (i < 16) ? w[i] : (
                    w[i - 16]
                    + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                    + w[i - 7]
                    + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                ) | 0);
            var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
            hash = [(temp1 + temp2) | 0].concat(hash);
            hash[4] = (hash[4] + temp1) | 0;
        }
        hash = hash.slice(0, 8);
        for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
        for (j = 3; j + 1; j--) {
            var b = (hash[i] >> (j * 8)) & 255;
            result += ((b < 16) ? '0' : '') + b.toString(16);
        }
    }
    return result;
}
// ─────────────────────────────────────────────────────────────────────────────

(function () {
    if (!window.PLAYER_MODE) return;

    var PM = window.PLAYER_MODE;
    var isEditMode    = false;
    var editPassword  = '';  // plaintext password held while in edit mode

    // ── CSS injected once for view-mode disabled styling ─────────────────────
    var style = document.createElement('style');
    style.textContent = [
        '/* charsheet-player: make disabled inputs look normal in view mode */',
        'body.player-view-mode input:disabled,',
        'body.player-view-mode textarea:disabled,',
        'body.player-view-mode select:disabled {',
        '    color: inherit;',
        '    opacity: 1;',
        '    background: transparent;',
        '    -webkit-text-fill-color: inherit;',
        '    cursor: default;',
        '}',
        '#player-bar {',
        '    position: sticky;',
        '    top: 0;',
        '    background: #2c3e50;',
        '    color: #fff;',
        '    padding: 8px 16px;',
        '    z-index: 200;',
        '    font-family: "Open Sans", sans-serif;',
        '    font-size: 14px;',
        '    display: flex;',
        '    align-items: center;',
        '    gap: 10px;',
        '    box-shadow: 0 2px 4px rgba(0,0,0,0.3);',
        '}',
        '#player-bar button {',
        '    padding: 4px 12px;',
        '    border: none;',
        '    border-radius: 3px;',
        '    cursor: pointer;',
        '    font-size: 13px;',
        '}',
        '#player-bar #pb-edit-btn  { background: #3498db; color: #fff; }',
        '#player-bar #pb-save-btn  { background: #27ae60; color: #fff; }',
        '#player-bar #pb-done-btn  { background: #7f8c8d; color: #fff; }',
        '#player-bar #pb-msg       { font-size: 12px; margin-left: 4px; }',
        '#player-bar .pb-lang      { margin-left: auto; display: flex; gap: 4px; }',
        '#player-bar .pb-lang button { background: #444; color: #ccc; }',
        '#player-bar .pb-lang button.active { background: #fff; color: #2c3e50; font-weight: bold; }'
    ].join('\n');
    document.head.appendChild(style);

    // ── Override 1: suppress original Save/Load/Clear button bar ─────────────
    window.displayButtons = function () { /* player mode provides its own UI */ };

    // ── Override 2: load from server hash instead of URL hash ────────────────
    window.loadCharstuff = function () {
        var hash = PM.savedHash;
        if (!hash || hash.length === 0) return; // new character — leave defaults
        var charData = LZString.decompressFromEncodedURIComponent(hash);
        if (!charData) return;
        var data;
        try { data = JSON.parse(charData); } catch (e) { return; }
        var formElement = document.getElementById('charSheet');
        if (formElement) populate(formElement, data);
    };

    // ── Override 3: save via POST instead of URL hash ─────────────────────────
    window.putCharstuff = function () {
        if (!isEditMode) return;

        var result = {};
        $.each($('form').serializeArray(), function () {
            result[this.name] = this.value;
        });
        var charData = LZString.compressToEncodedURIComponent(JSON.stringify(result));

        setMsg('Saving…', '#aaa');

        $.ajax({
            type:     'POST',
            url:      'api/save.php',
            data:     { name: PM.name, hash: charData, password: editPassword },
            dataType: 'json',
            success: function (res) {
                if (res.ok) {
                    PM.savedHash = charData;
                    setMsg('Saved!', '#2ecc71');
                    setTimeout(function () { setMsg(''); }, 3000);
                } else {
                    setMsg('Save failed: ' + res.error, '#e74c3c');
                }
            },
            error: function () {
                setMsg('Save failed — server error.', '#e74c3c');
            }
        });
    };

    // ── Player bar helpers ────────────────────────────────────────────────────
    function setMsg(text, color) {
        var el = document.getElementById('pb-msg');
        if (!el) return;
        el.textContent = text;
        el.style.color = color || '#fff';
    }

    function setEditMode(enabled) {
        isEditMode = enabled;
        var form = document.getElementById('charSheet');

        if (form) {
            $(form).find('input, textarea, select').prop('disabled', !enabled);
        }

        if (enabled) {
            document.body.classList.remove('player-view-mode');
        } else {
            document.body.classList.add('player-view-mode');
        }

        renderBar();
    }

    function langToggleHTML() {
        var isEn = (PM.lang !== 'fr');
        return '<div class="pb-lang">' +
            '<button type="button" class="pb-lang-btn' + (isEn  ? ' active' : '') + '" data-lang="en">EN</button>' +
            '<button type="button" class="pb-lang-btn' + (!isEn ? ' active' : '') + '" data-lang="fr">FR</button>' +
            '</div>';
    }

    function bindLangButtons() {
        document.querySelectorAll('.pb-lang-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var target = btn.getAttribute('data-lang');
                if (target === PM.lang) return;
                var url = new URL(window.location.href);
                url.searchParams.set('lang', target);
                window.location.href = url.toString();
            });
        });
    }

    function renderBar() {
        var bar = document.getElementById('player-bar');
        if (!bar) return;

        if (isEditMode) {
            bar.innerHTML =
                '<span>Editing: <strong>' + escHtml(PM.display) + '</strong></span>' +
                '<button id="pb-save-btn" type="button">Save</button>' +
                '<button id="pb-done-btn" type="button">Done editing</button>' +
                '<span id="pb-msg"></span>' +
                langToggleHTML();

            document.getElementById('pb-save-btn').addEventListener('click', window.putCharstuff);
            document.getElementById('pb-done-btn').addEventListener('click', function () {
                editPassword = '';
                setEditMode(false);
            });
        } else {
            bar.innerHTML =
                '<span>Viewing: <strong>' + escHtml(PM.display) + '</strong></span>' +
                '<button id="pb-edit-btn" type="button">Edit</button>' +
                '<span id="pb-msg"></span>' +
                langToggleHTML();

            document.getElementById('pb-edit-btn').addEventListener('click', promptForEdit);
        }

        bindLangButtons();
    }

    function promptForEdit() {
        var pw = prompt('Password to edit ' + PM.display + '\'s sheet:');
        if (pw === null) return; // cancelled

        var pwHash = sha256(pw);
        if (pwHash !== PM.passwordHash && pwHash !== PM.masterHash) {
            alert('Incorrect password.');
            return;
        }

        editPassword = pw;
        setEditMode(true);
    }

    function escHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ── Init: runs after charsheet.js's ready (which calls our overrides) ─────
    $(document).ready(function () {
        // Inject the bar before the form
        var bar = document.createElement('div');
        bar.id = 'player-bar';
        var form = document.getElementById('charSheet');
        if (form) {
            form.parentNode.insertBefore(bar, form);
        } else {
            document.body.insertBefore(bar, document.body.firstChild);
        }

        // Start in view mode (disables form, renders bar)
        setEditMode(false);
    });

})();
