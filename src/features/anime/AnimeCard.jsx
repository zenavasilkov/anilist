import { useDispatch, useSelector } from 'react-redux';
import { openModal, addToWatchlist, removeFromWatchlist } from './animeSlice';

/**
 * AnimeCard component - displays a single anime entry in the grid
 * @param {Object} props
 * @param {Object} props.anime - Anime object from Jikan API v4
 */
export default function AnimeCard({ anime }) {
    const dispatch = useDispatch();
    const watchlist = useSelector((state) => state.anime.watchlist);

    const {
        mal_id,
        title,
        title_english,
        title_japanese,
        images,
        type,
        episodes,
        status,
        score,
        genres = [],
        year,
        aired,
    } = anime;

    const imageUrl =
        images?.jpg?.image_url ||
        images?.webp?.image_url ||
        '/placeholder-anime.jpg';

    const displayTitle = title_english || title;
    const japaneseTitle = title_japanese !== title ? title_japanese : null;

    const displayYear =
        year || (aired?.from ? new Date(aired.from).getFullYear() : null);

    const statusClass = status?.toLowerCase().replace(/\s+/g, '-') || 'unknown';
    const statusLabel =
        status === 'Currently Airing'
            ? '🔴 Airing'
            : status === 'Finished Airing'
                ? '✅ Completed'
                : status === 'Not yet aired'
                    ? '📅 Upcoming'
                    : status;

    const isInWatchlist = watchlist.some((item) => item.mal_id === mal_id);

    const handleClick = () => {
        dispatch(openModal(anime));
    };

    const handleWatchlistToggle = (e) => {
        e.stopPropagation();
        if (isInWatchlist) {
            dispatch(removeFromWatchlist(mal_id));
        } else {
            dispatch(addToWatchlist(anime));
        }
    };

    return (
        <article className="anime-card" onClick={handleClick} role="button" tabIndex={0}>
            <div className="anime-card-image-wrapper">
                <img
                    src={imageUrl}
                    alt={displayTitle}
                    className="anime-card-image"
                    loading="lazy"
                    decoding="async"
                />

                <div className={`anime-card-status ${statusClass}`}>
                    {statusLabel}
                </div>

                <button
                    className={`anime-card-watchlist-btn ${isInWatchlist ? 'active' : ''}`}
                    onClick={handleWatchlistToggle}
                    aria-label={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                    type="button"
                >
                    <svg viewBox="0 0 24 24" fill={isInWatchlist ? 'currentColor' : 'none'} stroke="currentColor">
                        <path
                            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            </div>

            <div className="anime-card-content">
                <h3 className="anime-card-title" title={displayTitle}>
                    {displayTitle}
                </h3>

                {japaneseTitle && (
                    <p className="anime-card-japanese-title">{japaneseTitle}</p>
                )}

                <div className="anime-card-meta">
                    {type && <span className="anime-card-type">{type}</span>}
                    {episodes != null && (
                        <span className="anime-card-episodes">{episodes} eps</span>
                    )}
                    {displayYear && <span className="anime-card-year">{displayYear}</span>}
                </div>

                {score != null && (
                    <div className="anime-card-score">
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                        <span>{score.toFixed(2)}</span>
                    </div>
                )}

                {genres.length > 0 && (
                    <div className="anime-card-genres">
                        {genres.slice(0, 3).map((genre) => (
                            <span key={genre.mal_id} className="anime-card-genre">
                                {genre.name}
                            </span>
                        ))}
                        {genres.length > 3 && (
                            <span className="anime-card-genre-more">+{genres.length - 3}</span>
                        )}
                    </div>
                )}
            </div>
        </article>
    );
}
