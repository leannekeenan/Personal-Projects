let body = document.querySelector('body')
//game deck 
let deck = document.getElementById('deck');
//game river
let river = document.getElementById('river');
//river cards
let card1 = document.getElementById('card1');
let card2 = document.getElementById('card2');
let card3 = document.getElementById('card3');

//deck image element
let backOfCard = '/100devs/Dungeon Forge/assets/images/cards/deck.png';
//card image elements
let rightPath = '/100devs/Dungeon Forge/assets/images/cards/Right Path.png';
let deadEnd = '/100devs/Dungeon Forge/assets/images/cards/Dead End.png';
let trap = '/100devs/Dungeon Forge/assets/images/cards/Trap.png';
let monster = '/100devs/Dungeon Forge/assets/images/cards/Monster.png';
let treasure = '/100devs/Dungeon Forge/assets/images/cards/Treasure.png';
//card array
let cards = [rightPath, deadEnd, trap, monster, treasure];

//event handler for randomizing the cards in the deck
deck.addEventListener('click', randomize);

//function for the event handler to randomize the cards in the deck
function randomize() {



    let randomCards = [];
    for (let i = 0; i < 3; i++) {
        let randomIndex = Math.random() * 100; // Generate a random number between 0 and 100

        let randomCard;
        if (randomIndex < 5) { // 5% chance for treasure
            randomCard = treasure;
        } else {
            randomCard = cards[Math.floor(Math.random() * (cards.length - 1))]; // Randomly select other card types
        }

        randomCards.push(randomCard)
    }

    card1.innerHTML = `<img src="${backOfCard}" data-face="${randomCards[0]}" />`;
    card2.innerHTML = `<img src="${backOfCard}" data-face="${randomCards[1]}" />`;
    card3.innerHTML = `<img src="${backOfCard}" data-face="${randomCards[2]}" />`;

    card1.firstChild.addEventListener('click', toggleCardFace);
    card2.firstChild.addEventListener('click', toggleCardFace);
    card3.firstChild.addEventListener('click', toggleCardFace);
}

function toggleCardFace(event) {
    let card = event.target;
    let backOfCardSrc = card.dataset.face;
    if (card.src.includes(backOfCardSrc)) {
        card.src = backOfCard;
    } else {
        card.src = backOfCardSrc;
    }
}

randomize(); // Initialize the game when the page loads

