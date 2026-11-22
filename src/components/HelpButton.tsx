
import { useState } from 'react';

function FlagStruct(letter: string, use: string) {
    return <li>
        <b>{letter}: </b>
        {use}
    </li>
}

export default function HelpButton() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="help-container">
            <button
                className="help-button"
                onClick={() => setIsOpen(prev => !prev)}
                aria-label="Help"
                aria-expanded={isOpen}
            >
                ?
            </button>

            {isOpen && (
                <div className="help-popup">
                    <h3>Special Characters</h3>
                    <p>Use the toolbar to the right to copy frequently used japanese characters.</p>
                    
                    <h3>Flags</h3>
                    <p>Some Game text comes with ASCII chars. They are flags and
                        they afftect the text that follows them.</p>
                    <p>To write them in the translation, add <b>0x</b> before them.
                        Writing only the letter means that you want to write such letter, not the flag.</p>
                    <p>Here is what they do:</p>
                    <ul>
                        {FlagStruct("B", "Text is light blue")}
                        {FlagStruct("C", "Clears the text box")}
                        {FlagStruct("D", "Makes the text でかい")}
                        {FlagStruct("F", "Slows the text speed")}
                        {FlagStruct("G", "Text is green")}
                        {FlagStruct("J", "Makes the text big")}
                        {FlagStruct("O", "Text is Orange")}
                        {FlagStruct("P", "Text is Dark Purple")}
                        {FlagStruct("Q", "Shakes the screen")}
                        {FlagStruct("R", "Text is Red")}
                        {FlagStruct("S", "Slows the text speed too")}
                        {FlagStruct("W", "Stops any effect")}
                    </ul>
                </div>
            )}
        </div>
    );
}
