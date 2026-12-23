export interface OptionSpec {
    type:'string' | 'boolean'
    short?:string
}

export interface ParsedArgs {
    values:Record<string, string | boolean>
    positionals:Array<string>
}

export class ArgumentError extends Error {}

export function parseArgs (args:Array<string>, options:Record<string, OptionSpec>):ParsedArgs {
    const values:Record<string, string | boolean> = {}
    const positionals:Array<string> = []
    const shorts:Record<string, string> = {}

    for (const name of Object.keys(options)) {
        const short = options[name].short
        if (short !== undefined) {
            shorts[short] = name
        }
    }

    const label = (name:string):string => {
        const short = options[name].short
        return short === undefined ? `--${name}` : `-${short}, --${name}`
    }

    const takeValue = (name:string, index:number):string => {
        const value = args[index]
        if (value === undefined || (value.startsWith('-') && value !== '-')) {
            throw new ArgumentError(`Option '${label(name)} <value>' argument missing`)
        }
        return value
    }

    for (let i = 0; i < args.length; i++) {
        const arg = args[i]

        if (arg === '--') {
            positionals.push(...args.slice(i + 1))
            break
        }

        if (arg.startsWith('--')) {
            const equals = arg.indexOf('=')
            const name = equals === -1 ? arg.slice(2) : arg.slice(2, equals)

            if (!Object.prototype.hasOwnProperty.call(options, name)) {
                throw new ArgumentError(`Unknown option '--${name}'`)
            }

            if (options[name].type === 'boolean') {
                if (equals !== -1) {
                    throw new ArgumentError(`Option '${label(name)}' does not take an argument`)
                }
                values[name] = true
            } else {
                values[name] = equals === -1 ? takeValue(name, ++i) : arg.slice(equals + 1)
            }

            continue
        }

        if (arg.startsWith('-') && arg !== '-') {
            for (let j = 1; j < arg.length; j++) {
                const short = arg[j]

                if (!Object.prototype.hasOwnProperty.call(shorts, short)) {
                    throw new ArgumentError(`Unknown option '-${short}'`)
                }

                const name = shorts[short]

                if (options[name].type === 'boolean') {
                    values[name] = true
                    continue
                }

                values[name] = j + 1 < arg.length ? arg.slice(j + 1) : takeValue(name, ++i)
                break
            }

            continue
        }

        positionals.push(arg)
    }

    return { values, positionals }
}
