// data permainann
const symbols = [
  "🍎", "🚀", "🐱", "⚽",
  "🎮", "🌟", "🍕", "🎵"
]

let cards = [...symbols, ...symbols] //

// state permainan
let firstCard = null
let secondCard = null
let lockBoard = false
let gameFinished = false
let moves = 0
let matchedPairs = 0
let mismatchTimeout = null
let currentPlayer = ""

// DOM element
// mengambil elemen permainan dari html
const board = document.querySelector('#board-game')
const movesDisplay = document.querySelector('#moves')
const pairsDisplay = document.querySelector('#pairs')
const message = document.querySelector('#message')

// elemen dialog
const dialog = document.querySelector('.dialog-container')
const inputUsername = document.querySelector('#username')
const btnSubmit = document.querySelector('#btnSubmit')

// container gamenya
const main = document.querySelector('.game')

// elemen lain
const btnRestart = document.querySelector("#btnRestart")
const leaderboardList = document.querySelector('#leaderboard-list')

// config buat leaderboard
const LEADERBOARD_KEY = 'memory-card'
const MAX_LEADERBOARD = 10

// penanganan untuk input dan dialog
// mengaktifkan tombol jika input username valid
inputUsername.addEventListener('input', () => {
    const username = inputUsername.value.trim()
    btnSubmit.disabled = username.length < 3
})

// memulai permainan setelah username dikirim
btnSubmit.addEventListener('click', () => {
    const username = inputUsername.value.trim()

    if (username.length < 3) {
        alert('Nama lu pendek amat. Minimal 3 huruf bos!')
        return
    }

    currentPlayer = username
    dialog.classList.add('hidden')
    main.classList.remove('hidden')

    restartGame()
})

// fungsi pengacakan menggunakan algoritma fisher-yates
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

// fungsi untuk membuat kartu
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

// funsgi untuk membalik kartu
function flipCard(card) {
    if (lockBoard || gameFinished) return
    if (card === firstCard) return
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

// funsgi untuk mengecek kecocokan antara kartu
function checkMatch() {
    const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol

    if (isMatch) {
        firstCard.classList.add("matched")
        secondCard.classList.add("matched")

        matchedPairs++
        pairsDisplay.textContent = matchedPairs

        resetTurn()

        // mengecek apakah seluruh pasangan sudah ditemukan
        if (matchedPairs === symbols.length) {
            gameFinished = true
            message.textContent = `Selamat! Kamu menang dalam ${moves} langkah`

            // menyimpan skor pemain
            saveScore(currentPlayer, moves)

            // memperbarui tampilan leaderboard
            renderLeaderboard()
        }
    } else {
        lockBoard = true

        mismatchTimeout = setTimeout(() => {
            firstCard.textContent = "?"
            secondCard.textContent = "?"

            firstCard.classList.remove("flipped")
            secondCard.classList.remove("flipped")

            resetTurn()

            mismatchTimeout = null
        }, 800)
    }
}

// fungsi untuk mereset kartu
function resetTurn() {
    firstCard = null
    secondCard = null
    
    lockBoard = false
}

// funsgi untuk memulai/memulai ulang game
function restartGame() {
    // mengecek apakah timeout sebelumnya masih jalan, jika iya bersihin dulu
    if (mismatchTimeout !== null) {
        clearTimeout(mismatchTimeout)
        mismatchTimeout = null
    }

    // mengembalikan state permainan
    cards = [...symbols, ...symbols]

    firstCard = null
    secondCard = null
    lockBoard = false
    gameFinished = false
    moves = 0
    matchedPairs = 0

    // memperbarui tampilan
    movesDisplay.textContent = "0"
    pairsDisplay.textContent = "0"
    message.textContent = ""

    // membuat kartu kembali
    createCards()
}

// normalisasi nama pemain
function normalizeName(name) {
    return name.trim().replace(/\s+/g, " ").toLowerCase()
}

// fungsi untuk mendapat leaderboard dari localstorage
function getLeaderboard() {
    try {
        const data = localStorage.getItem(LEADERBOARD_KEY)

        if (data === null) {
            return []
        }

        const leaderboard = JSON.parse(data)

        if(!Array.isArray(leaderboard)) {
            return []
        }

        return leaderboard.filter(player => {
            return (
                typeof player.name === "string" &&
                typeof player.moves === "number" &&
                Number.isFinite(player.moves) && 
                player.moves > 0 &&
                typeof player.completedAt === "number" && 
                Number.isFinite(player.completedAt)
            );
        });
    } catch (error) {
        console.error("Gagal mengambil leaderboard:", error)
        return []
    }
}

// fungsi untuk menyimpan score dan memasukkan ke localstorage
function saveScore(name, moves) {
    const leaderboard = getLeaderboard()

    const newScore = {
        name: name,
        moves: moves,
        completedAt: Date.now()
    }

    // mencari pemain yang sudah pernah bermain
    const playerIndex = leaderboard.findIndex(player => {
        return normalizeName(player.name) === normalizeName(name)
    })

    if (playerIndex === -1) {
        // kalo ga ditemun(indexnya -1), tambahin ke leaderboard. die pemain baru
        leaderboard.push(newScore)
    } else {
        // selain itu, berarti pemain lama die
        const oldScore = leaderboard[playerIndex]

        // dicek apakah moves nya lebih sedikit, kalo iya data di leaderboard di update
        if (moves < oldScore.moves) {
            leaderboard[playerIndex] = {
                ...oldScore,
                moves: moves,
                completedAt: newScore.completedAt
            }
        }
    }

    try {
        // masukkin data/score yang tadi ke local
        const data = JSON.stringify(leaderboard)
        localStorage.setItem(LEADERBOARD_KEY, data)
        return true
    } catch (error) {
        console.error("Gagal menyimpan leaderboard:", error)
        alert("Skor gagal disimpan hehe")
        return false
    }
}

// fungsi untuk mengurutkan data di leaderboard
function sortLeaderboard(leaderboard) {
    return [...leaderboard].sort((a, b) => {
        // prioritas pertamanya moves paling sedikit
        if (a.moves !== b.moves) {
            return a.moves - b.moves
        }

        // prioritas keduanya yang nyelesain duluan
        return a.completedAt - b.completedAt
    })
}

// fungsi untuk merender/menampilkan leaderboard
function renderLeaderboard() {
    const leaderboard = getLeaderboard()
    const sortedLeaderboard = sortLeaderboard(leaderboard)
    const viewPlayers = sortedLeaderboard.slice(0, MAX_LEADERBOARD)

    // membersihkan tampilan sebelumnya
    leaderboardList.innerHTML = ""

    if (viewPlayers.length === 0) {
        const emptyMessage = document.createElement('li')
        emptyMessage.textContent = "Belum ada skor"

        leaderboardList.appendChild(emptyMessage)
        return
    }

    viewPlayers.forEach((player, index) => {
        const listItem = document.createElement('li')

        const playerRank = document.createElement('strong')
        playerRank.textContent = `#${index + 1}`

        const playerName = document.createElement('span')
        playerName.textContent = player.name

        const playerMoves = document.createElement('span')
        playerMoves.textContent = `${player.moves} langkah`

        listItem.appendChild(playerRank)
        listItem.appendChild(playerName)
        listItem.appendChild(playerMoves)

        leaderboardList.appendChild(listItem)
    })
}

// menambahkan event listener di restart button
btnRestart.addEventListener('click', restartGame)

// menampilkan leaderboard ketika halaman dibuka
renderLeaderboard()
