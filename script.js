const symbols = [
  "🍎", "🚀", "🐱", "⚽",
  "🎮", "🌟", "🍕", "🎵"
]

let cards = [...symbols, ...symbols] //

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]]
    }

    return array
}

// state permainan
let firstCard = null
let secondCard = null
let lockBoard = false

let moves = 0
let matchedPairs = 0

let flipTimeout

// mengambil elemen dari html
const main = document.querySelector('.game')
const dialog = document.querySelector('.dialog-container')
const board = document.querySelector('#board-game')
const movesDisplay = document.querySelector('#moves')
const pairsDisplay = document.querySelector('#pairs')
const message = document.querySelector('#message')
const inputUsrnm = document.getElementById('username')
const btnMulai = document.getElementById('btnSubmit')
const leaderboardList = document.getElementById('leaderboard-list')

const LEADERBOARD_KEY = 'memory-card'
const MAX_LEADERBOARD = 10

let currentPlayer = ""

btnMulai.addEventListener('click', () => {
    currentPlayer = inputUsrnm.value.trim();
    main.classList.remove('hidden')
    dialog.classList.add('hidden')
    normalizeName()
})

// normalisasi nama siswa
function normalizeName() {
    return currentPlayer.trim().replace(/\s+/g, " ").toLowerCase()
}

function createCards() {
    board.innerHTML = ""
    shuffle(cards)
    cards.forEach((symbol) => {
        const card = document.createElement('button')

        card.className = "card"
        card.textContent = "?"
        card.dataset.symbol = symbol
        
        card.addEventListener("click", () => {
            flipCard(card)
        })

        board.appendChild(card)
    })
}

function flipCard(card) {
    if (lockBoard) return
    if (card == firstCard) return
    if (card.classList.contains("matched")) return

    card.textContent = card.dataset.symbol
    card.classList.add("flipped")
    
    if (firstCard === null) {
        firstCard = card
        return
    }

    secondCard = card
    moves++
    movesDisplay.textContent = moves

    checkMatch()
}

function checkMatch() {
    const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol

    if (isMatch) {
        firstCard.classList.add("matched")
        secondCard.classList.add("matched")

        matchedPairs++
        pairsDisplay.textContent = matchedPairs

        resetTurn()

        if (matchedPairs === symbols.length) {
            message.textContent = `Selamat! Kamu menang dalam ${moves} langkah`
        }
    } else {
        lockBoard = true

        flipTimeout = setTimeout(() => {
            firstCard.textContent = "?"
            secondCard.textContent = "?"

            firstCard.classList.remove("flipped")
            secondCard.classList.remove("flipped")

            resetTurn()
        }, 800)
    }
}

function resetTurn() {
    clearTimeout(flipTimeout)
    firstCard = null
    secondCard = null
    lockBoard = false
}

function restartGame() {
    cards = [...symbols, ...symbols]

    firstCard = null
    secondCard = null
    lockBoard = false
    moves = 0
    matchedPairs = 0

    movesDisplay.textContent = "0"
    pairsDisplay.textContent = "0"
    message.textContent = ""

    createCards()
}

inputUsrnm.addEventListener('input', () => {
    btnMulai.disabled = inputUsrnm.value.trim().length < 3;
});

document.querySelector("#btnRestart").addEventListener('click', restartGame)

restartGame()
