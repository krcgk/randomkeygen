"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomInt = randomInt;
const crypto_1 = require("crypto");
const RANGE = 0x100000000;
function randomInt(max) {
    if (!Number.isSafeInteger(max) || max < 1 || max > RANGE) {
        throw new RangeError(`max must be an integer between 1 and ${RANGE}: ${max}`);
    }
    const limit = RANGE - (RANGE % max);
    for (;;) {
        const value = (0, crypto_1.randomBytes)(4).readUInt32BE(0);
        if (value < limit) {
            return value % max;
        }
    }
}
