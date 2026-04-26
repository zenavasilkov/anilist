import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { animeAPI } from '../../services/api';

/**
 * Fetch top/popular anime for initial load
 */
export const fetchTopAnime = createAsyncThunk(
    'anime/fetchTopAnime',
    async ({ page = 1, limit = 20, ...filters }, { rejectWithValue }) => {
        try {
            const response = await animeAPI.getTopAnime({ page, limit, ...filters });

            return {
                data: response.data.data,
                pagination: response.data.pagination,
                isFirstLoad: page === 1,
            };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch top anime');
        }
    }
);

/**
 * Search anime by title
 */
export const searchAnime = createAsyncThunk(
    'anime/searchAnime',
    async ({ query, page = 1, limit = 20, ...filters }, { rejectWithValue }) => {
        try {
            const response = await animeAPI.searchAnime(query, { page, limit, ...filters });

            return {
                data: response.data.data,
                pagination: response.data.pagination,
                query,
                isFirstLoad: page === 1,
            };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to search anime');
        }
    }
);

/**
 * Filter anime by genres, type, status, etc.
 */
export const filterAnime = createAsyncThunk(
    'anime/filterAnime',
    async ({ page = 1, limit = 20, ...filters }, { rejectWithValue }) => {
        try {
            const response = await animeAPI.filterAnime({ page, limit, ...filters });

            return {
                data: response.data.data,
                pagination: response.data.pagination,
                isFirstLoad: page === 1,
            };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to filter anime');
        }
    }
);

/**
 * Fetch single anime details by ID
 */
export const fetchAnimeById = createAsyncThunk(
    'anime/fetchAnimeById',
    async (id, { rejectWithValue }) => {
        try {
            const response = await animeAPI.getAnimeById(id);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch anime details');
        }
    }
);

/**
 * Fetch available genres for filter dropdown
 */
export const fetchGenres = createAsyncThunk(
    'anime/fetchGenres',
    async (_, { rejectWithValue }) => {
        try {
            const response = await animeAPI.getGenres();
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch genres');
        }
    }
);

const WATCHLIST_KEY = 'anilist_watchlist';

const loadWatchlistFromStorage = () => {
    try {
        const stored = localStorage.getItem(WATCHLIST_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('[LocalStorage] Failed to load watchlist:', error);
        return [];
    }
};

const saveWatchlistToStorage = (watchlist) => {
    try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    } catch (error) {
        console.error('[LocalStorage] Failed to save watchlist:', error);
    }
};

const initialState = {
    animeList: [],
    selectedAnime: null,
    genres: [],

    pagination: {
        currentPage: 1,
        lastVisiblePage: 1,
        hasNextPage: false,
        items: {
            count: 0,
            total: 0,
            perPage: 20,
        },
    },

    searchQuery: '',
    filters: {
        genres: [],
        type: '',
        status: '',
        orderBy: 'popularity',
        sort: 'desc',
    },

    loading: false,
    error: null,
    isModalOpen: false,

    watchlist: loadWatchlistFromStorage(),
    searchVersion: 0,
};

const animeSlice = createSlice({
    name: 'anime',
    initialState,
    reducers: {
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload;
        },

        clearSearch: (state) => {
            state.searchQuery = '';
            state.animeList = [];
            state.pagination.currentPage = 1;
            state.filters = { ...initialState.filters };
            state.searchVersion += 1;
        },

        submitSearch: (state) => {
            state.searchVersion += 1;
        },

        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
            if (state.pagination) {
                state.pagination.currentPage = 1;
            }
        },

        resetFilters: (state) => {
            state.filters = { ...initialState.filters };
            if (state.pagination) {
                state.pagination.currentPage = 1;
            }
        },

        addGenreFilter: (state, action) => {
            if (!state.filters.genres.includes(action.payload)) {
                state.filters.genres.push(action.payload);
                if (state.pagination) {
                    state.pagination.currentPage = 1;
                }
            }
        },

        removeGenreFilter: (state, action) => {
            state.filters.genres = state.filters.genres.filter(id => id !== action.payload);
            if (state.pagination) {
                state.pagination.currentPage = 1;
            }
        },

        nextPage: (state) => {
            if (state.pagination?.hasNextPage) {
                state.pagination.currentPage += 1;
            }
        },

        resetPagination: (state) => {
            if (state.pagination) {
                state.pagination.currentPage = 1;
            }
        },

        openModal: (state, action) => {
            state.selectedAnime = action.payload || null;
            state.isModalOpen = true;
        },

        closeModal: (state) => {
            state.isModalOpen = false;
            state.selectedAnime = null;
        },

        addToWatchlist: (state, action) => {
            const exists = state.watchlist.some(anime => anime.mal_id === action.payload.mal_id);
            if (!exists) {
                state.watchlist.push(action.payload);
                saveWatchlistToStorage(state.watchlist);
            }
        },

        removeFromWatchlist: (state, action) => {
            state.watchlist = state.watchlist.filter(anime => anime.mal_id !== action.payload);
            saveWatchlistToStorage(state.watchlist);
        },

        isInWatchlist: (state, action) => {
            return state.watchlist.some(anime => anime.mal_id === action.payload);
        },

        clearError: (state) => {
            state.error = null;
        },
    },

    extraReducers: (builder) => {
        builder.addCase(fetchTopAnime.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(fetchTopAnime.fulfilled, (state, action) => {
            state.loading = false;
            if (action.payload.isFirstLoad) {
                state.animeList = action.payload.data;
            } else {
                state.animeList = [...state.animeList, ...action.payload.data];
            }

            if (action.payload.pagination) {
                state.pagination = {
                    currentPage: action.payload.pagination.current_page || 1,
                    lastVisiblePage: action.payload.pagination.last_visible_page || 1,
                    hasNextPage: action.payload.pagination.has_next_page || false,
                    items: action.payload.pagination.items || {
                        count: 0,
                        total: 0,
                        perPage: 20,
                    },
                };
            }
        });

        builder.addCase(fetchTopAnime.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        builder.addCase(searchAnime.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(searchAnime.fulfilled, (state, action) => {
            state.loading = false;
            if (action.payload.isFirstLoad) {
                state.animeList = action.payload.data;
            } else {
                state.animeList = [...state.animeList, ...action.payload.data];
            }
            state.pagination = action.payload.pagination;
        });

        builder.addCase(searchAnime.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        builder.addCase(filterAnime.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(filterAnime.fulfilled, (state, action) => {
            state.loading = false;
            if (action.payload.isFirstLoad) {
                state.animeList = action.payload.data;
            } else {
                state.animeList = [...state.animeList, ...action.payload.data];
            }
            state.pagination = action.payload.pagination;
        });

        builder.addCase(filterAnime.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        builder.addCase(fetchAnimeById.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(fetchAnimeById.fulfilled, (state, action) => {
            state.loading = false;
            state.selectedAnime = action.payload;
        });

        builder.addCase(fetchAnimeById.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        builder.addCase(fetchGenres.fulfilled, (state, action) => {
            state.genres = action.payload;
        });

        builder.addCase(fetchGenres.rejected, (state, action) => {
            console.error('[Genres] Failed to load:', action.payload);
        });
    },
});

export const {
    setSearchQuery,
    clearSearch,
    submitSearch,
    setFilters,
    resetFilters,
    addGenreFilter,
    removeGenreFilter,
    nextPage,
    resetPagination,
    openModal,
    closeModal,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    clearError,
} = animeSlice.actions;

export default animeSlice.reducer;
