"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Pin = void 0;
exports.isWeakPin = isWeakPin;
const random_string_1 = require("./random-string");
const alphabets_1 = require("./../statics/alphabets");
function isWeakPin(pin) {
    const digits = pin.split('').map(Number);
    const steps = digits.slice(1).map((digit, index) => digit - digits[index]);
    return steps.every((step) => step === 0) || steps.every((step) => step === 1) || steps.every((step) => step === -1);
}
class Pin extends random_string_1.RandomString {
    constructor(length = 6) {
        super(length, alphabets_1.Alphabets.digits);
    }
    run() {
        for (;;) {
            const pin = super.run();
            if (!isWeakPin(pin)) {
                return pin;
            }
        }
    }
}
exports.Pin = Pin;
