import Encoding from 'encoding-japanese';


function encodeShiftJis(s: string) : number[]{
    const codes = Encoding.stringToCode(s);
    return Encoding.convert(codes, { to: 'SJIS', from: 'UNICODE' });
}

/** Simple function that transforms the stirng into shiftjis and returns its size*/
export function getGameStringSize(s : string) : number {
    const sjis = encodeShiftJis(s);
    return sjis.length;
}

const outputLetters = new Map<string, Uint8Array>();
// These ones are flags, so a roundabout was necessary
outputLetters.set('B', new Uint8Array([0x9f, 0xb7]));
outputLetters.set('C', new Uint8Array([0x9f, 0xb8]));
outputLetters.set('D', new Uint8Array([0x9f, 0xb9]));
outputLetters.set('F', new Uint8Array([0x9f, 0xba]));
outputLetters.set('G', new Uint8Array([0x9f, 0xbb]));
outputLetters.set('I', new Uint8Array([0x9f, 0xbc]));
outputLetters.set('J', new Uint8Array([0x9f, 0xbd]));
outputLetters.set('K', new Uint8Array([0x9f, 0xbe]));
outputLetters.set('O', new Uint8Array([0x9f, 0xbf]));
outputLetters.set('P', new Uint8Array([0x9f, 0xc0]));
outputLetters.set('Q', new Uint8Array([0x9f, 0xc1]));
outputLetters.set('R', new Uint8Array([0x9f, 0xc2]));
outputLetters.set('S', new Uint8Array([0x9f, 0xc3]));
outputLetters.set('T', new Uint8Array([0x9f, 0xc4]));
outputLetters.set('W', new Uint8Array([0x9f, 0xc5]));

// Spanish letters added by modifying some kanjis
outputLetters.set('ñ', new Uint8Array([0x9f, 0xa6]))
outputLetters.set('Ñ', new Uint8Array([0x9f, 0xa7]))
outputLetters.set('á', new Uint8Array([0x9f, 0xa8]))
outputLetters.set('é', new Uint8Array([0x9f, 0xa9]))
outputLetters.set('í', new Uint8Array([0x9f, 0xaa]))
outputLetters.set('ó', new Uint8Array([0x9f, 0xab]))
outputLetters.set('ú', new Uint8Array([0x9f, 0xac]))
outputLetters.set('ü', new Uint8Array([0x9f, 0xad]))
outputLetters.set('Á', new Uint8Array([0x9f, 0xae]))
outputLetters.set('É', new Uint8Array([0x9f, 0xaf]))
outputLetters.set('Í', new Uint8Array([0x9f, 0xb0]))
outputLetters.set('Ó', new Uint8Array([0x9f, 0xb1]))
outputLetters.set('Ú', new Uint8Array([0x9f, 0xb2]))
outputLetters.set('Ü', new Uint8Array([0x9f, 0xb3]))
outputLetters.set('¿', new Uint8Array([0x9f, 0xb4]))
outputLetters.set('¡', new Uint8Array([0x9f, 0xb5]))

// The fucking lowercase l
outputLetters.set('l', new Uint8Array([0x9f, 0xb6]))


export function formatTranslatedText(text : string) : Uint8Array {
    const outpupt : number[]= [];
    const length = text.length;
    let i = 0;
    while (i < length ) {
        const ch = text.charAt(i);
        if (i + 3 <= length && text.slice(i, i+2) === "0x"){ // Hex flag
            let hex_val = 0
            try{
                hex_val = text.charCodeAt(i + 2)
            }catch{}
            outpupt.push(hex_val)
            i += 3;
            continue;
        }

        if (outputLetters.has(ch))
            outpupt.push(...outputLetters.get(ch)!)
        else
            outpupt.push(...encodeShiftJis(ch));
        i += 1
    }
    return new Uint8Array(outpupt);
}

export function getCharSize(ch : string): number{
    if (ch.length != 1) return -1;
    if (outputLetters.has(ch))
        return outputLetters.get(ch)!.length;
    return getGameStringSize(ch);
}

/** Transforms the string using predefined rules and returns the transformed string size */
export function getTranslatedStringSize(s : string) : number {
    return formatTranslatedText(s).length;
}