import { useEffect, useRef, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import AnimeCard from './AnimeCard';
import { fetchTopAnime, searchAnime, filterAnime, nextPage } from './animeSlice';

export default function AnimeList() {
    const dispatch = useDispatch();
    const { animeList, loading, error, pagination, searchQuery, filters, searchVersion } = useSelector(state => state.anime);

    const uniqueAnimeList = useMemo(() => {
        if (!Array.isArray(animeList)) return [];
        const seen = new Set();
        return animeList.filter(anime => {
            if (!anime.mal_id) return false;
            if (seen.has(anime.mal_id)) return false;
            seen.add(anime.mal_id);
            return true;
        });
    }, [animeList]);

    const safeAnimeList = Array.isArray(uniqueAnimeList) ? uniqueAnimeList : [];
    const currentPage = pagination?.currentPage || 1;
    const hasNextPage = pagination?.hasNextPage || false;

    const prevFiltersRef = useRef(JSON.stringify(filters));
    const prevPageRef = useRef(1);
    const prevSearchVersion = useRef(0);
    const hasInitialized = useRef(false);

    useEffect(() => {
        if (loading) return;

        const page = currentPage;
        const limit = 20;

        const filtersChanged = JSON.stringify(filters) !== prevFiltersRef.current;
        const searchChanged = prevSearchVersion.current !== searchVersion;
        const pageChanged = prevPageRef.current !== page;

        if (!hasInitialized.current || searchChanged || filtersChanged || (pageChanged && page > 1)) {

            const apiParams = { page, limit, ...filters };

            if (searchQuery.trim()) {
                dispatch(searchAnime({ query: searchQuery, ...apiParams }));
            } else if (
                (filters.genres?.length > 0) ||
                (filters.type && filters.type !== '' && filters.type !== 'all') ||
                (filters.status && filters.status !== '' && filters.status !== 'all') ||
                (filters.orderBy && filters.orderBy !== 'popularity')
            ) {
                dispatch(filterAnime(apiParams));
            } else {
                dispatch(fetchTopAnime(apiParams));
            }

            prevFiltersRef.current = JSON.stringify(filters);
            prevPageRef.current = page;
            prevSearchVersion.current = searchVersion;
            hasInitialized.current = true;
        }
    }, [searchVersion, filters, currentPage, loading, searchQuery, dispatch]);

    const handleLoadMore = () => {
        if (!loading && hasNextPage) {
            dispatch(nextPage());
        }
    };

    if (error) {
        return <div className="error-state">⚠️ {error}</div>;
    }

    if (loading && safeAnimeList.length === 0) {
        return <div className="loading-state"><div className="spinner"></div></div>;
    }

    if (!loading && safeAnimeList.length === 0) {
        return <div className="no-results-state">No anime found matching your criteria.</div>;
    }

    return (
        <div className="anime-list-container">
            <div className="anime-grid">
                {safeAnimeList.map((anime, index) => (
                    <AnimeCard key={`${anime.mal_id}-${index}`} anime={anime} />
                ))}
            </div>

            {loading && safeAnimeList.length > 0 && <div className="loading-more"><div className="spinner"></div></div>}

            {hasNextPage && !loading && (
                <button className="load-more-btn" onClick={handleLoadMore}>Load More</button>
            )}
        </div>
    );
}
