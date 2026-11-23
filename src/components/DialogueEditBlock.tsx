import {getGameStringSize, getTranslatedStringSize} from '../Utilities/FormatUtils'
import CallsInfo from '../Utilities/functionCallsInfo'
import ToggleSwitch from './Toggle';
import { ComplyLineSize, parseMetadata } from '../Utilities/ParsingUtilities';
import type { EditedDialogue, RepeatedData, SerializedDialogueState } from '../Utilities/types';


interface blockParameters {
    isDefault: boolean
    functionType: string
    dialogue: SerializedDialogueState | RepeatedData
    
    values: EditedDialogue;
    changeFunc: (values: EditedDialogue) => void;
}


export default function DialogueEditBlock( {
  functionType,
  isDefault,
  dialogue,
  values,
  changeFunc
} : blockParameters ) {

    const getInitialValues = (dialogue: SerializedDialogueState | RepeatedData): EditedDialogue => ({
        en: dialogue.en || '',
        es: dialogue.es || '',
        useDefault: dialogue.use_default ?? false,
        type: dialogue.type,
        db_id:  'register_id' in dialogue 
                ? dialogue.register_id
                : dialogue.repeated_id
    });
    values = values  ?? getInitialValues(dialogue);

    const functionInfo = CallsInfo[functionType || ''];
    const lineSize = functionInfo?.lineSize ?? 28;


    const handleTextChange = (lang: 'en' | 'es', value: string) => {
        const compliantText = ComplyLineSize(value, lineSize);
        changeFunc({
            ...values,
            [lang]: compliantText,
            useDefault: false
        });
    };

    const handleToggleChange = (checked: boolean) => {
        changeFunc({
            ...values,
            useDefault: checked
        });
    };

    const stringSize = getGameStringSize(dialogue.original || '');

    const currentSizeEN = getTranslatedStringSize(values.en);
    const currentSizeES = getTranslatedStringSize(values.es);

    


    return (<>{ !dialogue.original ? <div className="original-text">No dialogue</div> : 
        <div className="dialogue-preview">
            {parseMetadata(dialogue.metadata)}
            <div className="original-text">
                <div style={{whiteSpace: "pre-line"}}>
                    {dialogue.original ?? '(no original text)'}
                </div>
            </div>

            {/* Side-by-side translations container */}
            <div className="translations-container">
              
              {/* EN Translation */}
              <div className="translation-preview en-ver">
                <span className="lang-label">ENGLISH</span>
                <textarea
                  cols={30}
                  value={values.en}
                  onChange={(e) => handleTextChange('en', e.target.value)}
                  rows={6}
                />
                <p className="counter">{currentSizeEN} / {stringSize}</p>
              </div>

              {/* ES Translation */}
              <div className="translation-preview es-ver">
                <span className="lang-label">ESPAÑOL</span>
                <textarea
                  cols={30}
                  value={values.es}
                  onChange={(e) => handleTextChange('es', e.target.value)}
                  rows={6}
                />
                <p className="counter">{currentSizeES} / {stringSize}</p>
              </div>

            </div>

            {/* Toggle Switch reflects state and can be toggled */}
            {(!isDefault && dialogue.use_default) && 
            <ToggleSwitch
                label={"Use default"}
                classNamae="use-default"
                state={values.useDefault}
                changeFunc={handleToggleChange}
                />
            }
        </div>
    }</>);
}