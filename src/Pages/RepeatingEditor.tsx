import { useCallback, useEffect, useRef, useState } from "react";
import { getRepeatingInfo, getRepeatingPage, saveRepeatingDialogues } from "../api";
import type { EditedDialogue, EditRepeatingModel, RepeatedData, SaveStatus } from "../Utilities/types";
import DialogueEditBlock from "../components/DialogueEditBlock";
import ReturnHome from "../components/ReturnHomeButton";
import CopyBar from "../components/CopyUtilities";
import HelpButton from "../components/HelpButton";
import SaveNotification from "../components/SaveNotification";

import { useAuth } from "../supabase/AuthContext";

interface CachedPage {
    items: Record<string, RepeatedData>;
    pageCount: number;
}

const DEBOUNCE_MS = 300;

export default function RepeatingEditor() {
    const [error, setError] = useState("");
    const [page, setPage] = useState(-1);
    const [pageCount, setPageCount] = useState(-1);
    const [currInfo, setCurrInfo] = useState<Record<string, RepeatedData>>({});

    const [searchInput, setSearchInput] = useState("");
    const [activeSearch, setActiveSearch] = useState("");
    const isInitialLoad = useRef(true);

    // Tracks the latest async load so stale responses are ignored
    const requestIdRef = useRef(0);

    // Cache both items and pageCount keyed by search + page
    const pages = useRef<Record<string, CachedPage>>({});
    const pageSize = useRef(0);

    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);

    const { session } = useAuth();

    const [dialogueEdits, setDialogueEdits] = useState<
        Record<string, EditedDialogue>
    >({});


    // Initial fetch
    useEffect(() => {
        getRepeatingInfo()
            .then((info) => {
                pageSize.current = info.page_size;
                setPageCount(info.page_count);
                setPage(Math.max(0, info.default_page));
            })
            .catch((err) => {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Could not load the repeating dialogues."
                );
            });
    }, []);

    // Apply empty search immediately; debounce non-empty typing
    useEffect(() => {
        if (searchInput === "") {
            setActiveSearch("");
            return;
        }

        const timer = window.setTimeout(() => {
            setActiveSearch(searchInput);
        }, DEBOUNCE_MS);

        return () => window.clearTimeout(timer);
    }, [searchInput]);

    // When activeSearch changes (after initial mount), invalidate any in-flight
    // requests, clear cache, and jump back to page 0
    useEffect(() => {
        if (isInitialLoad.current) {
            isInitialLoad.current = false;
            return;
        }

        requestIdRef.current += 1;
        pages.current = {};
        setPage(0);
    }, [activeSearch]);

    const loadPage = useCallback(async () => {
        const currPage = Number(page);

        if (!Number.isInteger(currPage) || currPage < 0) {
            setError("An invalid page number was entered.");
            return;
        }

        const trimmed = activeSearch.trim();
        const cacheKey = `${trimmed.toLowerCase()}::${currPage}`;

        if (cacheKey in pages.current) {
            const cached = pages.current[cacheKey];
            setError("");
            setPageCount(cached.pageCount);
            setCurrInfo(cached.items);
            return;
        }

        const reqId = ++requestIdRef.current;
        setError("");

        try {
            const { items, totalCount } = await getRepeatingPage(currPage, trimmed);

            // Ignore if a newer search or page change happened while awaiting
            if (reqId !== requestIdRef.current) return;

            const size = pageSize.current > 0 ? pageSize.current : 1;
            const nextPageCount = Math.max(1, Math.ceil(totalCount / size));

            pages.current[cacheKey] = {
                items,
                pageCount: nextPageCount,
            };

            setPageCount(nextPageCount);
            setCurrInfo(items);
        } catch (err) {
            if (reqId !== requestIdRef.current) return;
            setError(err instanceof Error ? err.message : "Could not load scene.");
        }
    }, [page, activeSearch]);

    // Fetch page whenever page or activeSearch changes
    useEffect(() => {
        if (page >= 0) {
            loadPage();
        }
    }, [page, loadPage]);

    // Save procedure
    async function handleSave() {
        setSaving(true);
        setSaveStatus(null);

        try {
            const payload: EditRepeatingModel[] = Object.entries(dialogueEdits).flatMap(
                ([_, dialogue]) => ({
                    en: dialogue.en,
                    es: dialogue.es,
                    id: dialogue.db_id,
                    type: dialogue.type,
                })
            );

            await saveRepeatingDialogues(payload);
            setSaveStatus({
                type: "success",
                message: "Dialogues saved successfully!",
            });
            setDialogueEdits({});

            pages.current = {};
            await loadPage();
        } catch (err) {
            setSaveStatus({
                type: "error",
                message:
                    err instanceof Error ? err.message : "Could not save dialogues.",
            });
        } finally {
            setSaving(false);
        }
    }

    const hasResults = Object.keys(currInfo).length > 0;

    return (
        <div>
            <header className="toolbar">
                <div>
                    <h1>Translation Tool</h1>
                </div>
                <div>
                    <h1>Repeated Dialogue</h1>
                </div>
                <div style={{ height: "45px", width: "120px" }}>
                    {session && (
                        <button
                            onClick={handleSave}
                            disabled={saving || !Object.keys(dialogueEdits).length}
                            className="repeating-save"
                        >
                            {saving ? "Saving..." : "Save Edits"}
                        </button>
                    )}
                </div>
            </header>

            <div className="search-bar-container">
                <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by original dialogue..."
                    aria-label="Search by original dialogue"
                    className="repeating-search-input"
                />
                {searchInput && (
                    <button
                        type="button"
                        onClick={() => setSearchInput("")}
                        className="repeating-search-clear"
                        aria-label="Clear search"
                    >
                        Clear
                    </button>
                )}
            </div>

            <CopyBar />
            <HelpButton />
            <SaveNotification
                status={saveStatus}
                onClose={() => setSaveStatus(null)}
            />

            {error && <div className="error-message">{error}</div>}

            {!error && !hasResults && page >= 0 && (
                <div className="empty-message">
                    No dialogues found matching &ldquo;{activeSearch}&rdquo;.
                </div>
            )}

            {Object.entries(currInfo).map(([address, dialogue]) => {
                const values = dialogueEdits[address];
                return (
                    <div key={address} className="repeat-container">
                        <div className="repeat-divider">{address}</div>
                        <DialogueEditBlock
                            functionType={dialogue.type ?? ""}
                            isDefault={true}
                            dialogue={dialogue}
                            values={values}
                            changeFunc={(newValues) => {
                                setDialogueEdits((prev) => ({
                                    ...prev,
                                    [address]: newValues,
                                }));
                            }}
                        />
                    </div>
                );
            })}

            <div className="move-upward"></div>

            {pageCount > 0 && (
                <div className="page-select">
                    <div>
                        {page > 0 && (
                            <button
                                className="btn-left"
                                onClick={() => {
                                    setPage(page - 1);
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                aria-label="Izquierda"
                            />
                        )}
                    </div>

                    <div>
                        Page: {page + 1} / {pageCount}
                    </div>

                    <div>
                        {page < pageCount - 1 && (
                            <button
                                className="btn-right"
                                onClick={() => {
                                    setPage(page + 1);
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                aria-label="Derecha"
                            />
                        )}
                    </div>
                </div>
            )}

            <ReturnHome />
        </div>
    );
}