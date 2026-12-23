"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StrongPassword = void 0;
const abstract_command_1 = require("./abstract-command");
class StrongPassword extends abstract_command_1.AbstractCommand {
    constructor(length = 36, charsets = ['alpha', 'numeric', 'special']) {
        super(length, charsets);
    }
}
exports.StrongPassword = StrongPassword;
