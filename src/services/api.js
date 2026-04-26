import axios from 'axios';

/**
 * Builds query parameters for Jikan API v4 from high-level filter object
 * @param {Object} params - High-level filter/sort/pagination object
 * @returns {Record<string, string | number>} - Flattened params for axios
 */
const buildQueryParams = (params = {}) => {
    const {
        q,
        type,
        status,
        genres,
        orderBy,
        sort,
        page = 1,
        limit = 20,
        ...rest
    } = params;

    const query = {};

    if (q?.trim()) {
        query.q = q.trim();
    }

    if (type && type !== 'all' && type.trim() !== '') {
        query.type = type;
    }

    if (status && status !== 'all' && status.trim() !== '') {
        query.status = status;
    }

    if (genres && Array.isArray(genres) && genres.length > 0) {
        query.genres = genres.join(',');
    }

    const orderMap = {
        popularity: 'members',
        rating: 'score',
        date: 'start_date',
        episodes: 'episodes',
        title: 'title',
    };

    if (orderBy && orderBy !== 'popularity' && orderMap[orderBy]) {
        query.order_by = orderMap[orderBy];
    } else if (orderBy === 'popularity') {
        query.order_by = 'members';
    }

    if (sort && (sort === 'asc' || sort === 'desc')) {
        query.sort = sort;
    }

    query.page = Math.max(1, page);
    query.limit = Math.min(25, Math.max(1, limit)); // Jikan max is 25

    Object.entries(rest).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '' && value !== 'all') {
            query[key] = value;
        }
    });

    return query;
};

/**
 * Builds query parameters specifically for /top/anime
 * /top/anime does NOT support order_by or sort parameters.
 * It uses a 'filter' parameter instead.
 */
const buildTopAnimeParams = (params = {}) => {
    const { page = 1, limit = 20 } = params;

    const query = {
        page: Math.max(1, page),
        limit: Math.min(25, Math.max(1, limit)),
    };
    return query;
};

const api = axios.create({
    baseURL: 'https://api.jikan.moe/v4',
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    },
    timeout: 12000,
});

api.interceptors.request.use(
    (config) => config,
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 429) {
            console.warn('[API] Rate limit exceeded. Please wait before making more requests.');
        }
        const message = error.response?.data?.message || error.message || 'Unknown API error';
        console.error(`[API Error ${error.response?.status || 'N/A'}] ${message}`);
        return Promise.reject(error);
    }
);

export const animeAPI = {
    getTopAnime: (options = {}) => {
        const params = buildTopAnimeParams(options);
        return api.get('/top/anime', { params });
    },

    searchAnime: (query, options = {}) => {
        const params = buildQueryParams({ ...options, q: query });
        return api.get('/anime', { params });
    },

    filterAnime: (options = {}) => {
        const params = buildQueryParams(options);
        return api.get('/anime', { params });
    },

    getAnimeById: (id) => api.get(`/anime/${id}`),

    getGenres: () => api.get('/genres/anime'),
};

export default api;
