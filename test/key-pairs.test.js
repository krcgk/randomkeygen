const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const { KeyPair } = require('../dist/commands/key-pair')
const { Wireguard } = require('../dist/commands/wireguard')
const { UnsupportedError } = require('../dist/errors')

const X25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b656e04220420', 'hex')

function supports (algorithm) {
    try {
        crypto.generateKeyPairSync(algorithm)
        return true
    } catch (error) {
        return false
    }
}

function splitPem (output) {
    const blocks = output.match(/-----BEGIN ([A-Z ]+)-----\n[A-Za-z0-9+/=\n]+-----END \1-----\n/g)
    assert.ok(blocks, output)
    assert.equal(blocks.join(''), output)
    assert.equal(blocks.length, 2)
    assert.ok(blocks[0].startsWith('-----BEGIN PRIVATE KEY-----'))
    assert.ok(blocks[1].startsWith('-----BEGIN PUBLIC KEY-----'))
    return { privateKey: crypto.createPrivateKey(blocks[0]), publicKey: crypto.createPublicKey(blocks[1]) }
}

function assertMatchingPair ({ privateKey, publicKey }) {
    const derived = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'der' })
    assert.deepEqual(derived, publicKey.export({ type: 'spki', format: 'der' }))
}

function assertSignature ({ privateKey, publicKey }, algorithm) {
    const message = crypto.randomBytes(64)
    const signature = crypto.sign(algorithm, message, privateKey)
    assert.equal(crypto.verify(algorithm, message, publicKey, signature), true)
    message[0] ^= 1
    assert.equal(crypto.verify(algorithm, message, publicKey, signature), false)
}

describe('ed25519', () => {
    it('outputs a matching PKCS#8 private key and SPKI public key', () => {
        const pair = splitPem(new KeyPair('ed25519').run())
        assert.equal(pair.privateKey.asymmetricKeyType, 'ed25519')
        assertMatchingPair(pair)
        assertSignature(pair, null)
    })

    it('outputs a private JWK', () => {
        const command = new KeyPair('ed25519')
        command.format = 'jwk'
        const jwk = JSON.parse(command.run())
        assert.equal(jwk.kty, 'OKP')
        assert.equal(jwk.crv, 'Ed25519')
        assert.equal(Buffer.from(jwk.d, 'base64').length, 32)
        assert.equal(Buffer.from(jwk.x, 'base64').length, 32)
        const privateKey = crypto.createPrivateKey({ key: jwk, format: 'jwk' })
        assert.equal(crypto.createPublicKey(privateKey).export({ format: 'jwk' }).x, jwk.x)
    })

    it('generates a new key every time', () => {
        const command = new KeyPair('ed25519')
        const keys = new Set(Array.from({ length: 200 }, () => command.run()))
        assert.equal(keys.size, 200)
    })
})

describe('rsa', () => {
    for (const size of [2048, 3072]) {
        it(`creates ${size} bit keys with exponent 65537`, () => {
            const pair = splitPem(new KeyPair('rsa', size).run())
            assert.equal(pair.privateKey.asymmetricKeyType, 'rsa')
            assert.equal(pair.privateKey.asymmetricKeyDetails.modulusLength, size)
            assert.equal(pair.privateKey.asymmetricKeyDetails.publicExponent, 65537n)
            assertMatchingPair(pair)
            assertSignature(pair, 'sha256')
        })
    }

    it('outputs a private JWK', () => {
        const command = new KeyPair('rsa', 2048)
        command.format = 'jwk'
        const jwk = JSON.parse(command.run())
        assert.equal(jwk.kty, 'RSA')
        assert.equal(jwk.e, 'AQAB')
        for (const field of ['n', 'd', 'p', 'q', 'dp', 'dq', 'qi']) {
            assert.equal(typeof jwk[field], 'string', field)
        }
        assert.equal(Buffer.from(jwk.n, 'base64').length, 256)
    })
})

describe('wireguard', () => {
    it('outputs a base64 private key and its public key', () => {
        for (let i = 0; i < 50; i++) {
            const output = new Wireguard().run()
            const match = output.match(/^PrivateKey = ([A-Za-z0-9+/]{43}=)\nPublicKey = ([A-Za-z0-9+/]{43}=)$/)
            assert.ok(match, output)

            const privateRaw = Buffer.from(match[1], 'base64')
            const publicRaw = Buffer.from(match[2], 'base64')
            assert.equal(privateRaw.length, 32)
            assert.equal(publicRaw.length, 32)

            const privateKey = crypto.createPrivateKey({
                key: Buffer.concat([X25519_PKCS8_PREFIX, privateRaw]),
                format: 'der',
                type: 'pkcs8',
            })
            const derived = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'der' }).slice(-32)
            assert.deepEqual(derived, publicRaw)
        }
    })
})

describe('post-quantum key pairs', () => {
    for (const [type, size, signs] of [['ml-kem', 512, false], ['ml-kem', 768, false], ['ml-kem', 1024, false], ['ml-dsa', 44, true], ['ml-dsa', 65, true], ['ml-dsa', 87, true]]) {
        const algorithm = `${type}-${size}`

        it(`creates ${algorithm} keys`, { skip: supports(algorithm) ? false : `${algorithm} is not supported by Node.js ${process.version}` }, () => {
            const pair = splitPem(new KeyPair(type, size).run())
            assert.equal(pair.privateKey.asymmetricKeyType, algorithm)
            assertMatchingPair(pair)
            if (signs) {
                assertSignature(pair, null)
            }
        })
    }
})

describe('unsupported runtimes', () => {
    it('reports algorithms the runtime cannot generate', (t) => {
        t.mock.method(crypto, 'generateKeyPairSync', () => {
            throw new TypeError('invalid key type')
        })
        assert.throws(() => new KeyPair('ml-kem', 768).run(), (error) => {
            return error instanceof UnsupportedError && error.message === `ml-kem-768 keys are not supported by Node.js ${process.version}`
        })
    })

    it('reports formats the runtime cannot export', (t) => {
        const pair = crypto.generateKeyPairSync('ed25519')
        t.mock.method(pair.privateKey, 'export', () => {
            throw new TypeError('invalid format')
        })
        t.mock.method(crypto, 'generateKeyPairSync', () => pair)

        const command = new KeyPair('ed25519')
        command.format = 'jwk'
        assert.throws(() => command.run(), (error) => {
            return error instanceof UnsupportedError && /jwk export of ed25519 keys is not supported/.test(error.message)
        })
    })
})
