"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupedCodes = void 0;
const random_string_1 = require("./random-string");
class GroupedCodes {
    constructor(codes, groups, groupLength, alphabet) {
        this._codes = codes;
        this._groups = groups;
        this._groupLength = groupLength;
        this._alphabet = alphabet;
    }
    run() {
        const group = new random_string_1.RandomString(this._groupLength, this._alphabet);
        return Array.from({ length: this._codes }, () => {
            return Array.from({ length: this._groups }, () => group.run()).join('-');
        }).join('\n');
    }
}
exports.GroupedCodes = GroupedCodes;
