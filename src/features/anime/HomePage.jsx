import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import AnimeSearch from './AnimeSearch';
import AnimeFilters from './AnimeFilters';
import AnimeList from './AnimeList';
import AnimeModal from './AnimeModal';
import { fetchGenres } from './animeSlice';

export default function HomePage() {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(fetchGenres());
    }, [dispatch]);

    return (
        <section className="home-page">
            <AnimeSearch />
            <AnimeFilters />
            <AnimeList />
            <AnimeModal />
        </section>
    );
}
