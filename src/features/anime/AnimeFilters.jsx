import { useSelector, useDispatch } from 'react-redux';
import { setFilters, resetFilters } from './animeSlice';

const GENRES = [
    { id: 1, name: 'Action' },
    { id: 2, name: 'Adventure' },
    { id: 4, name: 'Comedy' },
    { id: 8, name: 'Drama' },
    { id: 10, name: 'Fantasy' },
    { id: 14, name: 'Horror' },
    { id: 7, name: 'Mystery' },
    { id: 22, name: 'Romance' },
    { id: 24, name: 'Sci-Fi' },
    { id: 36, name: 'Slice of Life' },
    { id: 30, name: 'Sports' },
    { id: 37, name: 'Supernatural' },
    { id: 41, name: 'Thriller' },
];

const TYPES = [
    { value: 'all', label: 'All Types' },
    { value: 'tv', label: 'TV' },
    { value: 'movie', label: 'Movie' },
    { value: 'ova', label: 'OVA' },
    { value: 'ona', label: 'ONA' },
    { value: 'special', label: 'Special' },
];

const STATUSES = [
    { value: 'all', label: 'All Statuses' },
    { value: 'airing', label: 'Currently Airing' },
    { value: 'complete', label: 'Finished Airing' },
    { value: 'upcoming', label: 'Upcoming' },
];

const SORT_OPTIONS = [
    { value: 'popularity', label: 'Popularity' },
    { value: 'rating', label: 'Rating' },
    { value: 'date', label: 'Release Date' },
    { value: 'episodes', label: 'Episodes' },
];

export default function AnimeFilters() {
    const dispatch = useDispatch();
    const filters = useSelector((state) => state.anime.filters);

    const handleFilterChange = (key, value) => {
        dispatch(setFilters({ [key]: value }));
    };

    const handleGenreToggle = (genreId) => {
        const currentGenres = filters.genres || [];
        const newGenres = currentGenres.includes(genreId)
            ? currentGenres.filter(id => id !== genreId)
            : [...currentGenres, genreId];

        dispatch(setFilters({ genres: newGenres }));
    };

    const handleReset = () => {
        dispatch(resetFilters());
    };

    const hasActiveFilters =
        filters.genres?.length > 0 ||
        filters.type !== 'all' ||
        filters.status !== 'all' ||
        filters.orderBy !== 'popularity';

    return (
        <div className="filters-container">
            <div className="filters-grid">
                <div className="filter-group">
                    <label className="filter-label">Type</label>
                    <select
                        className="filter-select"
                        value={filters.type || 'all'}
                        onChange={(e) => handleFilterChange('type', e.target.value)}
                    >
                        {TYPES.map(type => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label className="filter-label">Status</label>
                    <select
                        className="filter-select"
                        value={filters.status || 'all'}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                        {STATUSES.map(status => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label className="filter-label">Sort By</label>
                    <select
                        className="filter-select"
                        value={filters.orderBy || 'popularity'}
                        onChange={(e) => handleFilterChange('orderBy', e.target.value)}
                    >
                        {SORT_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label className="filter-label">Order</label>
                    <select
                        className="filter-select"
                        value={filters.sort || 'desc'}
                        onChange={(e) => handleFilterChange('sort', e.target.value)}
                    >
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                    </select>
                </div>
            </div>

            <div className="genres-filter">
                <label className="filter-label">Genres</label>
                <div className="genres-grid">
                    {GENRES.map(genre => (
                        <button
                            key={genre.id}
                            className={`genre-tag ${filters.genres?.includes(genre.id) ? 'active' : ''}`}
                            onClick={() => handleGenreToggle(genre.id)}
                            type="button"
                        >
                            {genre.name}
                        </button>
                    ))}
                </div>
            </div>

            {hasActiveFilters && (
                <button className="reset-filters-btn" onClick={handleReset} type="button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" strokeWidth="2" strokeLinecap="round"/>
                        <path d="M3 3v5h5" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Reset Filters
                </button>
            )}
        </div>
    );
}
