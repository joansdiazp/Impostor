const GameState = {
    // Configuración global (GameConfig)
    config: {
        pointsToWin: 10,
        useHints: true
    },

    // Jugadores participantes
    players: [], // { id, name, score, role, isEliminated, hasSeenRole }

    // Estado del juego en curso
    current: {
        category_name: null,
        secretWord: null, // { word, hint }
        aliveCitizensCount: 0,
        aliveImpostorsCount: 0,
        phase: 'LOBBY' // 'LOBBY', 'CATEGORY_SELECTION', 'PASS_AND_PLAY', 'CLUE_PHASE', 'VOTING', 'RESOLUTION', 'SCOREBOARD'
    },

    // Helpers de estado
    addPlayer: function (name) {
        this.players.push({
            id: "p_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
            name: name,
            score: 0,
            role: null,
            isEliminated: false,
            hasSeenRole: false
        });
    },

    removePlayer: function (id) {
        this.players = this.players.filter(p => p.id !== id);
    },

    getVivos: function () {
        return this.players.filter(p => !p.isEliminated);
    },

    resetForRound: function () {
        this.players.forEach(p => {
            p.isEliminated = false;
            p.hasSeenRole = false;
        });
    },

    updateCount: function () {
        this.current.aliveCitizensCount = this.players.filter(p => !p.isEliminated && p.role === 'CIVILIAN').length;
        this.current.aliveImpostorsCount = this.players.filter(p => !p.isEliminated && p.role === 'IMPOSTOR').length;
    }
};

window.GameState = GameState;
