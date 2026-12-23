"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeigniterAppKey = void 0;
const abstract_command_1 = require("./abstract-command");
class CodeigniterAppKey extends abstract_command_1.AbstractCommand {
    constructor(length = 32, charsets = ['alpha', 'numeric']) {
        super(length, charsets);
    }
    run() {
        return this.generate().toUpperCase();
    }
}
exports.CodeigniterAppKey = CodeigniterAppKey;
