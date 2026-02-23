<?php
/**
 * Player configuration for Masks character sheets.
 *
 * To add a new player:
 *   1. Add an entry to the array below (name must be lowercase alphanumeric, hyphens, underscores)
 *   2. Create an empty file:  players/{name}.json
 *   3. Visit player.php?name={name} — the sheet is ready to fill in
 *
 * Playbook options: beacon, bull, delinquent, doomed, janus, legacy, nova, outsider, protege, transformed, villain
 */

define('GM_MASTER_PASSWORD', 'change-this-gm-password');

return [
    // 'slug'  => ['playbook' => '...', 'password' => '...', 'display' => '...'],
    'roxane'   => ['playbook' => 'delinquent', 'password' => '2212', 'display' => 'Roxane'],
    'exemple-enthousiaste'   => ['playbook' => 'beacon', 'password' => 'pwd', 'display' => 'Exemple-enthousiaste'],
    'exemple-brute'   => ['playbook' => 'bull', 'password' => 'pwd', 'display' => 'Exemple-brute'],
    'exemple-delinquant'   => ['playbook' => 'delinquent', 'password' => 'pwd', 'display' => 'Exemple-delinquant'],
    'exemple-condamne'   => ['playbook' => 'doomed', 'password' => 'pwd', 'display' => 'Exemple-condamné'],
    'exemple-masque'   => ['playbook' => 'janus', 'password' => 'pwd', 'display' => 'Exemple-masque'],
    'exemple-heritier'   => ['playbook' => 'legacy', 'password' => 'pwd', 'display' => 'Exemple-héritier'],
    'exemple-nova'   => ['playbook' => 'nova', 'password' => 'pwd', 'display' => 'Exemple-nova'],
    'exemple-etranger'   => ['playbook' => 'outsider', 'password' => 'pwd', 'display' => 'Exemple-étranger'],
    'exemple-protege'   => ['playbook' => 'protege', 'password' => 'pwd', 'display' => 'Exemple-protégé'],
    'exemple-transforme'   => ['playbook' => 'transformed', 'password' => 'pwd', 'display' => 'Exemple-transformé']
];
