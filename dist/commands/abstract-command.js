"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AbstractCommand = void 0;
const random_1 = require("./../random");
const charsets_1 = require("./../statics/charsets");
const alphabets_1 = require("./../statics/alphabets");
class AbstractCommand {
    constructor(length = 15, charsets) {
        this._excludeAmbiguous = false;
        this._length = length;
        this._charsets = charsets;
    }
    get length() {
        return this._length;
    }
    set length(length) {
        this._length = length;
    }
    get charsets() {
        return this._charsets;
    }
    set charsets(charsets) {
        this._charsets = charsets;
    }
    get excludeAmbiguous() {
        return this._excludeAmbiguous;
    }
    set excludeAmbiguous(excludeAmbiguous) {
        this._excludeAmbiguous = excludeAmbiguous;
    }
    get chars() {
        const chars = this._charsets.flatMap((charset) => charsets_1.Charsets[charset]);
        return this._excludeAmbiguous ? chars.filter((chr) => !alphabets_1.AMBIGUOUS.includes(chr)) : chars;
    }
    generate() {
        const chars = this.chars;
        return Array.from({ length: this.length }, () => chars[(0, random_1.randomInt)(chars.length)]).join('');
    }
    run() {
        return this.generate();
    }
}
exports.AbstractCommand = AbstractCommand;
