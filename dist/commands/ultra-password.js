"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UltraPassword = void 0;
const abstract_command_1 = require("./abstract-command");
class UltraPassword extends abstract_command_1.AbstractCommand {
    constructor(length = 50, charsets = ['alpha', 'numeric', 'special', 'ultra']) {
        super(length, charsets);
    }
}
exports.UltraPassword = UltraPassword;
