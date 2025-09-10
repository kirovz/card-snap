/* Сделать клон Marvel Snap даже в упрощённом виде — 
отличное упражнение для понимания ООП в JavaScript.
Я предложу базовую архитектуру, которая позволит тебе тренироваться:
у нас будут классы для карт, игроков, колоды и игрового поля.
Логика будет модульная, чтобы можно было легко расширять. */

// Логическая цепочка
// Карточка = сущность с характеристиками (название, сила, стоимость, способности).
// Игрок = имеет руку, колоду и зону на поле.
// Поле = содержит слоты, куда можно класть карты.
// Игра = управляет раундами, правилами и победой.

class Card {
    constructor(name, cost, power, archetype = [], ability = null) {
        this.name = name;
        this.cost = cost;
        this.power = power;
        this.archetype = archetype;
        this.ability = ability; // { type: "calculatePower", apply: function(...) {...} }
    }
}


class Player {
    constructor(name) {
        this.name = name;
        this.hand = [];
        this.deck = [];
        this.field = [new Location(), new Location(), new Location()];
        this.energy = 1;
    }

    playCard(cardIndex, locationIndex, game) {
        if (cardIndex < this.hand.length && locationIndex >= 0 && locationIndex < this.field.length) {
            const card = this.hand[cardIndex];
            if (card && card.cost <= this.energy) {
                this.energy -= card.cost;
                this.hand.splice(cardIndex, 1);
                this.field[locationIndex].addCard(card, this, game);
            }
        }
    }
}

class Game {
    constructor(player1, player2) {
        this.players = [player1, player2];
        this.turn = 1;
        this.maxTurns = 6;
    }

    start() {
        console.log("Game started between");
        this.players.forEach(player => {
            for (let i = 0; i < 3; i++) player.drawCard();

        });
    }

    drawCard() {
        if (this.deck.length > 0) {
            const card = this.deck.shift(); // достаём верхнюю карту
            this.hand.push(card);
        }
    }

    getLocationPower(locationIndex, game) {
        return this.field[locationIndex].calculatePower(this, game);
    }

    nextTurn() {
        this.turn++;
        this.players.forEach(player => player.energy = Math.min(this.turn, 6));
        this.players.forEach(player => player.drawCard());
        if (this.turn > this.maxTurns) {
            this.endGame();
        }
    }

    endGame() {
        let score1 = 0;
        let score2 = 0;

        [0, 1, 2].forEach(loc => {
            // при финальном подсчёте:
            const p1Power = this.players[0].field[loc].calculatePower(this.players[0], this);
            const p2Power = this.players[1].field[loc].calculatePower(this.players[1], this);


            if (p1Power > p2Power) score1++;
            else if (p2Power > p1Power) score2++;

            console.log(`Location ${loc + 1}: ${this.players[0].name} Power = ${p1Power}, ${this.players[1].name} Power = ${p2Power}`);
        });

        if (score1 > score2) {
            console.log(`${this.players[0].name} wins!`);
        } else if (score2 > score1) {
            console.log(`${this.players[1].name} wins!`);
        } else {
            console.log("It's a tie!");
        }

        console.log("Game over!");
    }
}

class Location {
    constructor() {
        this.cards = new Map(); // ключ — игрок, значение — массив карт
    }

    addCard(card, player, game) {
        if (!this.cards.has(player)) {
            this.cards.set(player, []);
        }

        const playerCards = this.cards.get(player);
        if (playerCards.length >= 4) {
            console.log(`${player.name} не может положить больше 4 карт в эту локацию!`);
            return;
        }

        playerCards.push(card);
    }

    calculatePower(player, game) {
        const playerCards = this.cards.get(player) || [];

        let power = playerCards.reduce((sum, card) => sum + card.power, 0);

        playerCards.forEach(card => {
            if (card.ability && card.ability.type === "calculatePower") {
                power = card.ability.apply(power, playerCards, player, game);
            }
        });

        return power;
    }
}



const allCards = [
    new Card("Iron Man", 5, 0, ["ongoing"], {
        type: "calculatePower",
        apply: (currentPower) => currentPower * 2
    }),
    new Card("Ant Man", 1, 2, ["ongoing"], {
        type: "calculatePower",
        apply: (currentPower, cards) => {
            if (cards.length >= 4) {
                return currentPower + 4; // максимум +4
            }
            return currentPower + cards.length;
        }
    })
];


const player1 = new Player("Железный человек Славек");
const player2 = new Player("Капитан америка Димба");

player1.deck = [
    new Card("Человек-паук", 1, 2),
    new Card("Халк", 3, 5),
    new Card("Тор", 4, 7),
];
player2.deck = [
    new Card("Черная вдова", 1, 1),
    new Card("Доктор Стрэндж", 3, 4),
    new Card("Капитан Марвел", 4, 6),
];

const game = new Game(player1, player2);
game.start();

player1.playCard(0, 0); // Железный человек Славек играет Человека-паука в локацию 0
player2.playCard(0, 1); // Капитан америка Димба играет Черную вдову в локацию 1

game.nextTurn();