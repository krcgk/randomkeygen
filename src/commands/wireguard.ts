import { CommandInterface } from './command-interface'
import { generatePair } from './key-pair'

export class Wireguard implements CommandInterface {
    run ():string {
        const { privateKey, publicKey } = generatePair('x25519')
        const privateRaw = privateKey.export({ type: 'pkcs8', format: 'der' }).slice(-32)
        const publicRaw = publicKey.export({ type: 'spki', format: 'der' }).slice(-32)

        return `PrivateKey = ${privateRaw.toString('base64')}\nPublicKey = ${publicRaw.toString('base64')}`
    }
}
