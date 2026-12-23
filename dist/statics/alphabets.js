"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AMBIGUOUS = exports.Alphabets = void 0;
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
exports.Alphabets = {
    base62: UPPER + LOWER + DIGITS,
    base64: UPPER + LOWER + DIGITS + '+/',
    nanoid: UPPER + LOWER + DIGITS + '_-',
    digits: DIGITS,
    hex: '0123456789abcdef',
    crockford: '0123456789ABCDEFGHJKMNPQRSTVWXYZ',
    unambiguous: 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',
    django: LOWER + DIGITS + '!@#$%^&*(-_=+)',
    wordpress: LOWER + UPPER + DIGITS + '!@#$%^&*()-_ []{}<>~`+=,.;:/?|',
};
exports.AMBIGUOUS = ['0', 'O', '1', 'l', 'I'];
