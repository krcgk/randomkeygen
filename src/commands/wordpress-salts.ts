import { CommandInterface } from './command-interface'
import { RandomString } from './random-string'
import { Alphabets } from './../statics/alphabets'

export const WORDPRESS_KEYS = [
    'AUTH_KEY',
    'SECURE_AUTH_KEY',
    'LOGGED_IN_KEY',
    'NONCE_KEY',
    'AUTH_SALT',
    'SECURE_AUTH_SALT',
    'LOGGED_IN_SALT',
    'NONCE_SALT',
]

export class WordpressSalts implements CommandInterface {
    run ():string {
        const salt = new RandomString(64, Alphabets.wordpress)
        const width = Math.max(...WORDPRESS_KEYS.map((key) => key.length)) + 11

        return WORDPRESS_KEYS.map((key) => `define('${key}',`.padEnd(width) + `'${salt.run()}');`).join('\n')
    }
}
