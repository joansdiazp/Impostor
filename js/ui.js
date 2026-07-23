const UI = {
    screens: ['screen-lobby', 'screen-category', 'screen-passplay', 'screen-clues', 'screen-voting', 'screen-resolution', 'screen-scoreboard'],

    showScreen(screenId) {
        this.screens.forEach(id => { document.getElementById(id).classList.remove('active'); });
        document.getElementById(screenId).classList.add('active');
    },

    renderPlayerList() {
        const list = document.getElementById('player-list');
        list.innerHTML = '';
        GameState.players.forEach(p => {
            const li = document.createElement('li');
            li.className = 'player-item';
            li.innerHTML = `<span>${p.name}</span> <button class="btn-delete" onclick="app.removePlayer('${p.id}')">✕</button>`;
            list.appendChild(li);
        });

        const btnStart = document.getElementById('btn-start-game');
        const missing = 3 - GameState.players.length;
        btnStart.disabled = missing > 0;
        btnStart.innerText = missing > 0 ? `Faltan ${missing} jugadores` : 'Comenzar Partida';
    },

    renderCategories() {
        const grid = document.getElementById('category-grid');
        grid.innerHTML = '';
        const categoryKeys = Object.keys(GameData.categories);

        categoryKeys.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-category btn-accent';
            btn.innerText = cat;
            btn.onclick = () => app.selectCategory(cat);
            grid.appendChild(btn);
        });

        const btnRandom = document.createElement('button');
        btnRandom.className = 'btn btn-category';
        btnRandom.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        btnRandom.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.5)';
        btnRandom.innerText = '🎲 Aleatoria';
        btnRandom.onclick = () => {
            const randomCat = categoryKeys[Math.floor(Math.random() * categoryKeys.length)];
            app.selectCategory(randomCat);
        };
        grid.appendChild(btnRandom);
    },

    renderPassAndPlaySafe(playerName) {
        document.getElementById('pass-safe-view').style.display = 'block';
        document.getElementById('pass-reveal-view').style.display = 'none';
        document.getElementById('pp-name').innerText = playerName;
        document.getElementById('pp-name-btn').innerText = playerName;
    },

    renderPassAndPlayReveal(player) {
        document.getElementById('pass-safe-view').style.display = 'none';
        document.getElementById('pass-reveal-view').style.display = 'block';
        const title = document.getElementById('pp-role-title');
        const content = document.getElementById('pp-role-content');

        if (player.role === 'CIVILIAN') {
            title.innerHTML = `Eres un <span class="civilian-text">Ciudadano</span>`;
            content.innerHTML = `<p>La categoría es: <strong>${GameState.current.category_name}</strong></p><p>La palabra secreta es:</p><h1 style="font-size:2.5rem; margin:10px 0;">${GameState.current.secretWord.word}</h1>`;
        } else {
            title.innerHTML = `Eres un <span class="impostor-text">Impostor</span>`;
            let hintMsg = GameState.config.useHints ? `<p>La pista de la palabra es:<br><strong style="font-size:1.8rem; color:var(--primary-color)">${GameState.current.secretWord.hint}</strong></p>` : `<p>¡Disimula y descubre la palabra!</p>`;
            content.innerHTML = `<p style="margin-bottom:15px;">Tu misión es pasar desapercibido.</p>${hintMsg}`;
        }
    },

    renderCluePhase() {
        const vivos = GameState.getVivos();
        const shuffled = [...vivos].sort(() => 0.5 - Math.random());
        const list = document.getElementById('clue-turn-list');
        list.innerHTML = '';
        shuffled.forEach((p, idx) => {
            const li = document.createElement('li');
            li.className = 'clue-item';
            li.innerHTML = `<strong>${idx + 1}.</strong> <span>${p.name}</span>`;
            list.appendChild(li);
        });
    },

    renderVoting() {
        const grid = document.getElementById('voting-grid');
        grid.innerHTML = '';
        const vivos = GameState.getVivos();
        vivos.forEach(p => {
            const btn = document.createElement('button');
            btn.className = 'btn';
            btn.innerText = `Acusar a ${p.name}`;
            btn.onclick = () => app.votePlayer(p.id);
            grid.appendChild(btn);
        });
    },

    renderResolution(accused) {
        const resView = document.getElementById('resolution-view');
        const lastChanceView = document.getElementById('last-chance-view');
        const title = document.getElementById('res-title');
        const message = document.getElementById('res-message');
        const btnContinue = document.getElementById('btn-res-continue');

        GameState.current.lastChanceMode = false;
        resView.style.display = 'block';
        lastChanceView.style.display = 'none';

        if (accused.role === 'CIVILIAN') {
            title.innerHTML = `¡Se equivocaron!`;
            message.innerHTML = `<span class="highlight">${accused.name}</span> era un ciudadano.`;
            const impVict = GameState.current.aliveImpostorsCount >= GameState.current.aliveCitizensCount;
            if (impVict) {
                message.innerHTML += `<br><br><span class="impostor-text">¡Los impostores han tomado el control y ganan!</span>`;
            }
        } else {
            title.innerHTML = `¡Atraparon a un Impostor!`;
            message.innerHTML = `<span class="highlight">${accused.name}</span> era un Impostor.`;
            app.lastAccusedImpostor = accused;

            if (GameState.current.aliveImpostorsCount === 0) {
                // ULTIMA OPORTUNIDAD
                GameState.current.lastChanceMode = true;
                resView.style.display = 'none';
                lastChanceView.style.display = 'block';
                this.renderLastChance();
            } else {
                message.innerHTML += `<br><br>Pero aún quedan impostores...`;
            }
        }
    },

    renderLastChance() {
        const grid = document.getElementById('last-chance-grid');
        grid.innerHTML = '';
        const words = GameData.categories[GameState.current.category_name];
        words.forEach(w => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-accent';
            btn.innerText = w.word;
            btn.onclick = () => app.guessWord(w.word);
            grid.appendChild(btn);
        });
    },

    renderScoreboard() {
        const list = document.getElementById('scoreboard-list');
        list.innerHTML = '';
        const sorted = [...GameState.players].sort((a, b) => b.score - a.score);
        sorted.forEach(p => {
            const li = document.createElement('li');
            li.className = 'score-item';
            li.innerHTML = `<span>${p.name} <br><small style="opacity:0.6">${p.role}</small></span> <h2 style="margin:0">${p.score} pts</h2>`;
            list.appendChild(li);
        });

        const topScore = sorted[0]?.score || 0;
        const btnNext = document.getElementById('btn-next-match');
        if (topScore >= GameState.config.pointsToWin) {
            btnNext.innerText = 'Fin del Juego (Volver al Lobby)';
            btnNext.onclick = () => {
                GameState.players = [];
                UI.renderPlayerList();
                UI.showScreen('screen-lobby');
            };
        } else {
            btnNext.innerText = 'Siguiente Partida';
            btnNext.onclick = () => app.goToCategory();
        }
    }
};

window.UI = UI;
