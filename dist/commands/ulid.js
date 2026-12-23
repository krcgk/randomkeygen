"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ulid = exports.CROCKFORD_BASE32 = void 0;
const random_1 = require("./../random");
exports.CROCKFORD_BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
class Ulid {
    run() {
        let time = Date.now();
        let timestamp = '';
        for (let i = 0; i < 10; i++) {
            timestamp = exports.CROCKFORD_BASE32[time % 32] + timestamp;
            time = Math.floor(time / 32);
        }
        const randomness = Array.from({ length: 16 }, () => exports.CROCKFORD_BASE32[(0, random_1.randomInt)(32)]).join('');
        return timestamp + randomness;
    }
}
exports.Ulid = Ulid;
