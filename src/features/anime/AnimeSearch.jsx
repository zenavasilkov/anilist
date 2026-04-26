import { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery, clearSearch, submitSearch } from './animeSlice';

export default function AnimeSearch() {
    const dispatch = useDispatch();
    const searchQuery = useSelector((state) => state.anime.searchQuery);
    const inputRef = useRef(null);
    const prevQueryRef = useRef(searchQuery);

    useEffect(() => {
        if (inputRef.current) inputRef.current.focus();
    }, []);

    useEffect(() => {
        if (prevQueryRef.current && !searchQuery.trim()) {
            dispatch(clearSearch());
        }
        prevQueryRef.current = searchQuery;
    }, [searchQuery, dispatch]);

    const handleInputChange = (e) => {
        dispatch(setSearchQuery(e.target.value));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            dispatch(submitSearch());
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            dispatch(submitSearch());
        }
    };

    return (
        <form className="search-container" onSubmit={handleSubmit}>
            <div className="search-wrapper">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="11" cy="11" r="8" strokeWidth="2"/>
                    <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round"/>
                </svg>

                <input
                    ref={inputRef}
                    type="text"
                    className="search-input"
                    placeholder="Search anime by title..."
                    value={searchQuery}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                />
            </div>
        </form>
    );
}
