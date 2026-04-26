import { useSelector } from 'react-redux';
import AnimeCard from './AnimeCard';

export default function WatchlistPage() {
    const watchlist = useSelector((state) => state.anime.watchlist);

    return (
        <section className="watchlist-page">
            <div className="watchlist-header">
                <h2>My Watchlist</h2>
                <span className="watchlist-count">{watchlist.length} titles</span>
            </div>

            {watchlist.length === 0 ? (
                <div className="no-results-state">
                    <p>Your watchlist is empty.</p>
                    <p>Search for anime and click the ❤️ icon to add them here.</p>
                </div>
            ) : (
                <div className="anime-grid">
                    {watchlist.map((anime) => (
                        <AnimeCard key={anime.mal_id} anime={anime} />
                    ))}
                </div>
            )}
        </section>
    );
}
