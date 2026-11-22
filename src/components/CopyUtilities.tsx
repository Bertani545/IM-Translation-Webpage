

function CopyButton({character}: {character: string}) {
    return (
        <button className="copy-button"
            onClick={() => {navigator.clipboard.writeText(character)}}
        >
            {character}
        </button>
    )
}

export default function CopyBar() {
    return (
        <div className="copy-bar">
            <CopyButton character={"・"} />
            <CopyButton character={"…"} />
            <CopyButton character={"〜"} />
        </div>
    );
}