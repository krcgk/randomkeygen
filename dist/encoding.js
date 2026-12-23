"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.base32 = base32;
exports.encode = encode;
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32(bytes) {
    let output = '';
    let value = 0;
    let bits = 0;
    for (const byte of bytes) {
        value = (value << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            output += BASE32[(value >>> (bits - 5)) & 31];
            bits -= 5;
        }
        value &= (1 << bits) - 1;
    }
    if (bits > 0) {
        output += BASE32[(value << (5 - bits)) & 31];
    }
    return output;
}
function encode(bytes, encoding) {
    switch (encoding) {
        case 'hex':
            return bytes.toString('hex');
        case 'base64':
            return bytes.toString('base64');
        case 'base64url':
            return bytes.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        case 'base32':
            return base32(bytes);
    }
}
