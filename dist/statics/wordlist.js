"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Wordlist = exports.WORDLIST_PATH = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
exports.WORDLIST_PATH = (0, path_1.join)(__dirname, '..', '..', 'wordlists', 'eff_large_wordlist.txt');
const WORDLIST_SIZE = 7776;
let cache;
exports.Wordlist = {
    words() {
        if (cache === undefined) {
            const words = (0, fs_1.readFileSync)(exports.WORDLIST_PATH, 'utf8')
                .split('\n')
                .filter((line) => line !== '')
                .map((line) => line.split('\t')[1]);
            if (words.length !== WORDLIST_SIZE || new Set(words).size !== WORDLIST_SIZE) {
                throw new Error(`Wordlist is corrupted: ${exports.WORDLIST_PATH}`);
            }
            cache = words;
        }
        return cache;
    },
};
