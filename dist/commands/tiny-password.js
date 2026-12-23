"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TinyPassword = void 0;
const abstract_command_1 = require("./abstract-command");
class TinyPassword extends abstract_command_1.AbstractCommand {
    constructor(length = 12, charsets = ['alpha', 'numeric']) {
        super(length, charsets);
    }
}
exports.TinyPassword = TinyPassword;
