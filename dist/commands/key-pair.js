"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeyPair = void 0;
exports.generatePair = generatePair;
const crypto_1 = require("crypto");
const errors_1 = require("./../errors");
function generatePair(algorithm, options = {}) {
    try {
        return crypto_1.generateKeyPairSync(algorithm, options);
    }
    catch (error) {
        throw new errors_1.UnsupportedError(`${algorithm} keys are not supported by Node.js ${process.version}`);
    }
}
class KeyPair {
    constructor(type, size) {
        this._format = 'pem';
        this._type = type;
        this._size = size;
    }
    get type() {
        return this._type;
    }
    get size() {
        return this._size;
    }
    set size(size) {
        this._size = size;
    }
    get format() {
        return this._format;
    }
    set format(format) {
        this._format = format;
    }
    get algorithm() {
        switch (this._type) {
            case 'ml-kem':
            case 'ml-dsa':
                return `${this._type}-${this._size}`;
            default:
                return this._type;
        }
    }
    run() {
        const options = this._type === 'rsa' ? { modulusLength: this._size, publicExponent: 0x10001 } : {};
        const { privateKey, publicKey } = generatePair(this.algorithm, options);
        if (this._format === 'jwk') {
            try {
                return JSON.stringify(privateKey.export({ format: 'jwk' }));
            }
            catch (error) {
                throw new errors_1.UnsupportedError(`jwk export of ${this.algorithm} keys is not supported by Node.js ${process.version}`);
            }
        }
        return String(privateKey.export({ type: 'pkcs8', format: 'pem' })) + String(publicKey.export({ type: 'spki', format: 'pem' }));
    }
}
exports.KeyPair = KeyPair;
