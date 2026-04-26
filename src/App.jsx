import { Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import HomePage from './features/anime/HomePage';
import WatchlistPage from "./features/anime/WatchListPage.jsx";

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainLayout />}>
                <Route index element={<HomePage />} />
                <Route path="watchlist" element={<WatchlistPage />} />
            </Route>
        </Routes>
    );
}

export default App;
