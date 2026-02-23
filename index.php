<?php
$players = require __DIR__ . '/players-config.php';
?><!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Masks RPG Character Sheets</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      max-width: 38em;
      margin: 3em auto;
      padding: 0 1.5em;
      color: #222;
    }
    h1 { margin-bottom: 0.3em; }
    h2 { margin-top: 2em; margin-bottom: 0.3em; font-size: 1em; text-transform: uppercase; letter-spacing: 0.05em; color: #888; }
    p { color: #555; }
    ul { line-height: 2; padding-left: 1.2em; margin-top: 0.4em; }
    a { color: #2a7ae2; }
    .playbook { color: #999; font-size: 0.85em; margin-left: 0.4em; }
    .bonus { color: #888; font-size: 0.9em; }
  </style>
</head>
<body>
  <h1>Masks RPG Character Sheets</h1>
  <p>Bookmarkable HTML playbooks for <a href="https://www.magpiegames.com/masks/">Masks: A New Generation</a>.</p>

  <h2>Players</h2>
  <ul>
    <?php foreach ($players as $slug => $player): ?>
    <li>
      <a href="player.php?name=<?= htmlspecialchars($slug, ENT_QUOTES) ?>">
        <?= htmlspecialchars($player['display'], ENT_QUOTES) ?>
      </a>
      <span class="playbook"><?= htmlspecialchars(ucfirst($player['playbook']), ENT_QUOTES) ?></span>
    </li>
    <?php endforeach; ?>
  </ul>

  <h2>Blank playbooks</h2>
  <ul>
    <li><a href="masks/beacon">Beacon</a></li>
    <li><a href="masks/bull">Bull</a></li>
    <li><a href="masks/delinquent">Delinquent</a></li>
    <li><a href="masks/doomed">Doomed</a></li>
    <li><a href="masks/janus">Janus</a></li>
    <li><a href="masks/legacy">Legacy</a></li>
    <li><a href="masks/nova">Nova</a></li>
    <li><a href="masks/outsider">Outsider</a></li>
    <li><a href="masks/protege">Protege</a></li>
    <li><a href="masks/transformed">Transformed</a></li>
    <li><a href="masks/villain">Villain</a> <span class="bonus">(bonus sheet)</span></li>
  </ul>
</body>
</html>
