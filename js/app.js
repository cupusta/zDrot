import { DataService } from './dataService.js';
import { UIRenderer } from './uiRenderer.js';

class App {

    constructor() {
        this.ui = new UIRenderer();
        this.dataService = null;
        this.currentGame = null;

        this._bindWelcomeEvents();

        const savedName = localStorage.getItem('zdrot_current_user');
        if (savedName) {
            this.ui.nameInput.value = savedName;
            this._handleStart();
        }
    }

    // Обработчики на странице приветствия
    _bindWelcomeEvents() {
        this.ui.startBtn.addEventListener('click', () => this._handleStart());

        this.ui.nameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this._handleStart();
        });
    }

    // Переход на главную страницу
    _handleStart() {
        const name = this.ui.nameInput.value.trim();
        if (!name) {
            this.ui.nameInput.style.borderColor = '#ff4d6d';
            setTimeout(() => { this.ui.nameInput.style.borderColor = ''; }, 1000);
            this.ui.nameInput.focus();
            return;
        }

        // создаём DataService с именем пользователя
        this.dataService = new DataService(name);

        // запоминаем пользователя между сессиями
        localStorage.setItem('zdrot_current_user', name);

        this.ui.showMainPage(name);
        this._bindMainEvents();
        this._renderFeed();
    }

    _bindMainEvents() {

        this.ui.logoLink.addEventListener('click', () => {
            this.ui.scrollToTop();
        });

        this.ui.logoLinkProfile.addEventListener('click', () => {
            this.ui.showMainPage(this.dataService.username);
            this.ui.scrollToTop();
        });

        // Кнопка выхода
        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('zdrot_current_user');
            this.dataService = null;
            this.currentGame = null;
            this.ui.showWelcomePage();
        });

        // Кнопка профиля
        this.ui.profileBtn.addEventListener('click', () => {
            this.ui.showProfilePage(this.dataService.username);
            this._renderMyGames();
        });

        // Назад с профиля
        this.ui.backBtn.addEventListener('click', () => {
            this.ui.showMainPage(this.dataService.username);
            this._renderFeed();
        });

        // Поиск по кнопке
        this.ui.searchBtn.addEventListener('click', () => {
            this._handleSearch();
        });

        // Поиск по Enter
        this.ui.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this._handleSearch();
        });

        // Клик по карточке игры
        this.ui.searchResultsGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.game-card');
            if (card) {
                const gameId = parseInt(card.dataset.id);
                this._openModal(gameId);
            }
        });

        this.ui.modalClose.addEventListener('click', () => this.ui.closeModal());

        this.ui.modalOverlay.addEventListener('click', (e) => {
            if (e.target === this.ui.modalOverlay) this.ui.closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.ui.closeModal();
        });

        // Сохранение рецензии
        this.ui.saveReviewBtn.addEventListener('click', () => this._saveReview());
    }

    // Поиск игр
    async _handleSearch() {
        const query = this.ui.searchInput.value.trim();
        if (!query) return;

        this.ui.showSearchLoading();

        try {
            const games = await this.dataService.searchGames(query);
            this.ui.renderSearchResults(games);
        } catch (error) {
            console.error('Ошибка поиска:', error);
            this.ui.showSearchError('Не удалось выполнить поиск. Проверьте подключение к интернету.');
        }
    }

    async _openModal(gameId) {
        // ищем игру в результатах поиска
        const cards = this.ui.searchResultsGrid.querySelectorAll('.game-card');
        let game = null;

        cards.forEach(card => {
            if (parseInt(card.dataset.id) === gameId) {
                // восстанавливаем объект игры из DOM (минимальные данные)
                game = {
                    id: gameId,
                    name: card.querySelector('.card-title').textContent,
                    background_image: card.querySelector('img').src,
                    rating: null,
                    released: null,
                    genres: []
                };
            }
        });

        if (!game) return;

        // открываем сразу с минимальными данными
        const existingReview = this.dataService.getReview(gameId);
        this.ui.openModal(game, null, existingReview);
        this.currentGame = game;

        // подгружаем детали
        try {
            const details = await this.dataService.fetchGameDetails(gameId);
            // обновляем объект игры полными данными
            this.currentGame = {
                id: details.id,
                name: details.name,
                background_image: details.background_image,
                rating: details.rating,
                released: details.released,
                genres: details.genres || []
            };
            this.ui.openModal(this.currentGame, details, existingReview);
        } catch (error) {
            console.error('Не удалось загрузить детали:', error);
        }
    }

    // Сохранить рецензию
    _saveReview() {
        if (!this.currentGame) return;

        const score = this.ui.selectedScore;
        const reviewText = this.ui.reviewText.value.trim();

        if (!score) {
            alert('Поставьте оценку от 1 до 10');
            return;
        }

        this.dataService.saveGame(this.currentGame, score, reviewText);
        this.ui.closeModal();
        this._renderFeed();
    }

    // Отрисовать ленту рецензий
    _renderFeed() {
        const feed = this.dataService.getFeed();
        this.ui.renderFeed(feed);
    }

    // Отрисовать профиль
    _renderMyGames() {
        const games = this.dataService.getUserGames();

        // сортируем — новые сверху (по индексу в массиве, последний добавленный = последний элемент)
        const sorted = [...games].reverse();

        this.ui.renderMyGames(sorted, (gameId) => {
            this.dataService.removeGame(gameId);
            this.dataService.removeFromFeed(gameId);
            this._renderMyGames();
        });
    }
}

// Запуск
const app = new App();
