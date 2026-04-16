const API = "https://YOUR_FUNCTION_APP.azurewebsites.net/api";

let board = ["", "", "", "", "", "", "", "", ""];
let gameId = null;
let player = null;

const boardDiv = document.getElementById("board");

function renderBoard() {
  boardDiv.innerHTML = "";
  board.forEach((val, i) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.innerText = val;
    cell.onclick = () => makeMove(i);
    boardDiv.appendChild(cell);
  });
}

async function createGame() {
  const res = await fetch(`${API}/createGame`);
  const data = await res.json();

  gameId = data.gameId;
  player = "X";

  document.getElementById("status").innerText = "Game ID: " + gameId;
  connectSignalR();
}

async function joinGame() {
  gameId = document.getElementById("gameIdInput").value;
  player = "O";

  await fetch(`${API}/joinGame?gameId=${gameId}`);
  connectSignalR();
}

async function makeMove(index) {
  await fetch(`${API}/makeMove`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ gameId, index, player })
  });
}

function connectSignalR() {
  const connection = new signalR.HubConnectionBuilder()
    .withUrl(`${API}`)
    .build();

  connection.on("updateBoard", (data) => {
    board = data.board;
    renderBoard();
  });

  connection.start();
}

renderBoard();