import { KeyObject, generateKeyPairSync } from 'crypto'
import { CommandInterface } from './command-interface'
import { UnsupportedError } from './../errors'

export type KeyType = 'ed25519' | 'x25519' | 'rsa' | 'ml-kem' | 'ml-dsa'
export type KeyFormat = 'pem' | 'jwk'

interface Pair {
    privateKey:KeyObject
    publicKey:KeyObject
}

export function generatePair (algorithm:string, options:object = {}):Pair {
    try {
        return (generateKeyPairSync as unknown as (type:string, options:object) => Pair)(algorithm, options)
    } catch (error) {
        throw new UnsupportedError(`${algorithm} keys are not supported by Node.js ${process.version}`)
    }
}

export class KeyPair implements CommandInterface {
    private _type:KeyType
    private _size:number | undefined
    private _format:KeyFormat = 'pem'

    constructor (type:KeyType, size?:number) {
        this._type = type
        this._size = size
    }

    get type ():KeyType {
        return this._type
    }

    get size ():number | undefined {
        return this._size
    }

    set size (size:number | undefined) {
        this._size = size
    }

    get format ():KeyFormat {
        return this._format
    }

    set format (format:KeyFormat) {
        this._format = format
    }

    get algorithm ():string {
        switch (this._type) {
            case 'ml-kem':
            case 'ml-dsa':
                return `${this._type}-${this._size}`
            default:
                return this._type
        }
    }

    run ():string {
        const options = this._type === 'rsa' ? { modulusLength: this._size, publicExponent: 0x10001 } : {}
        const { privateKey, publicKey } = generatePair(this.algorithm, options)

        if (this._format === 'jwk') {
            try {
                return JSON.stringify((privateKey.export as (options:object) => object)({ format: 'jwk' }))
            } catch (error) {
                throw new UnsupportedError(`jwk export of ${this.algorithm} keys is not supported by Node.js ${process.version}`)
            }
        }

        return String(privateKey.export({ type: 'pkcs8', format: 'pem' })) + String(publicKey.export({ type: 'spki', format: 'pem' }))
    }
}
