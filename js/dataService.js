const API_KEY = '906590f674924a7e9cbb0ff139a614f0';
const BASE_URL = 'https://api.rawg.io/api';

export class DataService {

    constructor(username) {
        this.username = username;
        this.userKey = `zdrot_user_${username}`;
        this.feedKey = 'zdrot_feed';
    }

    // Работа с API

    // Поиск игр по запросу
    async searchGames(query) {
        const url = `${BASE_URL}/games?key=${API_KEY}&search=${encodeURIComponent(query)}&page_size=20`;
        const data = await this._request(url);
        return data.results || [];
    }

    async fetchGameDetails(gameId) {
        const url = `${BASE_URL}/games/${gameId}?key=${API_KEY}`;
        const data = await this._request(url);
        return data;
    }

    async _request(url) {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Ошибка запроса: ${response.status}`);
        }
        return response.json();
    }


    getUserGames() {
        const data = localStorage.getItem(this.userKey);
        if (!data) return [];
        return JSON.parse(data);
    }

    isInFavorites(gameId) {
        const games = this.getUserGames();
        return games.some(g => g.id === gameId);
    }

    // Сохранить игру с рецензией
    saveGame(game, score, reviewText) {
        const games = this.getUserGames();

        // если игра уже есть — обновляем рецензию
        const existingIndex = games.findIndex(g => g.id === game.id);

        const entry = {
            id: game.id,
            name: game.name,
            background_image: game.background_image || '',
            rawg_rating: game.rating || null,
            released: game.released || null,
            score: score,
            review: reviewText,
            date: new Date().toLocaleDateString('ru-RU')
        };

        if (existingIndex !== -1) {
            games[existingIndex] = entry;
        } else {
            games.push(entry);
        }

        localStorage.setItem(this.userKey, JSON.stringify(games));

        this._addToFeed(entry);
    }

    removeGame(gameId) {
        const games = this.getUserGames();
        const updated = games.filter(g => g.id !== gameId);
        localStorage.setItem(this.userKey, JSON.stringify(updated));
    }

    getReview(gameId) {
        const games = this.getUserGames();
        return games.find(g => g.id === gameId) || null;
    }

    // Общая лента рецензий

    _addToFeed(entry) {
        const feed = this.getFeed();

        const filtered = feed.filter(
            item => !(item.username === this.username && item.gameId === entry.id)
        );

        const feedItem = {
            username: this.username,
            gameId: entry.id,
            gameName: entry.name,
            gameImage: entry.background_image,
            score: entry.score,
            review: entry.review,
            date: entry.date
        };

        filtered.unshift(feedItem);

        const trimmed = filtered.slice(0, 50);
        localStorage.setItem(this.feedKey, JSON.stringify(trimmed));
    }

    // Получить ленту всех рецензий
    getFeed() {
        const data = localStorage.getItem(this.feedKey);
        if (!data) return [];
        return JSON.parse(data);
    }

    // Удалить рецензию из ленты
    removeFromFeed(gameId) {
        const feed = this.getFeed();
        const updated = feed.filter(
            item => !(item.username === this.username && item.gameId === gameId)
        );
        localStorage.setItem(this.feedKey, JSON.stringify(updated));
    }
}
