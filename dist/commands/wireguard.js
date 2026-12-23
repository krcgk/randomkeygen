"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Wireguard = void 0;
const key_pair_1 = require("./key-pair");
class Wireguard {
    run() {
        const { privateKey, publicKey } = (0, key_pair_1.generatePair)('x25519');
        const privateRaw = privateKey.export({ type: 'pkcs8', format: 'der' }).slice(-32);
        const publicRaw = publicKey.export({ type: 'spki', format: 'der' }).slice(-32);
        return `PrivateKey = ${privateRaw.toString('base64')}\nPublicKey = ${publicRaw.toString('base64')}`;
    }
}
exports.Wireguard = Wireguard;
