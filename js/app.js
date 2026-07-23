const app = {
    init() {
        this.bindEvents();
        UI.renderPlayerList();
    },

    bindEvents() {
        // Lobby
        document.getElementById('btn-add-player').addEventListener('click', () => this.addPlayer());
        const input = document.getElementById('inp-player-name');
        input.addEventListener('keypress', (e) => { if (e.key === 'Enter') this.addPlayer(); });
        document.getElementById('btn-start-game').addEventListener('click', () => this.startGame());

        // Pass and Play
        document.getElementById('btn-reveal-role').addEventListener('click', () => this.revealRole());
        document.getElementById('btn-hide-role').addEventListener('click', () => this.nextPassAndPlay());

        // Clue Phase
        document.getElementById('btn-go-to-voting').addEventListener('click', () => this.startVoting());

        // Resolution
        document.getElementById('btn-res-continue').addEventListener('click', () => this.handleResolutionContinue());
        document.getElementById('btn-next-match').addEventListener('click', () => this.goToCategory());
    },

    addPlayer() {
        const inp = document.getElementById('inp-player-name');
        const name = inp.value.trim();
        if (name) {
            GameState.addPlayer(name);
            inp.value = '';
            UI.renderPlayerList();
        }
    },

    removePlayer(id) {
        GameState.removePlayer(id);
        UI.renderPlayerList();
    },

    startGame() {
        if (GameState.players.length < 3) return;
        GameState.config.pointsToWin = parseInt(document.getElementById('inp-points').value) || 10;
        GameState.config.useHints = document.getElementById('inp-hints').checked;
        this.goToCategory();
    },

    goToCategory() {
        GameState.current.phase = 'CATEGORY_SELECTION';
        UI.renderCategories();
        UI.showScreen('screen-category');
    },

    selectCategory(categoryName) {
        GameState.current.category_name = categoryName;
        const words = GameData.categories[categoryName];
        GameState.current.secretWord = words[Math.floor(Math.random() * words.length)];

        this.assignRoles();
        GameState.resetForRound();
        GameState.updateCount();

        GameState.current.phase = 'PASS_AND_PLAY';
        this.passAndPlayQueue = [...GameState.players];
        UI.showScreen('screen-passplay');
        this.nextPassAndPlay();
    },

    assignRoles() {
        const total = GameState.players.length;
        let impostorCount = 1;
        if (total >= 6 && total <= 8) impostorCount = 2;
        else if (total >= 9) impostorCount = 3;

        let shuffled = [...GameState.players].sort(() => 0.5 - Math.random());
        shuffled.forEach((p, idx) => { p.role = (idx < impostorCount) ? 'IMPOSTOR' : 'CIVILIAN'; });
    },

    nextPassAndPlay() {
        if (this.passAndPlayQueue.length === 0) {
            this.startCluePhase();
            return;
        }
        this.currentPlayer = this.passAndPlayQueue.shift();
        UI.renderPassAndPlaySafe(this.currentPlayer.name);
    },

    revealRole() {
        this.currentPlayer.hasSeenRole = true;
        UI.renderPassAndPlayReveal(this.currentPlayer);
    },

    startCluePhase() {
        GameState.current.phase = 'CLUE_PHASE';
        UI.renderCluePhase();
        UI.showScreen('screen-clues');
    },

    startVoting() {
        GameState.current.phase = 'VOTING';
        UI.renderVoting();
        UI.showScreen('screen-voting');
    },

    votePlayer(playerId) {
        const accused = GameState.players.find(p => p.id === playerId);
        if (!accused) return;

        accused.isEliminated = true;
        GameState.updateCount();
        GameState.current.phase = 'RESOLUTION';

        UI.showScreen('screen-resolution');
        UI.renderResolution(accused);
    },

    handleResolutionContinue() {
        if (GameState.current.lastChanceMode) {
            // In last chance mode, this button won't be shown natively, but handled by card click
            return;
        }

        const impVict = GameState.current.aliveImpostorsCount >= GameState.current.aliveCitizensCount;
        const noImp = GameState.current.aliveImpostorsCount === 0;

        if (impVict || noImp) {
            // Points distribution
            GameState.players.forEach(p => {
                if (impVict && p.role === 'IMPOSTOR') {
                    p.score += !p.isEliminated ? 3 : 1;
                } else if (noImp && p.role === 'CIVILIAN') {
                    p.score += !p.isEliminated ? 3 : 1;
                }
            });
            UI.renderScoreboard();
            UI.showScreen('screen-scoreboard');
        } else {
            // Returns to clue phase
            this.startCluePhase();
        }
    },

    guessWord(wordGuess) {
        // Resultado B1 o B2
        GameState.current.lastChanceMode = false;
        const isCorrect = wordGuess === GameState.current.secretWord.word;

        if (isCorrect) {
            // Victoria impostora especial
            GameState.players.forEach(p => {
                if (p.id === this.lastAccusedImpostor.id) p.score += 3;
            });
            alert('¡El impostor adivinó la palabra! Victoria espectacular.');
        } else {
            // Victoria ciudadana
            GameState.players.forEach(p => {
                if (p.role === 'CIVILIAN') p.score += (!p.isEliminated ? 3 : 1);
            });
            alert('¡El impostor se equivocó! Los ciudadanos ganan.');
        }
        UI.renderScoreboard();
        UI.showScreen('screen-scoreboard');
    }
};

window.app = app;
document.addEventListener('DOMContentLoaded', () => app.init());
