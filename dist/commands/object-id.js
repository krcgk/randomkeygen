"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObjectId = void 0;
const crypto_1 = require("crypto");
const random_1 = require("./../random");
const COUNTER_RANGE = 0x1000000;
class ObjectId {
    run() {
        if (this._processRandom === undefined || this._counter === undefined) {
            this._processRandom = (0, crypto_1.randomBytes)(5);
            this._counter = (0, random_1.randomInt)(COUNTER_RANGE);
        }
        const bytes = Buffer.alloc(12);
        bytes.writeUInt32BE(Math.floor(Date.now() / 1000), 0);
        this._processRandom.copy(bytes, 4);
        bytes.writeUIntBE(this._counter, 9, 3);
        this._counter = (this._counter + 1) % COUNTER_RANGE;
        return bytes.toString('hex');
    }
}
exports.ObjectId = ObjectId;
