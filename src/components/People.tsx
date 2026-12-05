/**
 * People — Displays all detected persons as a grid. Each card shows the
 * person's name (or "Unknown" if unnamed) and face count. Clicking a
 * person navigates to their photos. Includes a search bar for filtering
 * by name prefix.
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import { fetchPeople, searchPeople, deletePerson } from '../services/faceService';
import type { Person } from '../types';
import LoadingSpinner from './LoadingSpinner';
import Breadcrumb from './Breadcrumb';
import FaceThumbnail from './FaceThumbnail';
import PersonNameEditor from './PersonNameEditor';

const People: React.FC = () => {
    const [people, setPeople] = useState<Person[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const { theme } = useTheme();
    const { isAuthenticated, token } = useAuth();

    const loadPeople = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = searchQuery.trim()
                ? await searchPeople(searchQuery.trim())
                : await fetchPeople();
            setPeople(data ?? []);
        } catch (err) {
            console.error('Error loading people:', err);
            setPeople([]);
        } finally {
            setIsLoading(false);
        }
    }, [searchQuery, refreshKey]);

    useEffect(() => {
        const timer = setTimeout(loadPeople, searchQuery ? 300 : 0);
        return () => clearTimeout(timer);
    }, [loadPeople, searchQuery, refreshKey]);

    const handleDelete = useCallback(async (e: React.MouseEvent, person: Person) => {
        e.preventDefault();
        e.stopPropagation();
        if (!token) return;
        const label = person.name || 'this unknown person';
        if (!window.confirm(`Remove ${label} and all their detected faces?`)) return;
        try {
            await deletePerson(person.personID, token);
            setRefreshKey((k) => k + 1);
        } catch (err) {
            console.error('Error deleting person:', err);
        }
    }, [token]);

    const cardClasses = theme === 'dark'
        ? 'bg-surface-card border border-surface-border shadow-card hover:shadow-card-hover'
        : 'bg-surface-light-card border border-surface-light-border shadow-card-light hover:shadow-card-light-hover';

    const textColor = theme === 'dark' ? 'text-gray-200' : 'text-gray-700';
    const subtextColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
    const inputClasses = theme === 'dark'
        ? 'bg-surface text-white border-surface-border focus:border-accent'
        : 'bg-gray-50 text-gray-800 border-surface-light-border focus:border-accent';

    return (
        <div className="animate-appear">
            <Breadcrumb segments={[{ label: 'people' }]} />

            {/* Search bar */}
            <div className="mb-6 max-w-md">
                <input
                    type="text"
                    placeholder="Search people by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full px-3 py-2 rounded-md text-sm border outline-none transition-colors ${inputClasses}`}
                />
            </div>

            <LoadingSpinner visible={isLoading} />

            {!isLoading && people.length === 0 && (
                <p className={`text-center py-12 ${subtextColor}`}>
                    {searchQuery ? 'No people match your search.' : 'No people detected yet.'}
                </p>
            )}

            <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-5 pb-8">
                {people.map((person) => (
                    <div
                        key={person.personID}
                        className={`relative flex flex-col items-center p-5 rounded-lg transition-all duration-300 ${cardClasses}`}
                    >
                        {/* Delete button (authenticated users only) */}
                        {isAuthenticated && (
                            <button
                                onClick={(e) => handleDelete(e, person)}
                                className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors ${
                                    theme === 'dark'
                                        ? 'text-gray-500 hover:text-red-400 hover:bg-red-400/10'
                                        : 'text-gray-400 hover:text-red-500 hover:bg-red-500/10'
                                }`}
                                title="Remove person"
                            >
                                ✕
                            </button>
                        )}
                        {/* Clickable area: thumbnail + name → person photos */}
                        <Link
                            to={`/people/${person.personID}`}
                            className="flex flex-col items-center w-full"
                        >
                            <div className="mb-3">
                                <FaceThumbnail
                                    faceID={person.thumbnailFaceID}
                                    size={80}
                                    fallback={
                                        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${
                                            theme === 'dark' ? 'bg-accent/20 text-accent-light' : 'bg-accent/10 text-accent'
                                        }`}>
                                            {person.name
                                                ? person.name.charAt(0).toUpperCase()
                                                : '?'}
                                        </div>
                                    }
                                />
                            </div>

                            <span className={`font-medium text-sm text-center truncate w-full ${textColor}`}>
                                {person.name || 'Unknown'}
                            </span>

                            <span className={`text-xs mt-1 ${subtextColor}`}>
                                {person.faceCount} {person.faceCount === 1 ? 'photo' : 'photos'}
                            </span>
                        </Link>

                        {/* Inline name editor (authenticated users only) */}
                        {isAuthenticated && (
                            <PersonNameEditor
                                person={person}
                                token={token}
                                onSaved={() => setRefreshKey((k) => k + 1)}
                            />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default People;
