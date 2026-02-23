<?php
/**
 * Player character sheet permalink.
 * Usage: player.php?name=alice
 *
 * Serves the appropriate Masks playbook HTML populated from the player's
 * saved server-side hash. Wraps the existing playbook HTML untouched by
 * rewriting relative asset paths and injecting charsheet-player.js.
 */

$config = require __DIR__ . '/players-config.php';

// ── Validate player name ──────────────────────────────────────────────────────
$name = $_GET['name'] ?? '';
if (!preg_match('/^[a-z0-9_-]+$/', $name) || !isset($config[$name])) {
    http_response_code(404);
    exit('Player not found.');
}

$player   = $config[$name];
$playbook = $player['playbook'];
$display  = $player['display'] ?? ucfirst($name);

// ── Resolve language and playbook file ───────────────────────────────────────
$lang = (($_GET['lang'] ?? 'fr') === 'fr') ? 'fr' : 'en';
$playbookFile = __DIR__ . '/masks/' . $playbook . '/index' . ($lang === 'fr' ? '-fr' : '') . '.html';

// Fall back to English if no French file exists yet for this playbook
if ($lang === 'fr' && !file_exists($playbookFile)) {
    $lang = 'en';
    $playbookFile = __DIR__ . '/masks/' . $playbook . '/index.html';
}

if (!file_exists($playbookFile)) {
    http_response_code(500);
    exit('Playbook file not found. Check players-config.php.');
}

// ── Load saved character hash ─────────────────────────────────────────────────
$hashFile  = __DIR__ . '/players/' . $name . '.json';
$savedHash = file_exists($hashFile) ? trim(file_get_contents($hashFile)) : '';

// ── Build password hashes for client-side comparison ─────────────────────────
$pwHash     = hash('sha256', $player['password']);
$masterHash = hash('sha256', GM_MASTER_PASSWORD);

// ── Load and patch playbook HTML ──────────────────────────────────────────────
$html = file_get_contents($playbookFile);

// Rewrite relative asset paths so they resolve correctly from the project root.
// Playbook HTML lives at masks/{playbook}/index.html, so:
//   ../css/  →  masks/css/      (one level up from playbook dir)
//   ../../js/ →  js/            (two levels up)
$html = str_replace('href="../css/',    'href="masks/css/',  $html);
$html = str_replace('src="../css/',     'src="masks/css/',   $html);
$html = str_replace('src="../../js/',   'src="js/',          $html);

// ── Update page title ─────────────────────────────────────────────────────────
$html = preg_replace(
    '/<title>[^<]*<\/title>/',
    '<title>' . htmlspecialchars($display, ENT_QUOTES) . ' — Masks Character Sheet</title>',
    $html
);

// ── Build the injection block ─────────────────────────────────────────────────
$playerData = json_encode([
    'name'         => $name,
    'display'      => $display,
    'savedHash'    => $savedHash,
    'passwordHash' => $pwHash,
    'masterHash'   => $masterHash,
    'lang'         => $lang,
], JSON_HEX_TAG | JSON_HEX_AMP);

$injection  = '<script>' . "\n";
$injection .= 'window.PLAYER_MODE = ' . $playerData . ';' . "\n";
$injection .= '</script>' . "\n";
$injection .= '<script src="js/charsheet-player.js"></script>' . "\n";

// Inject just before </body>
$html = str_replace('</body>', $injection . '</body>', $html);

// ── Output ────────────────────────────────────────────────────────────────────
header('Content-Type: text/html; charset=utf-8');
echo $html;
