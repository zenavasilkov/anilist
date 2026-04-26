import { useSelector, useDispatch } from 'react-redux';
import { closeModal } from './animeSlice';

/**
 * AnimeModal component - displays detailed anime information
 * Renders when isModalOpen is true and selectedAnime exists
 */
export default function AnimeModal() {
    const dispatch = useDispatch();
    const { isModalOpen, selectedAnime } = useSelector((state) => state.anime);

    if (!isModalOpen || !selectedAnime) return null;

    const {
        title,
        title_english,
        title_japanese,
        images,
        type,
        episodes,
        status,
        score,
        genres = [],
        synopsis,
        studios = [],
        aired,
        duration,
        rating,
        trailer,
        background,
        themes = [],
        demographics = [],
    } = selectedAnime;

    const imageUrl =
        images?.jpg?.large_image_url ||
        images?.jpg?.image_url ||
        images?.webp?.large_image_url ||
        '/placeholder-anime.jpg';

    const displayTitle = title_english || title;
    const japaneseTitle = title_japanese !== title ? title_japanese : null;

    const airedFrom = aired?.from ? new Date(aired.from).getFullYear() : 'N/A';
    const airedTo = aired?.to ? new Date(aired.to).getFullYear() : 'Present';
    const airedString = aired?.string || `${airedFrom} - ${airedTo}`;

    const statusClass = status?.toLowerCase().replace(/\s+/g, '-') || 'unknown';

    const handleClose = (e) => {
        if (e.target === e.currentTarget || e.target.closest('.close-btn')) {
            dispatch(closeModal());
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            dispatch(closeModal());
        }
    };

    return (
        <div
            className="modal-overlay"
            onClick={handleClose}
            onKeyDown={handleKeyDown}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            tabIndex={-1}
        >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button
                    className="close-btn"
                    onClick={() => dispatch(closeModal())}
                    aria-label="Close modal"
                    type="button"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path
                            d="M18 6L6 18M6 6l12 12"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>

                <div className="modal-header">
                    <img
                        src={imageUrl}
                        alt={displayTitle}
                        className="modal-poster"
                        loading="eager"
                    />

                    <div className="modal-info">
                        <h2 id="modal-title" className="modal-title">
                            {displayTitle}
                        </h2>

                        {japaneseTitle && (
                            <p className="modal-title-jp">{japaneseTitle}</p>
                        )}

                        <div className="modal-meta">
                            <span className={`status-badge ${statusClass}`}>{status}</span>
                            {type && <span className="meta-tag">{type}</span>}
                            {episodes != null && (
                                <span className="meta-tag">{episodes} episodes</span>
                            )}
                            {score != null && (
                                <span className="meta-tag score">⭐ {score.toFixed(2)}</span>
                            )}
                        </div>

                        <div className="modal-details">
                            {aired && (
                                <p>
                                    <strong>Aired:</strong> {airedString}
                                </p>
                            )}
                            {duration && (
                                <p>
                                    <strong>Duration:</strong> {duration}
                                </p>
                            )}
                            {rating && (
                                <p>
                                    <strong>Rating:</strong> {rating}
                                </p>
                            )}
                            {studios.length > 0 && (
                                <p>
                                    <strong>Studios:</strong>{' '}
                                    {studios.map((s) => s.name).join(', ')}
                                </p>
                            )}
                        </div>

                        {trailer?.embed_url && (
                            <a
                                href={trailer.url || `https://www.youtube.com/watch?v=${trailer.youtube_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="trailer-btn"
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                Watch Trailer
                            </a>
                        )}
                    </div>
                </div>

                <div className="modal-body">
                    <section className="modal-section">
                        <h3>Synopsis</h3>
                        <p className="synopsis">
                            {synopsis || 'No synopsis available.'}
                        </p>
                        {background && (
                            <p className="background-note">
                                <strong>Background:</strong> {background}
                            </p>
                        )}
                    </section>

                    <section className="modal-section">
                        <h3>Genres</h3>
                        <div className="genre-list">
                            {genres.map((g) => (
                                <span key={g.mal_id} className="genre-tag">
                                    {g.name}
                                </span>
                            ))}
                        </div>
                    </section>

                    {themes.length > 0 && (
                        <section className="modal-section">
                            <h3>Themes</h3>
                            <div className="genre-list">
                                {themes.map((t) => (
                                    <span key={t.mal_id} className="genre-tag theme">
                                        {t.name}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}

                    {demographics.length > 0 && (
                        <section className="modal-section">
                            <h3>Demographic</h3>
                            <div className="genre-list">
                                {demographics.map((d) => (
                                    <span key={d.mal_id} className="genre-tag demographic">
                                        {d.name}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}
