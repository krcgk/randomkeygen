"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Passphrase = void 0;
const random_1 = require("./../random");
const wordlist_1 = require("./../statics/wordlist");
class Passphrase {
    constructor(words = 6, separator = '-') {
        this._words = words;
        this._separator = separator;
    }
    get words() {
        return this._words;
    }
    set words(words) {
        this._words = words;
    }
    get separator() {
        return this._separator;
    }
    set separator(separator) {
        this._separator = separator;
    }
    run() {
        const words = wordlist_1.Wordlist.words();
        return Array.from({ length: this.words }, () => words[(0, random_1.randomInt)(words.length)]).join(this.separator);
    }
}
exports.Passphrase = Passphrase;
