import { CommandInterface } from './command-interface'
import { RandomString } from './random-string'

export class GroupedCodes implements CommandInterface {
    private _codes:number
    private _groups:number
    private _groupLength:number
    private _alphabet:string

    constructor (codes:number, groups:number, groupLength:number, alphabet:string) {
        this._codes = codes
        this._groups = groups
        this._groupLength = groupLength
        this._alphabet = alphabet
    }

    run ():string {
        const group = new RandomString(this._groupLength, this._alphabet)

        return Array.from({ length: this._codes }, () => {
            return Array.from({ length: this._groups }, () => group.run()).join('-')
        }).join('\n')
    }
}
