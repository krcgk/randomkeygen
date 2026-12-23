"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WordpressSalts = exports.WORDPRESS_KEYS = void 0;
const random_string_1 = require("./random-string");
const alphabets_1 = require("./../statics/alphabets");
exports.WORDPRESS_KEYS = [
    'AUTH_KEY',
    'SECURE_AUTH_KEY',
    'LOGGED_IN_KEY',
    'NONCE_KEY',
    'AUTH_SALT',
    'SECURE_AUTH_SALT',
    'LOGGED_IN_SALT',
    'NONCE_SALT',
];
class WordpressSalts {
    run() {
        const salt = new random_string_1.RandomString(64, alphabets_1.Alphabets.wordpress);
        const width = Math.max(...exports.WORDPRESS_KEYS.map((key) => key.length)) + 11;
        return exports.WORDPRESS_KEYS.map((key) => `define('${key}',`.padEnd(width) + `'${salt.run()}');`).join('\n');
    }
}
exports.WordpressSalts = WordpressSalts;
