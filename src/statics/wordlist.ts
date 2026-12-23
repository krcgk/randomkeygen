import { readFileSync } from 'fs'
import { join } from 'path'

export const WORDLIST_PATH = join(__dirname, '..', '..', 'wordlists', 'eff_large_wordlist.txt')

const WORDLIST_SIZE = 7776

let cache:Array<string> | undefined

export const Wordlist = {
    words ():Array<string> {
        if (cache === undefined) {
            const words = readFileSync(WORDLIST_PATH, 'utf8')
                .split('\n')
                .filter((line) => line !== '')
                .map((line) => line.split('\t')[1])

            if (words.length !== WORDLIST_SIZE || new Set(words).size !== WORDLIST_SIZE) {
                throw new Error(`Wordlist is corrupted: ${WORDLIST_PATH}`)
            }

            cache = words
        }

        return cache
    },
}
