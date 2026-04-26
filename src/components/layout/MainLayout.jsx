import { Outlet } from 'react-router-dom';

export default function MainLayout({ children }) {
    return (
        <>
            <header style={{ padding: '1rem 2rem', borderBottom: '1px solid #2d313a' }}>
                <h1>AniList</h1>
            </header>

            <main style={{ flex: 1, padding: '2rem 1rem', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
                {/* children — контент, переданный внутрь <MainLayout> */}
                {children}
                {/* Outlet — место, куда react-router вставит компонент из Route */}
                <Outlet />
            </main>

            <footer style={{ padding: '1rem 2rem', textAlign: 'center', borderTop: '1px solid #2d313a' }}>
                <a
                    href="https://github.com/zenavasilkov/anilist"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#8b5cf6', textDecoration: 'none' }}
                >
                    GitHub
                </a>
                <span style={{ marginLeft: '0.5rem', color: '#9ca3af' }}>© 2025</span>
            </footer>
        </>
    );
}
