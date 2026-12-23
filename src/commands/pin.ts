import { RandomString } from './random-string'
import { Alphabets } from './../statics/alphabets'

export function isWeakPin (pin:string):boolean {
    const digits = pin.split('').map(Number)
    const steps = digits.slice(1).map((digit, index) => digit - digits[index])

    return steps.every((step) => step === 0) || steps.every((step) => step === 1) || steps.every((step) => step === -1)
}

export class Pin extends RandomString {
    constructor (length:number = 6) {
        super(length, Alphabets.digits)
    }

    run ():string {
        for (;;) {
            const pin = super.run()

            if (!isWeakPin(pin)) {
                return pin
            }
        }
    }
}
