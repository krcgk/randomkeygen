import { CommandManager } from './managers/command-manager'
import { TinyPassword } from './commands/tiny-password'
import { StrongPassword } from './commands/strong-password'
import { UltraPassword } from './commands/ultra-password'
import { CodeigniterAppKey } from './commands/codeigniter-app-key'
import { Passphrase } from './commands/passphrase'
import { Uuid } from './commands/uuid'
import { Ulid } from './commands/ulid'
import { RandomBytes } from './commands/random-bytes'
import { RandomString } from './commands/random-string'
import { Pin } from './commands/pin'
import { GroupedCodes } from './commands/grouped-codes'
import { ObjectId } from './commands/object-id'
import { WordpressSalts } from './commands/wordpress-salts'
import { KeyPair } from './commands/key-pair'
import { Wireguard } from './commands/wireguard'
import { Alphabets } from './statics/alphabets'

const commandManager = new CommandManager()

commandManager.commands = {
    tiny: new TinyPassword(),
    strong: new StrongPassword(),
    ultra: new UltraPassword(),
    phrase: new Passphrase(),
    pin: new Pin(),
    wifi: new RandomString(20, Alphabets.unambiguous),
    backup: new GroupedCodes(10, 2, 5, Alphabets.hex),
    recovery: new GroupedCodes(1, 8, 4, Alphabets.crockford),

    hex: new RandomBytes(32, 'hex'),
    base64: new RandomBytes(32, 'base64'),
    base64url: new RandomBytes(32, 'base64url'),
    token: new RandomBytes(32, 'base64url'),
    csrf: new RandomBytes(32, 'base64url'),
    apikey: new RandomString(32, Alphabets.base62),
    jwt: new RandomBytes(32, 'base64'),
    hmac: new RandomBytes(32, 'hex'),
    webhook: new RandomBytes(32, 'base64', 'whsec_'),
    totp: new RandomBytes(20, 'base32'),
    salt: new RandomBytes(16, 'hex'),
    aes256: new RandomBytes(32, 'hex'),
    psk: new RandomBytes(32, 'base64'),

    uuid: new Uuid(4),
    uuidv7: new Uuid(7),
    ulid: new Ulid(),
    nanoid: new RandomString(21, Alphabets.nanoid),
    objectid: new ObjectId(),

    ed25519: new KeyPair('ed25519'),
    rsa: new KeyPair('rsa', 3072),
    wireguard: new Wireguard(),
    mlkem: new KeyPair('ml-kem', 768),
    mldsa: new KeyPair('ml-dsa', 65),

    laravel: new RandomBytes(32, 'base64', 'base64:'),
    codeigniter4: new RandomBytes(32, 'hex', 'hex2bin:'),
    codeigniter: new CodeigniterAppKey(),
    symfony: new RandomBytes(16, 'hex'),
    django: new RandomString(50, Alphabets.django),
    rails: new RandomBytes(64, 'hex'),
    flask: new RandomBytes(32, 'hex'),
    authjs: new RandomBytes(32, 'base64'),
    phoenix: new RandomString(64, Alphabets.base64),
    wordpress: new WordpressSalts(),
}

export default commandManager
