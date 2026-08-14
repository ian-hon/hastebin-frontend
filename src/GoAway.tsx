import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminApi, ApiError } from './api';
import { getAdminPassphrase, setAdminPassphrase, clearAdminPassphrase } from './lib/cookies';
import { toHex, getTimeAgo, getExactDate } from './lib/utils/format';
import { parsePasteFiles } from './lib/utils/parseFiles';
import type { Paste } from './types';

function PassphrasePrompt({ onSubmit }: { onSubmit: (passphrase: string) => void }) {
    const [value, setValue] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const submit = async () => {
        if (!value || submitting) return;
        setSubmitting(true);
        setError(null);
        try {
            await adminApi.fetchSuspiciousPastes(value);
            onSubmit(value);
        } catch (e) {
            console.log(e);
            setError(e instanceof ApiError && e.statusCode === 401 ? 'wrong passphrase' : 'something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full h-full flex justify-center items-center bg-background">
            <div className="border-2 border-border rounded-md p-10 flex flex-col justify-center items-center gap-4 w-full max-w-md mx-4">
                <p className="text-text font-mono">enter passphrase</p>
                <input
                    autoFocus
                    type="password"
                    className="input-base w-full text-center"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
                />
                {error && <p className="text-diffWordRemoved text-sm font-mono">{error}</p>}
            </div>
        </div>
    );
}

function SuspiciousPastesList({ passphrase, onAuthFailure }: { passphrase: string; onAuthFailure: () => void }) {
    const [pastes, setPastes] = useState<Paste[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    useEffect(() => {
        adminApi.fetchSuspiciousPastes(passphrase)
            .then(setPastes)
            .catch((e) => { if (e instanceof ApiError && e.statusCode === 401) onAuthFailure(); });
    }, [passphrase, onAuthFailure]);

    const handleDelete = useCallback(async (id: number) => {
        try {
            await adminApi.deletePaste(id, passphrase);
            const index = pastes.findIndex((paste) => paste.id === id);
            const nextId = pastes[index + 1]?.id ?? pastes[index - 1]?.id ?? null;
            setPastes((p) => p.filter((paste) => paste.id !== id));
            setSelectedId((s) => (s === id ? nextId : s));
        } catch (e) {
            if (e instanceof ApiError && e.statusCode === 401) onAuthFailure();
        }
    }, [pastes, passphrase, onAuthFailure]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
            if (pastes.length === 0) return;

            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const index = pastes.findIndex((p) => p.id === selectedId);
                const delta = e.key === 'ArrowDown' ? 1 : -1;
                const nextIndex = index === -1 ? 0 : Math.min(Math.max(index + delta, 0), pastes.length - 1);
                setSelectedId(pastes[nextIndex].id);
            } else if (e.key === 'Backspace' && selectedId !== null) {
                e.preventDefault();
                handleDelete(selectedId);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [pastes, selectedId, handleDelete]);

    const selectedPaste = pastes.find((p) => p.id === selectedId);
    const selectedContent = selectedPaste
        ? parsePasteFiles(selectedPaste.content).map((f) => `// ${f.fileName}\n${f.content}`).join('\n\n')
        : '';

    return (
        <div className="w-full h-full flex flex-row bg-background p-4 gap-4">
            <div className="w-64 flex-shrink-0 border-2 border-border rounded-md overflow-y-auto no-scrollbar flex flex-col">
                {pastes.length === 0 && (
                    <p className="text-textDim font-mono text-sm p-3">no suspicious pastes</p>
                )}
                {pastes.map((p) => (
                    <div
                        key={p.id}
                        onClick={() => setSelectedId(p.id)}
                        className={`${p.id === selectedId ? 'bg-secondary' : ''} flex flex-row justify-between items-center gap-2 px-3 py-2 border-b border-border cursor-pointer flex-shrink-0`}
                    >
                        <span className="text-text font-mono text-sm truncate">{toHex(p.id)}</span>
                        <span className="text-textDim font-mono text-sm">({p.suspicion_level}%)</span>
                        <Trash2
                            className="cursor-pointer flex-shrink-0"
                            color="#8b2e2e"
                            size={16}
                            onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                        />
                    </div>
                ))}
            </div>
            <div className="flex-1 border-2 border-border rounded-md p-4 overflow-auto no-scrollbar">
                {selectedPaste ? (
                    <>
                        <p className="text-textDim font-mono text-xs mb-3">
                            created {getTimeAgo(selectedPaste.created_at)} ({getExactDate(selectedPaste.created_at)})
                        </p>
                        <pre className="text-text font-mono text-sm whitespace-pre-wrap">{selectedContent}</pre>
                    </>
                ) : (
                    <p className="text-textDim font-mono text-sm">select a paste to view its content</p>
                )}
            </div>
        </div>
    );
}

function GoAway() {
    const [passphrase, setPassphrase] = useState<string | null>(() => getAdminPassphrase());

    const handleSubmit = (value: string) => {
        setAdminPassphrase(value);
        setPassphrase(value);
    };

    const handleAuthFailure = () => {
        clearAdminPassphrase();
        setPassphrase(null);
    };

    return passphrase
        ? <SuspiciousPastesList passphrase={passphrase} onAuthFailure={handleAuthFailure} />
        : <PassphrasePrompt onSubmit={handleSubmit} />;
}

export default GoAway;
