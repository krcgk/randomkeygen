"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RandomString = void 0;
const random_1 = require("./../random");
class RandomString {
    constructor(length, alphabet, prefix = '') {
        this._length = length;
        this._alphabet = alphabet;
        this._prefix = prefix;
    }
    get length() {
        return this._length;
    }
    set length(length) {
        this._length = length;
    }
    get alphabet() {
        return this._alphabet;
    }
    get prefix() {
        return this._prefix;
    }
    set prefix(prefix) {
        this._prefix = prefix;
    }
    run() {
        return this._prefix + Array.from({ length: this._length }, () => this._alphabet[(0, random_1.randomInt)(this._alphabet.length)]).join('');
    }
}
exports.RandomString = RandomString;
