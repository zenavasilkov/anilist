import axios from 'axios';

/**
 * @typedef {Object} AnimeFilterParams
 * @property {string} [q] - Search query string
 * @property {('tv'|'movie'|'ova'|'ona'|'special'|'music')[]} [types] - Anime types to include
 * @property {('airing'|'complete'|'upcoming')[]} [statuses] - Airing statuses to include
 * @property {number[]} [genres] - Array of genre IDs to include (AND logic)
 * @property {number[]} [genresExclude] - Array of genre IDs to exclude
 * @property {number} [minScore] - Minimum MAL score (0-10)
 * @property {number} [maxScore] - Maximum MAL score (0-10)
 * @property {number} [minYear] - Start year filter
 * @property {number} [maxYear] - End year filter
 * @property {('popularity'|'rating'|'date'|'episodes')[]} [orderBy] - Sort fields
 * @property {('asc'|'desc')} [sort] - Sort direction
 * @property {number} [page] - Page number (1-based)
 * @property {number} [limit] - Items per page (max 25 for Jikan)
 */

const SORT_FIELDS = {
    popularity: 'popularity',
    rating: 'score',
    date: 'start_date',
    episodes: 'episodes',
    title: 'title',
    users: 'members',
};

const SORT_ORDERS = {
    asc: 'asc',
    desc: 'desc',
};

const DEFAULTS = {
    page: 1,
    limit: 20,
    sort: 'desc',
};

const api = axios.create({
    baseURL: 'https://api.jikan.moe/v4',
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    },
    timeout: 12000,
    paramsSerializer: {
        serialize: (params) => {
            const newParams = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    newParams.append(key, value.join(','));
                } else if (value !== undefined && value !== null && value !== '') {
                    newParams.append(key, String(value));
                }
            });
            return newParams.toString();
        },
    },
});

api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        console.error('[API Request Error]', error);
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message || 'Unknown API error';

        if (status === 404) {
            console.warn(`[API] Resource not found: ${error.config?.url}`);
        } else if (status === 429) {
            console.error('[API] Rate limit exceeded. Please try again later.');
        } else if (status >= 500) {
            console.error(`[API] Server error (${status}): ${message}`);
        } else {
            console.error(`[API Error ${status || 'N/A'}] ${message}`);
        }

        return Promise.reject(error);
    }
);

/**
 * Builds query parameters for Jikan API from high-level filter object
 * @param {AnimeFilterParams} params - High-level filter/sort/pagination object
 * @returns {Record<string, string | number>} - Flattened params for axios
 */
const buildQueryParams = (params = {}) => {
    const {
        q,
        types = [],
        statuses = [],
        genres = [],
        genresExclude = [],
        minScore,
        maxScore,
        minYear,
        maxYear,
        orderBy = [],
        sort = DEFAULTS.sort,
        page = DEFAULTS.page,
        limit = DEFAULTS.limit,
        ...rest
    } = params;

    const query = {};

    if (q?.trim()) query.q = q.trim();

    if (types.length) query.type = types.join(',');
    if (statuses.length) query.status = statuses.join(',');
    if (genres.length) query.genres = genres.join(',');
    if (genresExclude.length) query.genres_exclude = genresExclude.join(',');
    if (minScore != null) query.min_score = minScore;
    if (maxScore != null) query.max_score = maxScore;
    if (minYear != null) query.start_date = `${minYear}-01-01`;
    if (maxYear != null) query.end_date = `${maxYear}-12-31`;

    if (orderBy?.[0] && SORT_FIELDS[orderBy[0]]) {
        query.order_by = SORT_FIELDS[orderBy[0]];
        query.sort = SORT_ORDERS[sort] || DEFAULTS.sort;
    }

    query.page = Math.max(1, page);
    query.limit = Math.min(25, Math.max(1, limit));

    Object.entries(rest).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            query[key] = value;
        }
    });

    return query;
};

export const animeAPI = {
    /**
     * Fetch top/popular anime (initial load)
     * @param {Partial<AnimeFilterParams>} options - Optional filters/sort/pagination
     */
    getTopAnime: (options = {}) => {
        const params = buildQueryParams({
            ...options,
            orderBy: options.orderBy?.[0] ? options.orderBy : ['popularity'],
        });
        return api.get('/top/anime', { params });
    },

    /**
     * Search anime by title/query with full filter support
     * @param {string} query - Search keyword
     * @param {Partial<AnimeFilterParams>} options - Additional filters/sort/pagination
     */
    searchAnime: (query, options = {}) => {
        const params = buildQueryParams({
            ...options,
            q: query,
        });
        return api.get('/anime', { params });
    },

    /**
     * Advanced filter endpoint (alias for search with rich params)
     * Use this for complex filtering without a text query
     * @param {Partial<AnimeFilterParams>} filters - Filter/sort/pagination object
     */
    filterAnime: (filters = {}) => {
        const params = buildQueryParams(filters);
        return api.get('/anime', { params });
    },

    /**
     * Fetch detailed information for a specific anime by ID
     * @param {number|string} id - MyAnimeList anime ID
     */
    getAnimeById: (id) => api.get(`/anime/${id}`),

    /**
     * Fetch anime by season (e.g., 2024 fall, 2025 winter)
     * @param {number} year - Year (e.g., 2024)
     * @param {('winter'|'spring'|'summer'|'fall')} season - Season name
     * @param {Partial<AnimeFilterParams>} options - Additional filters
     */
    getSeasonalAnime: (year, season, options = {}) => {
        const params = buildQueryParams(options);
        return api.get(`/seasons/${year}/${season}`, { params });
    },

    /**
     * Fetch available genres (for building filter UI)
     */
    getGenres: () => api.get('/genres/anime'),

    /**
     * Fetch anime schedule by day of week
     * @param {('monday'|'tuesday'|'wednesday'|'thursday'|'friday'|'saturday'|'sunday'|'unknown')} [day]
     */
    getSchedule: (day) => {
        const url = day ? `/schedules/${day}` : '/schedules';
        return api.get(url);
    },
};

export default api;
