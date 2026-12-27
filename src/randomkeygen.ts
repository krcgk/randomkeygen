#!/usr/bin/env node

import { readFileSync } from 'fs'
import { join } from 'path'
import { ArgumentError, parseArgs } from './parse-args'
import commandManager from './register'
import { Charsets } from './statics/charsets'
import { UnsupportedError } from './errors'

type Range = [number, number]

interface Spec {
    group:string
    description:string
    length?:Range
    bytes?:Range
    words?:Range
    sizes?:Array<number>
    formats?:boolean
    charsets?:boolean
    separator?:boolean
    prefix?:boolean
    ambiguous?:boolean
    upper?:boolean
}

const PASSWORDS = 'Passwords'
const SECRETS = 'Secrets & tokens'
const IDENTIFIERS = 'Identifiers'
const KEY_PAIRS = 'Key pairs'
const FRAMEWORKS = 'Frameworks'

const password = (description:string):Spec => ({
    group: PASSWORDS, description, length: [1, 4096], charsets: true, ambiguous: true, upper: true,
})

const secret = (description:string, bytes?:Range):Spec => ({ group: SECRETS, description, bytes })

const framework = (description:string):Spec => ({ group: FRAMEWORKS, description })

const specs:Record<string, Spec> = {
    tiny: password('12 character alphanumeric password (default)'),
    strong: password('36 character password with symbols'),
    ultra: password('50 character password with all charsets'),
    phrase: { group: PASSWORDS, description: '6 word passphrase from the EFF large wordlist', words: [1, 64], separator: true, upper: true },
    pin: { group: PASSWORDS, description: '6 digit PIN without repeated or sequential digits', length: [4, 12] },
    wifi: { group: PASSWORDS, description: '20 character WPA2/WPA3 password without look-alike characters', length: [8, 63] },
    backup: { group: PASSWORDS, description: '10 two-factor backup codes' },
    recovery: { group: PASSWORDS, description: '160-bit account recovery key' },

    hex: secret('32 random bytes as hex', [1, 1024]),
    base64: secret('32 random bytes as base64', [1, 1024]),
    base64url: secret('32 random bytes as unpadded base64url', [1, 1024]),
    token: secret('URL-safe token for sessions, CSRF and bearer auth', [16, 1024]),
    csrf: secret('URL-safe CSRF token', [16, 1024]),
    apikey: { group: SECRETS, description: '32 character API key, add --prefix for keys like myapp_...', length: [16, 256], prefix: true },
    jwt: secret('HS256 signing secret, use -b 64 for HS512', [32, 1024]),
    hmac: secret('HMAC-SHA256 key as hex', [32, 1024]),
    webhook: secret('Standard Webhooks signing secret (whsec_...)', [24, 64]),
    totp: secret('160-bit TOTP authenticator secret as base32', [16, 64]),
    salt: secret('128-bit salt as hex', [16, 64]),
    aes256: secret('256-bit AES key as hex'),
    psk: secret('WireGuard pre-shared key, same format as wg genpsk'),

    uuid: { group: IDENTIFIERS, description: 'UUID version 4', upper: true },
    uuidv7: { group: IDENTIFIERS, description: 'UUID version 7, time ordered', upper: true },
    ulid: { group: IDENTIFIERS, description: 'ULID, time ordered' },
    nanoid: { group: IDENTIFIERS, description: '21 character URL-safe Nano ID', length: [2, 256] },
    objectid: { group: IDENTIFIERS, description: 'MongoDB ObjectId' },

    ed25519: { group: KEY_PAIRS, description: 'Ed25519 signing key pair', formats: true },
    rsa: { group: KEY_PAIRS, description: 'RSA key pair, 3072 bits by default', sizes: [2048, 3072, 4096], formats: true },
    wireguard: { group: KEY_PAIRS, description: 'WireGuard private and public key' },
    mlkem: { group: KEY_PAIRS, description: 'Post-quantum ML-KEM key pair (FIPS 203), 768 by default', sizes: [512, 768, 1024], formats: true },
    mldsa: { group: KEY_PAIRS, description: 'Post-quantum ML-DSA key pair (FIPS 204), 65 by default', sizes: [44, 65, 87], formats: true },

    laravel: framework('Laravel APP_KEY'),
    codeigniter4: framework('CodeIgniter 4 encryption.key'),
    codeigniter: { ...password('32 character uppercase key, kept from earlier versions'), group: FRAMEWORKS },
    symfony: framework('Symfony APP_SECRET'),
    django: framework('Django SECRET_KEY'),
    rails: framework('Rails secret_key_base'),
    flask: framework('Flask SECRET_KEY'),
    authjs: framework('Auth.js / NextAuth AUTH_SECRET'),
    phoenix: framework('Phoenix secret_key_base'),
    wordpress: framework('WordPress keys and salts for wp-config.php'),
}

const options = {
    length: { type: 'string', short: 'l' },
    bytes: { type: 'string', short: 'b' },
    charsets: { type: 'string', short: 'c' },
    words: { type: 'string', short: 'w' },
    separator: { type: 'string', short: 's' },
    prefix: { type: 'string', short: 'p' },
    size: { type: 'string' },
    format: { type: 'string' },
    'no-ambiguous': { type: 'boolean', short: 'a' },
    upper: { type: 'boolean', short: 'u' },
    version: { type: 'boolean', short: 'v' },
    help: { type: 'boolean', short: 'h' },
} as const

const supports:Record<string, (spec:Spec) => boolean> = {
    length: (spec) => spec.length !== undefined,
    bytes: (spec) => spec.bytes !== undefined,
    words: (spec) => spec.words !== undefined,
    size: (spec) => spec.sizes !== undefined,
    format: (spec) => spec.formats === true,
    charsets: (spec) => spec.charsets === true,
    separator: (spec) => spec.separator === true,
    prefix: (spec) => spec.prefix === true,
    'no-ambiguous': (spec) => spec.ambiguous === true,
    upper: (spec) => spec.upper === true,
}

function help ():string {
    const groups = [PASSWORDS, SECRETS, IDENTIFIERS, KEY_PAIRS, FRAMEWORKS].map((group) => {
        const lines = Object.keys(specs)
            .filter((name) => specs[name].group === group)
            .map((name) => `  ${name.padEnd(14)}${specs[name].description}`)

        return `${group}:\n${lines.join('\n')}`
    })

    return `Usage: randomkeygen [command] [options]

randomkeygen is a cli tool for password and secret key generation

${groups.join('\n\n')}

Options:
  -l, --length <number>     Length, within the range the command allows
  -b, --bytes <number>      Number of random bytes, within the range the command allows
  -c, --charsets <list>     Comma separated charsets: ${Object.keys(Charsets).join(', ')}
  -w, --words <number>      Passphrase word count (1-64, default 6)
  -s, --separator <string>  Passphrase word separator (default -)
  -p, --prefix <string>     API key prefix, letters, digits, _ and - (1-32 characters)
      --size <number>       Key size: rsa 2048/3072/4096, mlkem 512/768/1024, mldsa 44/65/87
      --format <format>     Key pair format: pem (default) or jwk
  -a, --no-ambiguous        Leave out look-alike characters 0 O 1 l I
  -u, --upper               Uppercase string
  -v, --version             Output the version number
  -h, --help                Output usage information
`
}

class UsageError extends Error {}

function version ():string {
    const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'))
    return pkg.version
}

function parseCount (option:string, value:string, [min, max]:Range):number {
    if (!/^\d+$/.test(value)) {
        throw new UsageError(`Invalid ${option}: ${value}`)
    }

    const count = Number(value)

    if (count < min || count > max) {
        throw new UsageError(`${option[0].toUpperCase()}${option.slice(1)} must be between ${min} and ${max}: ${value}`)
    }

    return count
}

function parseCharsets (value:string):Array<string> {
    const charsets = [...new Set(value.split(',').map((charset) => charset.trim()))]

    for (const charset of charsets) {
        if (!Object.prototype.hasOwnProperty.call(Charsets, charset)) {
            throw new UsageError(`Unknown charset: ${charset}`)
        }
    }

    return charsets
}

function main (argv:Array<string>):string {
    let parsed

    try {
        parsed = parseArgs(argv, options)
    } catch (error) {
        if (error instanceof ArgumentError) {
            throw new UsageError(error.message)
        }
        throw error
    }

    const positionals = parsed.positionals
    const values = parsed.values as {
        length?:string
        bytes?:string
        charsets?:string
        words?:string
        separator?:string
        prefix?:string
        size?:string
        format?:string
        'no-ambiguous'?:boolean
        upper?:boolean
        version?:boolean
        help?:boolean
    }

    if (values.help) {
        return help()
    }

    if (values.version) {
        return version()
    }

    if (positionals.length > 1) {
        throw new UsageError(`Unexpected argument: ${positionals[1]}`)
    }

    const name = positionals[0] === undefined ? 'tiny' : positionals[0]

    if (!Object.prototype.hasOwnProperty.call(specs, name)) {
        throw new UsageError(`Unknown command: ${name}`)
    }

    const spec = specs[name]

    for (const option of Object.keys(supports)) {
        if (values[option as keyof typeof values] !== undefined && !supports[option](spec)) {
            throw new UsageError(`Option --${option} is not supported by ${name}`)
        }
    }

    const settings:Record<string, unknown> = {}

    if (values.length !== undefined && spec.length !== undefined) {
        settings.length = parseCount('length', values.length, spec.length)
    }

    if (values.bytes !== undefined && spec.bytes !== undefined) {
        settings.bytes = parseCount('bytes', values.bytes, spec.bytes)
    }

    if (values.words !== undefined && spec.words !== undefined) {
        settings.words = parseCount('words', values.words, spec.words)
    }

    if (values.charsets !== undefined) {
        settings.charsets = parseCharsets(values.charsets)
    }

    if (values.separator !== undefined) {
        if (/[\r\n]/.test(values.separator)) {
            throw new UsageError('Separator must not contain line breaks')
        }
        settings.separator = values.separator
    }

    if (values.prefix !== undefined) {
        if (!/^[A-Za-z0-9_-]{1,32}$/.test(values.prefix)) {
            throw new UsageError(`Prefix must be 1-32 letters, digits, _ or -: ${values.prefix}`)
        }
        settings.prefix = values.prefix
    }

    if (values.size !== undefined && spec.sizes !== undefined) {
        if (!spec.sizes.map(String).includes(values.size)) {
            throw new UsageError(`Size of ${name} must be one of ${spec.sizes.join(', ')}: ${values.size}`)
        }
        settings.size = Number(values.size)
    }

    if (values.format !== undefined) {
        if (values.format !== 'pem' && values.format !== 'jwk') {
            throw new UsageError(`Format must be pem or jwk: ${values.format}`)
        }
        settings.format = values.format
    }

    if (values['no-ambiguous']) {
        settings.excludeAmbiguous = true
    }

    const command = Object.assign(commandManager.get(name), settings)
    const result = command.run()

    return values.upper ? result.toUpperCase() : result
}

try {
    process.stdout.write(main(process.argv.slice(2)).replace(/\n$/, '') + '\n')
} catch (error) {
    if (error instanceof UsageError) {
        process.stderr.write(`error: ${error.message}\n\nRun "randomkeygen --help" for usage.\n`)
    } else if (error instanceof UnsupportedError) {
        process.stderr.write(`error: ${error.message}\n`)
    } else {
        throw error
    }

    process.exitCode = 1
}
