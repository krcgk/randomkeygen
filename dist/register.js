"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const command_manager_1 = require("./managers/command-manager");
const tiny_password_1 = require("./commands/tiny-password");
const strong_password_1 = require("./commands/strong-password");
const ultra_password_1 = require("./commands/ultra-password");
const codeigniter_app_key_1 = require("./commands/codeigniter-app-key");
const passphrase_1 = require("./commands/passphrase");
const uuid_1 = require("./commands/uuid");
const ulid_1 = require("./commands/ulid");
const random_bytes_1 = require("./commands/random-bytes");
const random_string_1 = require("./commands/random-string");
const pin_1 = require("./commands/pin");
const grouped_codes_1 = require("./commands/grouped-codes");
const object_id_1 = require("./commands/object-id");
const wordpress_salts_1 = require("./commands/wordpress-salts");
const key_pair_1 = require("./commands/key-pair");
const wireguard_1 = require("./commands/wireguard");
const alphabets_1 = require("./statics/alphabets");
const commandManager = new command_manager_1.CommandManager();
commandManager.commands = {
    tiny: new tiny_password_1.TinyPassword(),
    strong: new strong_password_1.StrongPassword(),
    ultra: new ultra_password_1.UltraPassword(),
    phrase: new passphrase_1.Passphrase(),
    pin: new pin_1.Pin(),
    wifi: new random_string_1.RandomString(20, alphabets_1.Alphabets.unambiguous),
    backup: new grouped_codes_1.GroupedCodes(10, 2, 5, alphabets_1.Alphabets.hex),
    recovery: new grouped_codes_1.GroupedCodes(1, 8, 4, alphabets_1.Alphabets.crockford),
    hex: new random_bytes_1.RandomBytes(32, 'hex'),
    base64: new random_bytes_1.RandomBytes(32, 'base64'),
    base64url: new random_bytes_1.RandomBytes(32, 'base64url'),
    token: new random_bytes_1.RandomBytes(32, 'base64url'),
    csrf: new random_bytes_1.RandomBytes(32, 'base64url'),
    apikey: new random_string_1.RandomString(32, alphabets_1.Alphabets.base62),
    jwt: new random_bytes_1.RandomBytes(32, 'base64'),
    hmac: new random_bytes_1.RandomBytes(32, 'hex'),
    webhook: new random_bytes_1.RandomBytes(32, 'base64', 'whsec_'),
    totp: new random_bytes_1.RandomBytes(20, 'base32'),
    salt: new random_bytes_1.RandomBytes(16, 'hex'),
    aes256: new random_bytes_1.RandomBytes(32, 'hex'),
    psk: new random_bytes_1.RandomBytes(32, 'base64'),
    uuid: new uuid_1.Uuid(4),
    uuidv7: new uuid_1.Uuid(7),
    ulid: new ulid_1.Ulid(),
    nanoid: new random_string_1.RandomString(21, alphabets_1.Alphabets.nanoid),
    objectid: new object_id_1.ObjectId(),
    ed25519: new key_pair_1.KeyPair('ed25519'),
    rsa: new key_pair_1.KeyPair('rsa', 3072),
    wireguard: new wireguard_1.Wireguard(),
    mlkem: new key_pair_1.KeyPair('ml-kem', 768),
    mldsa: new key_pair_1.KeyPair('ml-dsa', 65),
    laravel: new random_bytes_1.RandomBytes(32, 'base64', 'base64:'),
    codeigniter4: new random_bytes_1.RandomBytes(32, 'hex', 'hex2bin:'),
    codeigniter: new codeigniter_app_key_1.CodeigniterAppKey(),
    symfony: new random_bytes_1.RandomBytes(16, 'hex'),
    django: new random_string_1.RandomString(50, alphabets_1.Alphabets.django),
    rails: new random_bytes_1.RandomBytes(64, 'hex'),
    flask: new random_bytes_1.RandomBytes(32, 'hex'),
    authjs: new random_bytes_1.RandomBytes(32, 'base64'),
    phoenix: new random_string_1.RandomString(64, alphabets_1.Alphabets.base64),
    wordpress: new wordpress_salts_1.WordpressSalts(),
};
exports.default = commandManager;
