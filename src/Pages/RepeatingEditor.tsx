import { useCallback, useEffect, useRef, useState } from "react";
import { getRepeatingInfo, getRepeatingPage, saveRepeatingDialogues } from "../api";
import type { EditedDialogue, EditRepeatingModel, RepeatedData, SaveStatus } from "../Utilities/types";
import DialogueEditBlock from '../components/DialogueEditBlock'
import ReturnHome from "../components/ReturnHomeButton";
import CopyBar from "../components/CopyUtilities";
import HelpButton from "../components/HelpButton";
import SaveNotification from "../components/SaveNotification";

import { useAuth } from '../supabase/AuthContext'

export default function RepeatingEditor() {
    const [error, setError] = useState('')
    const [page, setPage] = useState(-1)
    const [pageCount, setPageCount] = useState(-1); // Using state since UI depends on it
    const [currInfo, setCurrInfo] = useState<Record<string , RepeatedData>>({}) 
    
    const pages = useRef<Record<number, Record<string , RepeatedData>>>({})
    const pageSize = useRef(0);

    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);

    const { session } = useAuth()

    const [dialogueEdits, setDialogueEdits] = useState<
        Record<string, EditedDialogue>
    >({});

    const loadPage = useCallback(async () => {
        const currPage = Number(page)

        if (!Number.isInteger(currPage) || currPage < 0 || currPage >= pageCount) {
            setError('An invalid page number was entered.');
            return;
        }

        setError('')

        try {
            if (!(currPage in pages.current)) {
                const newInfo = await getRepeatingPage(currPage);
                pages.current[currPage] = newInfo;
            }
            setCurrInfo(pages.current[currPage]);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not load scene.')
        } 
    }, [page, pageCount])

    // Initial fetch
    useEffect(() => {
        getRepeatingInfo()
        .then(info => {
            setPage(info.default_page);
            setPageCount(info.page_count);
            pageSize.current = info.page_size;
        })
        .catch((err) => {
            setError(err instanceof Error ? err.message : 'Could not load the repeating dialogues.')
        })
    }, []);

    // Fetch page whenever page changes
    useEffect(() => {
        if (page >= 0 && page < pageCount) {
            loadPage();
        }
    }, [page, loadPage]);



    // Save procedur
    async function handleSave() {
        setSaving(true);
        setSaveStatus(null);

        try{
            // Build payload
            const payload : EditRepeatingModel[] = Object.entries(dialogueEdits).flatMap(
                                ([_, dialogue]) => ({
                                    en: dialogue.en,
                                    es: dialogue.es,
                                    id: dialogue.db_id,
                                    type: dialogue.type
                                })
                            )
            await saveRepeatingDialogues(payload);
            setSaveStatus({
                type: 'success',
                message: 'Dialogues saved successfully!'
            });
            setDialogueEdits({});

            pages.current = {} // Re initialize pages so it fetches again
            loadPage();

        } catch (err){
            setSaveStatus({
                type: 'error',
                message: err instanceof Error
                    ? err.message
                    : 'Could not save dialogues.'
            });
        } finally {
            setSaving(false);
        }

    }




    return (<>
    <div>
            <header className="toolbar">
                <div>
                    <h1>Translation Tool</h1>
                </div>
                <div>
                    <h1>Repeated Dialogue</h1>
                </div>
                <div style={{height: "45px", width: "120px"}}> {/*Fixed heigt for button display*/ }
                    {session && <button
                    onClick={handleSave}
                    disabled={saving || !Object.keys(dialogueEdits).length}
                    className="repeating-save"
                    >
                        {saving ? 'Saving...' : 'Save Edits'}
                    </button>}
                </div>
                
            </header>
            <CopyBar/>
            <HelpButton/>
            <SaveNotification
                status={saveStatus}
                onClose={() => setSaveStatus(null)} // Deletes it 
            />

            {error && <div className="error-message">{error}</div>}
            {
                Object.entries(currInfo).map(([address, dialogue]) => {
                    const values = dialogueEdits[address];
                    return (
                    <div key={address} className="repeat-container">
                        <div className="repeat-divider">{address}</div>
                        <DialogueEditBlock
                            functionType={dialogue.type ?? ''}
                            isDefault={true}
                            dialogue={dialogue}
                            values={values}
                            changeFunc={(newValues) => {
                                setDialogueEdits(prev => ({
                                    ...prev,
                                    [address]: newValues
                                   }
                                ));
                            }}
                        />
                    </div>
                    )})
            }
            <div className="move-upward"></div>
            <div className="page-select">
                <div>
                    {page > 0 && (
                        <button 
                            className="btn-left" 
                            onClick={() => {
                                setPage(page - 1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }} 
                            aria-label="Izquierda" 
                        />
                    )}
                </div>
                
                <div>Page: {page + 1} / {pageCount}</div>
                
                <div>
                    {page < pageCount - 1 && (
                        <button 
                            className="btn-right" 
                            onClick={() => {
                                setPage(page + 1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }} 
                            aria-label="Derecha" 
                        />
                    )}
                </div>
            </div>
            <ReturnHome />
        </div>
    </>)
}