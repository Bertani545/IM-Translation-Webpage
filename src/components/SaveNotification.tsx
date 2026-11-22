import type { SaveStatus } from "../Utilities/types";
import { useEffect } from 'react';

interface SaveNotificationProps {
    status: SaveStatus | null;
    onClose: () => void;
}

export default function SaveNotification({
    status,
    onClose
}: SaveNotificationProps) {

    useEffect(() => {
        if (!status) return;

        const timeout = setTimeout(() => {
            onClose();
        }, 2000);

        return () => clearTimeout(timeout);
    }, [status, onClose]);

    if (!status) return null;

    return (
        <div className={`save-notification ${status.type}`}>
            <span>{status.message}</span>

            <button onClick={onClose}>
                X
            </button>
        </div>
    );
}