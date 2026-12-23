"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RandomBytes = void 0;
const crypto_1 = require("crypto");
const encoding_1 = require("./../encoding");
class RandomBytes {
    constructor(bytes, encoding, prefix = '') {
        this._bytes = bytes;
        this._encoding = encoding;
        this._prefix = prefix;
    }
    get bytes() {
        return this._bytes;
    }
    set bytes(bytes) {
        this._bytes = bytes;
    }
    get encoding() {
        return this._encoding;
    }
    get prefix() {
        return this._prefix;
    }
    run() {
        return this._prefix + (0, encoding_1.encode)((0, crypto_1.randomBytes)(this._bytes), this._encoding);
    }
}
exports.RandomBytes = RandomBytes;
