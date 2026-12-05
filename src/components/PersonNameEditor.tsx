/**
 * PersonNameEditor — Inline combobox for assigning a name to a person.
 * Shows a dropdown of existing named people and allows typing a new name.
 * When the chosen name matches an existing person, the server auto-merges.
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { fetchPeople, setPersonName } from '../services/faceService';
import type { Person } from '../types';

interface PersonNameEditorProps {
    person: Person;
    token: string | null;
    /** Called after a successful name save (or merge). */
    onSaved: () => void;
}

const PersonNameEditor: React.FC<PersonNameEditorProps> = ({
    person,
    token,
    onSaved,
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [nameInput, setNameInput] = useState(person.name || '');
    const [suggestions, setSuggestions] = useState<Person[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [saving, setSaving] = useState(false);
    const [highlightIdx, setHighlightIdx] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const { theme } = useTheme();

    // Load named people once when editing starts.
    useEffect(() => {
        if (isEditing) {
            fetchPeople()
                .then((all) => setSuggestions(all.filter((p) => p.name && p.personID !== person.personID)))
                .catch(() => setSuggestions([]));

            // Focus input after mount.
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isEditing, person.personID]);

    // Close dropdown on outside click.
    useEffect(() => {
        if (!isEditing) return;
        const handler = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setIsEditing(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [isEditing]);

    const filteredSuggestions = suggestions.filter((s) =>
        s.name.toLowerCase().includes(nameInput.toLowerCase()),
    );

    const submitName = useCallback(async (name: string) => {
        if (!token || !name.trim()) return;
        setSaving(true);
        try {
            await setPersonName(person.personID, name.trim(), token);
            setIsEditing(false);
            onSaved();
        } catch (err) {
            console.error('Error saving person name:', err);
        } finally {
            setSaving(false);
        }
    }, [token, person.personID, onSaved]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsEditing(false);
            return;
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIdx((i) => Math.min(i + 1, filteredSuggestions.length - 1));
            return;
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIdx((i) => Math.max(i - 1, -1));
            return;
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightIdx >= 0 && highlightIdx < filteredSuggestions.length) {
                submitName(filteredSuggestions[highlightIdx].name);
            } else {
                submitName(nameInput);
            }
        }
    };

    const darkInput = 'bg-surface text-white border-surface-border focus:border-accent';
    const lightInput = 'bg-gray-50 text-gray-800 border-surface-light-border focus:border-accent';
    const inputClasses = theme === 'dark' ? darkInput : lightInput;

    const darkDropdown = 'bg-surface-card border-surface-border';
    const lightDropdown = 'bg-white border-surface-light-border';
    const dropdownClasses = theme === 'dark' ? darkDropdown : lightDropdown;

    const darkItem = 'hover:bg-accent/20 text-gray-200';
    const lightItem = 'hover:bg-accent/10 text-gray-700';
    const itemClasses = theme === 'dark' ? darkItem : lightItem;

    const highlightClass = theme === 'dark' ? 'bg-accent/30' : 'bg-accent/20';

    if (!token) {
        // Not authenticated — no edit button.
        return null;
    }

    if (!isEditing) {
        return (
            <button
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setNameInput(person.name || '');
                    setHighlightIdx(-1);
                    setIsEditing(true);
                }}
                className="text-xs text-accent hover:text-accent-light transition-colors mt-1"
                title="Set name"
            >
                {person.name ? 'rename' : 'set name'}
            </button>
        );
    }

    return (
        <div
            ref={wrapperRef}
            className="relative w-full mt-1"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
        >
            <input
                ref={inputRef}
                type="text"
                placeholder="Enter name..."
                value={nameInput}
                onChange={(e) => {
                    setNameInput(e.target.value);
                    setShowDropdown(true);
                    setHighlightIdx(-1);
                }}
                onFocus={() => setShowDropdown(true)}
                onKeyDown={handleKeyDown}
                disabled={saving}
                className={`w-full px-2 py-1 rounded text-xs border outline-none transition-colors ${inputClasses}`}
            />

            {/* Dropdown suggestions */}
            {showDropdown && filteredSuggestions.length > 0 && (
                <ul className={`absolute z-50 left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded border text-xs shadow-lg ${dropdownClasses}`}>
                    {filteredSuggestions.map((s, i) => (
                        <li
                            key={s.personID}
                            className={`px-2 py-1.5 cursor-pointer ${itemClasses} ${i === highlightIdx ? highlightClass : ''}`}
                            onMouseEnter={() => setHighlightIdx(i)}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                submitName(s.name);
                            }}
                        >
                            <span className="font-medium">{s.name}</span>
                            <span className={`ml-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                                ({s.faceCount} {s.faceCount === 1 ? 'photo' : 'photos'})
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {/* Action buttons */}
            <div className="flex gap-1 mt-1 justify-center">
                <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); submitName(nameInput); }}
                    disabled={saving || !nameInput.trim()}
                    className="text-[10px] px-2 py-0.5 rounded bg-accent text-white hover:bg-accent-light disabled:opacity-40 transition-colors"
                >
                    {saving ? '...' : 'save'}
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsEditing(false); }}
                    className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                        theme === 'dark' ? 'border-surface-border text-gray-400 hover:text-white' : 'border-surface-light-border text-gray-500 hover:text-gray-800'
                    }`}
                >
                    cancel
                </button>
            </div>
        </div>
    );
};

export default PersonNameEditor;
