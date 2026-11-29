
interface CallInfo {
    lineSize: number
    linesNumber: number
    dialogueNumber: number
}

const CallsInfo : Record<string, CallInfo> = {
    "0x00133700": { // Black
        lineSize: 48,
        linesNumber: 3,
        dialogueNumber: 1
    },

    "0x00133AD0": { // MC
        lineSize: 39,
        linesNumber: 3,
        dialogueNumber: 1
    },
    "0x00133910": { // Girls
        lineSize: 39,
        linesNumber: 3,
        dialogueNumber: 1
    },
    "0x00133780": { // Girls 2
        lineSize: 39,
        linesNumber: 3,
        dialogueNumber: 1
    },

    "0x001335B0": { // Selector 3
        lineSize: 30,
        linesNumber: 1,
        dialogueNumber: 3
    },
    "0x001334C0": { // Selector 4
        lineSize: 30,
        linesNumber: 1,
        dialogueNumber: 4
    }
}

export default CallsInfo
