export class UIRenderer {

    constructor() {
        // Страницы
        this.welcomePage = document.getElementById('welcome-page');
        this.mainPage = document.getElementById('main-page');
        this.profilePage = document.getElementById('profile-page');

        // Приветствие
        this.nameInput = document.getElementById('name-input');
        this.startBtn = document.getElementById('start-btn');
        this.greeting = document.getElementById('greeting');
        this.profileGreeting = document.getElementById('profile-greeting');

        // Навигация
        this.logoLink = document.getElementById('logo-link');
        this.logoLinkProfile = document.getElementById('logo-link-profile');
        this.profileBtn = document.getElementById('profile-btn');
        this.backBtn = document.getElementById('back-btn');

        // Поиск
        this.searchInput = document.getElementById('search-input');
        this.searchBtn = document.getElementById('search-btn');
        this.searchResultsGrid = document.getElementById('search-results-grid');

        // Лента
        this.feedList = document.getElementById('feed-list');

        // Профиль
        this.myGamesList = document.getElementById('my-games-list');

        // Модальное окно
        this.modalOverlay = document.getElementById('modal-overlay');
        this.modalClose = document.getElementById('modal-close');
        this.modalImg = document.getElementById('modal-img');
        this.modalTitle = document.getElementById('modal-title');
        this.modalInfo = document.getElementById('modal-info');
        this.reviewForm = document.getElementById('review-form');
        this.scoreButtons = document.getElementById('score-buttons');
        this.reviewText = document.getElementById('review-text');
        this.saveReviewBtn = document.getElementById('save-review-btn');

        this._buildScoreButtons();
        this.selectedScore = null;
    }

    // Построить кнопки оценки 1-10
    _buildScoreButtons() {
        this.scoreButtons.innerHTML = '';
        for (let i = 1; i <= 10; i++) {
            const btn = document.createElement('button');
            btn.className = 'score-btn';
            btn.textContent = i;
            btn.dataset.score = i;
            btn.addEventListener('click', () => this._selectScore(i));
            this.scoreButtons.appendChild(btn);
        }
    }

    // Выбрать оценку
    _selectScore(score) {
        this.selectedScore = score;
        const buttons = this.scoreButtons.querySelectorAll('.score-btn');
        buttons.forEach(btn => {
            btn.classList.toggle('selected', parseInt(btn.dataset.score) === score);
        });
    }

    // Установить оценку программно (при редактировании)
    setScore(score) {
        if (score) this._selectScore(score);
    }

    // Сбросить форму рецензии
    resetReviewForm() {
        this.selectedScore = null;
        this.reviewText.value = '';
        const buttons = this.scoreButtons.querySelectorAll('.score-btn');
        buttons.forEach(btn => btn.classList.remove('selected'));
    }

    // Переключение страниц

    showMainPage(username) {
        this.welcomePage.classList.add('hidden');
        this.profilePage.classList.add('hidden');
        this.mainPage.classList.remove('hidden');
        this.greeting.textContent = `Привет, ${username}!`;
    }

    showWelcomePage() {
        this.mainPage.classList.add('hidden');
        this.profilePage.classList.add('hidden');
        this.welcomePage.classList.remove('hidden');
        this.nameInput.value = '';
        this.searchResultsGrid.innerHTML = '';
        this.feedList.innerHTML = '<p class="hint">Пока никто не написал рецензий</p>';
    }

    showProfilePage(username) {
        this.mainPage.classList.add('hidden');
        this.profilePage.classList.remove('hidden');
        this.profileGreeting.textContent = username;
    }

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Поиск

    showSearchLoading() {
        this.searchResultsGrid.innerHTML = '<p class="loading">Ищем...</p>';
    }

    showSearchError(message) {
        this.searchResultsGrid.innerHTML = `<p class="hint">${message}</p>`;
    }

    renderSearchResults(games) {
        this.searchResultsGrid.innerHTML = '';

        if (games.length === 0) {
            this.searchResultsGrid.innerHTML = '<p class="hint">Ничего не найдено</p>';
            return;
        }

        games.forEach(game => {
            const card = this._createGameCard(game);
            this.searchResultsGrid.appendChild(card);
        });
    }

    // Создать карточку игры
    _createGameCard(game) {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.dataset.id = game.id;

        const img = document.createElement('img');
        img.src = game.background_image || '';
        img.alt = game.name;
        img.loading = 'lazy';

        const body = document.createElement('div');
        body.className = 'card-body';

        const title = document.createElement('div');
        title.className = 'card-title';
        title.textContent = game.name;

        const rating = document.createElement('div');
        rating.className = 'card-rating';
        rating.textContent = game.rating ? `★ ${game.rating}` : '';

        const meta = document.createElement('div');
        meta.className = 'card-meta';
        if (game.genres && game.genres.length > 0) {
            meta.textContent = game.genres.slice(0, 2).map(g => g.name).join(', ');
        }

        body.appendChild(title);
        body.appendChild(rating);
        body.appendChild(meta);
        card.appendChild(img);
        card.appendChild(body);

        return card;
    }

    // Лента рецензий

    renderFeed(feedItems) {
        this.feedList.innerHTML = '';

        if (feedItems.length === 0) {
            this.feedList.innerHTML = '<p class="hint">Пока никто не написал рецензий</p>';
            return;
        }

        feedItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'review-card';

            const img = document.createElement('img');
            img.src = item.gameImage || '';
            img.alt = item.gameName;

            const content = document.createElement('div');
            content.className = 'review-content';

            const header = document.createElement('div');
            header.className = 'review-header';

            const gameName = document.createElement('div');
            gameName.className = 'review-game-name';
            gameName.textContent = item.gameName;

            const score = document.createElement('div');
            score.className = 'review-score';
            score.textContent = `${item.score}/10`;

            header.appendChild(gameName);
            header.appendChild(score);

            const reviewText = document.createElement('div');
            reviewText.className = 'review-text';
            reviewText.textContent = item.review || 'Без текста';

            const author = document.createElement('div');
            author.className = 'review-author';
            author.innerHTML = `<strong>${item.username}</strong> · ${item.date}`;

            content.appendChild(header);
            content.appendChild(reviewText);
            content.appendChild(author);

            card.appendChild(img);
            card.appendChild(content);
            this.feedList.appendChild(card);
        });
    }

    // Профиль

    renderMyGames(games, onRemove) {
        this.myGamesList.innerHTML = '';

        if (games.length === 0) {
            this.myGamesList.innerHTML = '<p class="hint">Вы ещё не добавили ни одной игры</p>';
            return;
        }

        games.forEach(game => {
            const card = document.createElement('div');
            card.className = 'my-game-card';

            const img = document.createElement('img');
            img.src = game.background_image || '';
            img.alt = game.name;

            const info = document.createElement('div');
            info.className = 'my-game-info';

            const name = document.createElement('div');
            name.className = 'my-game-name';
            name.textContent = game.name;

            const scoreEl = document.createElement('div');
            scoreEl.className = 'my-game-score';
            scoreEl.textContent = `Оценка: ${game.score}/10`;

            const reviewEl = document.createElement('div');
            reviewEl.className = 'my-game-review';
            reviewEl.textContent = game.review || 'Без рецензии';

            info.appendChild(name);
            info.appendChild(scoreEl);
            info.appendChild(reviewEl);

            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-btn';
            removeBtn.textContent = 'Удалить';
            removeBtn.addEventListener('click', () => onRemove(game.id));

            card.appendChild(img);
            card.appendChild(info);
            card.appendChild(removeBtn);
            this.myGamesList.appendChild(card);
        });
    }

    // Модальное окно

    openModal(game, details, existingReview) {
        this.modalOverlay.classList.remove('hidden');
        this.modalImg.src = game.background_image || '';
        this.modalTitle.textContent = game.name;

        const genres = game.genres
            ? game.genres.map(g => g.name).join(', ')
            : 'нет данных';

        const platforms = details && details.platforms
            ? details.platforms.slice(0, 4).map(p => p.platform.name).join(', ')
            : 'нет данных';

        const description = details && details.description_raw
            ? details.description_raw.slice(0, 350) + '...'
            : 'Загружаем описание...';

        this.modalInfo.innerHTML = `
            <div><strong>Рейтинг RAWG:</strong> ★ ${game.rating || 'нет данных'}</div>
            <div><strong>Дата выхода:</strong> ${game.released || 'неизвестно'}</div>
            <div><strong>Жанры:</strong> ${genres}</div>
            <div><strong>Платформы:</strong> ${platforms}</div>
            <div><strong>Описание:</strong> ${description}</div>
        `;

        // заполняем форму рецензии если уже есть
        this.resetReviewForm();
        if (existingReview) {
            this.setScore(existingReview.score);
            this.reviewText.value = existingReview.review || '';
            this.saveReviewBtn.textContent = 'Обновить рецензию';
        } else {
            this.saveReviewBtn.textContent = 'Сохранить в избранное';
        }
    }

    closeModal() {
        this.modalOverlay.classList.add('hidden');
        this.resetReviewForm();
    }
}
