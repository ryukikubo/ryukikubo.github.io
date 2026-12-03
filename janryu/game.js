"use strict";

const playerSettingsButton = document.getElementById("open-player-settings");
const playerSettingsDialog = document.getElementById("player-settings-dialog");
const playerSettingsForm = document.getElementById("player-settings-form");
const playerCountInput = document.getElementById("player-count");
const playerNameInputs = Array.from(document.querySelectorAll(".player-name-inputs input"));
const playerSettingsError = document.getElementById("player-settings-error");
const cancelPlayerSettings = document.getElementById("cancel-player-settings");
const gameSettingsButton = document.getElementById("open-game-settings");
const gameSettingsDialog = document.getElementById("game-settings-dialog");
const gameSettingsForm = document.getElementById("game-settings-form");
const startPointsInput = document.getElementById("start-points");
const useChipsToggle = document.getElementById("use-chips");
const chipSettingsFieldset = document.getElementById("chip-settings");
const startingChipCountInput = document.getElementById("starting-chip-count");
const chipUnitValueRow = document.getElementById("chip-unit-value-row");
const chipUnitPointsInput = document.getElementById("chip-unit-points");
const recordScoresToggle = document.getElementById("record-scores");
const scoreRecordingFieldset = document.getElementById("score-recording-settings");
const scoreReturnPointsInput = document.getElementById("score-return-points");
const scoreUmaInputs = [1, 2, 3, 4].map((rank) => document.getElementById(`score-uma-${rank}`));
const scoreBustBonusInput = document.getElementById("score-bust-bonus");
const gameSettingsError = document.getElementById("game-settings-error");
const cancelGameSettings = document.getElementById("cancel-game-settings");
const gameResetDialog = document.getElementById("game-reset-dialog");
const gameLengthDisplay = document.getElementById("game-length-display");
const seatLabels = { north: "北", east: "東", south: "南", west: "西" };
const settlementButton = document.getElementById("open-settlement");
const drawSettlementButton = document.getElementById("open-draw-settlement");
const settlementDialog = document.getElementById("settlement-dialog");
const settlementTitle = document.getElementById("settlement-title");
const settlementRound = document.getElementById("settlement-round");
const settlementDeposit = document.getElementById("settlement-deposit");
const settlementDepositCount = document.getElementById("settlement-deposit-count");
const settlementForm = document.getElementById("settlement-form");
const cancelSettlement = document.getElementById("cancel-settlement");
const confirmSettlement = document.getElementById("confirm-settlement");
const settlementBalance = document.getElementById("settlement-balance");
const chipSettlementBalance = document.getElementById("chip-settlement-balance");
const settlementTabs = document.getElementById("settlement-tabs");
const pointsSettlementTab = document.getElementById("points-settlement-tab");
const chipsSettlementTab = document.getElementById("chips-settlement-tab");
const pointsSettlementPanel = document.getElementById("points-settlement-panel");
const chipsSettlementPanel = document.getElementById("chips-settlement-panel");
const depositDisplays = document.querySelectorAll(".deposit-display");
const endGameButton = document.getElementById("open-end-game");
const endGameDialog = document.getElementById("end-game-dialog");
const endGameForm = document.getElementById("end-game-form");
const endGameDepositNote = document.getElementById("end-game-deposit-note");
const endGameBustOptions = document.getElementById("end-game-bust-options");
const endGameChipHeader = document.getElementById("end-game-chip-header");
const endGameResultBody = document.getElementById("end-game-result-body");
const endGameError = document.getElementById("end-game-error");
const cancelEndGame = document.getElementById("cancel-end-game");
const confirmEndGame = document.getElementById("confirm-end-game");
const openScoreHistoryButton = document.getElementById("open-score-history");
const scoreHistoryDialog = document.getElementById("score-history-dialog");
const scoreHistorySettings = document.getElementById("score-history-settings");
const scoreHistoryStartingPoints = document.getElementById("score-history-start-points");
const scoreHistoryReturnPoints = document.getElementById("score-history-return-points");
const scoreHistoryUma = document.getElementById("score-history-uma");
const scoreHistoryBustBonus = document.getElementById("score-history-bust-bonus");
const scoreHistoryChipStartRow = document.getElementById("score-history-chip-start-row");
const scoreHistoryChipStartCount = document.getElementById("score-history-chip-start-count");
const scoreHistoryChipUnitRow = document.getElementById("score-history-chip-unit-row");
const scoreHistoryChipUnitPoints = document.getElementById("score-history-chip-unit-points");
const scoreHistoryEmpty = document.getElementById("score-history-empty");
const scoreHistoryTableWrap = document.getElementById("score-history-table-wrap");
const scoreHistoryHeader = document.getElementById("score-history-header");
const scoreHistoryRows = document.getElementById("score-history-rows");
const scoreHistoryTotalRow = document.getElementById("score-history-total-row");
const closeScoreHistoryButton = document.getElementById("close-score-history");
let depositCount = 0;
let startingPoints = 0;
let chipUsageEnabled = false;
let startingChipCount = null;
let chipUnitPoints = null;
let scoreRecordingEnabled = false;
let scoreRecordingConfig = null;
let gameResultRecorded = false;
const scoreRecords = [];
let startingDealer = "east";
let gameLength = "half";
let setupPlayerCount = 4;
let setupNames = playerNameInputs.map((input) => input.value);
const seatDirections = ["north", "east", "south", "west"];
let seatAssignments = Object.fromEntries(seatDirections.map((direction) => [direction, null]));
let draftSeatAssignments = Object.assign({}, seatAssignments);
let draftDealerIndex = null;
let selectedPlayerIndex = null;
let activeSeatDrag = null;
let suppressNextClick = false;
let settlementType = "win";
let scoreHold = null;
let comparisonPlayer = null;
const playerTokenList = document.getElementById("player-token-list");
const seatSelectionStatus = document.getElementById("seat-selection-status");
const players = seatDirections.map((direction) => {
    const scoreRegion = document.querySelector(`.player-score-${direction}`);
    const adjustment = document.getElementById(`adjust-${direction}`);
    const settlementEntry = adjustment.closest(".settlement-entry");
    return {
        direction,
        scoreRegion,
        scoreLabel: scoreRegion.getAttribute("aria-label"),
        seatTarget: document.getElementById(`seat-target-${direction}`),
        seatName: document.getElementById(`seat-name-${direction}`),
        nameDisplay: scoreRegion.querySelector(".player-name"),
        windDisplay: scoreRegion.querySelector(".player-wind"),
        settlementName: document.getElementById(`settlement-name-${direction}`),
        settlementScore: settlementEntry.querySelector(".settlement-score"),
        settlementDealer: settlementEntry.querySelector(".settlement-dealer"),
        settlementEntry,
        rollButton: document.querySelector(`.outer-button.${direction}`),
        riichiButton: document.querySelector(`.inner-button[data-player="${direction}"]`),
        adjustment,
        adjustmentReset: settlementEntry.querySelector(".adjustment-reset"),
        directionButtons: settlementEntry.querySelectorAll(".settlement-direction button"),
        scoreStickButtons: settlementEntry.querySelectorAll(".score-stick"),
        chipCountDisplay: scoreRegion.querySelector(".player-chip-count"),
        chipCountNumber: scoreRegion.querySelector(".player-chip-number"),
        chipSettlementEntry: document.getElementById(`chip-adjust-${direction}`).closest(".chip-settlement-entry"),
        chipSettlementName: document.getElementById(`chip-settlement-name-${direction}`),
        chipSettlementCount: document.getElementById(`chip-adjust-${direction}`).closest(".chip-settlement-entry").querySelector(".settlement-chip-count"),
        chipAdjustment: document.getElementById(`chip-adjust-${direction}`),
        chipAdjustmentReset: document.getElementById(`chip-adjust-${direction}`).closest(".chip-settlement-entry").querySelector(".chip-adjustment-reset"),
        chipAdjustmentButtons: document.getElementById(`chip-adjust-${direction}`).closest(".chip-settlement-entry").querySelectorAll(".chip-adjust-button"),
        chipDirectionButtons: document.getElementById(`chip-adjust-${direction}`).closest(".chip-settlement-entry").querySelectorAll(".chip-settlement-direction button"),
        riichiIndicator: document.getElementById(`settlement-riichi-${direction}`),
        display: document.getElementById(`score-${direction}`),
        active: true,
        score: 0,
        chipCount: 0
    };
});

function normalizeSeatAssignments(assignments) {
    const normalized = Object.fromEntries(seatDirections.map((direction) => [direction, null]));
    const assigned = new Set();
    for (const player of players) {
        const playerIndex = assignments[player.direction];
        if (Number.isInteger(playerIndex) && playerIndex >= 0 &&
            playerIndex < setupPlayerCount && !assigned.has(playerIndex)) {
            normalized[player.direction] = playerIndex;
            assigned.add(playerIndex);
        }
    }
    return normalized;
}

function getPlayerSeat(playerIndex) {
    return seatDirections.find((direction) => draftSeatAssignments[direction] === playerIndex) || null;
}

function updateDealerOptions() {
    const occupiedPlayers = players.filter((player) =>
        Number.isInteger(draftSeatAssignments[player.direction])
    );
    const preferredDealer = occupiedPlayers.find((player) =>
        draftSeatAssignments[player.direction] === draftDealerIndex
    ) || occupiedPlayers.find((player) => player.direction === startingDealer) || occupiedPlayers[0];
    draftDealerIndex = preferredDealer ? draftSeatAssignments[preferredDealer.direction] : null;

    for (const player of players) {
        const playerIndex = draftSeatAssignments[player.direction];
        const isOccupied = Number.isInteger(playerIndex);
        const isDealer = isOccupied && playerIndex === draftDealerIndex;
        player.seatTarget.classList.toggle("is-vacant", !isOccupied);
        player.seatTarget.classList.toggle("is-starting-dealer", isDealer);
        player.seatTarget.setAttribute("aria-pressed", String(isDealer));
        if (isOccupied) {
            const name = setupNames[playerIndex];
            player.seatTarget.setAttribute("aria-label", `${seatLabels[player.direction]}側の席、${name}${isDealer ? "、起家として選択中" : "。押すと起家に設定"}`);
        } else {
            player.seatTarget.setAttribute("aria-label", `${seatLabels[player.direction]}側の席、空席`);
        }
    }
}

function renderSeatAssignments() {
    if (selectedPlayerIndex !== null && selectedPlayerIndex >= setupPlayerCount) {
        selectedPlayerIndex = null;
    }
    playerTokenList.replaceChildren();
    setupNames.slice(0, setupPlayerCount).forEach((name, index) => {
        const token = document.createElement("button");
        token.type = "button";
        token.className = "player-token";
        token.setAttribute("aria-pressed", String(selectedPlayerIndex === index));
        const playerSeat = getPlayerSeat(index);
        const status = playerSeat ? `${seatLabels[playerSeat]}側` : "未配置";
        token.setAttribute("aria-label", `${name}、${status}。クリックして選択`);
        const nameDisplay = document.createElement("span");
        nameDisplay.className = "player-token-name";
        nameDisplay.textContent = name;
        const statusDisplay = document.createElement("span");
        statusDisplay.className = "player-token-status";
        statusDisplay.textContent = status;
        token.append(nameDisplay, statusDisplay);
        token.addEventListener("click", () => {
            if (suppressNextClick) {
                suppressNextClick = false;
                return;
            }
            selectedPlayerIndex = selectedPlayerIndex === index ? null : index;
            seatSelectionStatus.textContent = "";
            renderSeatAssignments();
        });
        token.addEventListener("pointerdown", (event) => beginSeatDrag(event, index, token));
        token.addEventListener("pointermove", updateSeatDrag);
        token.addEventListener("pointerup", (event) => endSeatDrag(event, false));
        token.addEventListener("pointercancel", (event) => endSeatDrag(event, true));
        playerTokenList.append(token);
    });

    for (const player of players) {
        const playerIndex = draftSeatAssignments[player.direction];
        const isOccupied = Number.isInteger(playerIndex);
        player.seatName.textContent = isOccupied ? setupNames[playerIndex] : "空席";
    }
    updateDealerOptions();
}

function assignPlayerToSeat(playerIndex, direction) {
    const sourceDirection = getPlayerSeat(playerIndex);
    const displacedPlayerIndex = draftSeatAssignments[direction];
    if (!sourceDirection && Number.isInteger(displacedPlayerIndex) && displacedPlayerIndex !== playerIndex) {
        seatSelectionStatus.textContent = "その席は埋まっています。空席を選ぶか、配置済みのプレイヤーを移動してください。";
        return;
    }
    if (sourceDirection !== direction) {
        if (sourceDirection) {
            draftSeatAssignments[sourceDirection] = displacedPlayerIndex;
        }
        draftSeatAssignments[direction] = playerIndex;
    }
    selectedPlayerIndex = null;
    renderSeatAssignments();
    seatSelectionStatus.textContent = "";
}

function unassignPlayer(playerIndex) {
    const direction = getPlayerSeat(playerIndex);
    if (direction) {
        draftSeatAssignments[direction] = null;
    }
    selectedPlayerIndex = null;
    renderSeatAssignments();
    seatSelectionStatus.textContent = "";
}

function beginSeatDrag(event, playerIndex, token) {
    if (!event.isPrimary || event.button !== 0) {
        return;
    }
    activeSeatDrag = {
        pointerId: event.pointerId,
        playerIndex,
        token,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        preview: null,
        highlightedTarget: null
    };
    token.setPointerCapture(event.pointerId);
}

function updateSeatDrag(event) {
    const drag = activeSeatDrag;
    if (!drag || drag.pointerId !== event.pointerId) {
        return;
    }
    if (!drag.dragging && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) {
        return;
    }
    event.preventDefault();
    if (!drag.dragging) {
        drag.dragging = true;
        drag.token.classList.add("is-dragging");
        document.body.classList.add("seat-dragging");
        drag.preview = drag.token.cloneNode(true);
        drag.preview.classList.remove("is-dragging");
        drag.preview.classList.add("seat-drag-preview");
        drag.preview.setAttribute("aria-hidden", "true");
        gameSettingsDialog.append(drag.preview);
    }
    drag.preview.style.left = `${event.clientX}px`;
    drag.preview.style.top = `${event.clientY}px`;
    const hoveredElement = document.elementFromPoint(event.clientX, event.clientY);
    const target = hoveredElement && hoveredElement.closest(".seat-drop-target");
    if (drag.highlightedTarget !== target) {
        if (drag.highlightedTarget) {
            drag.highlightedTarget.classList.remove("is-drop-target");
        }
        drag.highlightedTarget = target;
        if (target) {
            target.classList.add("is-drop-target");
        }
    }
}

function endSeatDrag(event, cancelled) {
    const drag = activeSeatDrag;
    if (!drag || drag.pointerId !== event.pointerId) {
        return;
    }
    if (drag.dragging) {
        suppressNextClick = true;
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const seatTarget = target && target.closest(".seat-drop-target");
        const playerBank = target && target.closest("#player-token-list");
        if (!cancelled && seatTarget) {
            const position = seatTarget.closest(".seat-position");
            assignPlayerToSeat(drag.playerIndex, position.dataset.seat);
        } else if (!cancelled && playerBank) {
            unassignPlayer(drag.playerIndex);
        }
        setTimeout(() => {
            suppressNextClick = false;
        }, 0);
    }
    if (drag.highlightedTarget) {
        drag.highlightedTarget.classList.remove("is-drop-target");
    }
    drag.token.classList.remove("is-dragging");
    if (drag.preview) {
        drag.preview.remove();
    }
    document.body.classList.remove("seat-dragging");
    activeSeatDrag = null;
}

for (const player of players) {
    player.seatTarget.addEventListener("click", () => {
        if (suppressNextClick) {
            suppressNextClick = false;
            return;
        }
        if (selectedPlayerIndex === null) {
            const playerIndex = draftSeatAssignments[player.direction];
            if (Number.isInteger(playerIndex)) {
                draftDealerIndex = playerIndex;
                updateDealerOptions();
                seatSelectionStatus.textContent = "";
                return;
            }
            seatSelectionStatus.textContent = "先にプレイヤー名を選択してください。";
            return;
        }
        assignPlayerToSeat(selectedPlayerIndex, player.direction);
    });
}

function updateDeposit(count) {
    depositCount = count;
    for (const display of depositDisplays) {
        display.querySelector(".deposit-count").textContent = count.toLocaleString("ja-JP");
        if (display.getAttribute("role") === "status") {
            display.setAttribute("aria-label", `供託 ${count}本`);
        }
    }
}

function updateScores(scores) {
    players.forEach((player, index) => {
        player.score = scores[index];
    });
    renderScores();
}

function getPlayersInTurnOrder() {
    return [...players].reverse().filter((player) => player.active);
}

function getRankedPlayers() {
    const windOrder = { "東": 0, "南": 1, "西": 2, "北": 3 };
    return players.filter((player) => player.active).sort((left, right) => {
        if (left.score !== right.score) {
            return left.score > right.score ? -1 : 1;
        }
        return windOrder[left.windDisplay.textContent] - windOrder[right.windDisplay.textContent];
    });
}

function formatRecordedScore(score) {
    return (score === 0 ? 0 : score).toLocaleString("ja-JP", { maximumFractionDigits: 1 });
}

function calculateRecordedScores(recipients) {
    if (!scoreRecordingConfig) {
        return null;
    }
    const rankedPlayers = getRankedPlayers();
    const depositPoints = depositCount * 1000;
    if (!Number.isSafeInteger(depositPoints)) {
        return null;
    }
    const finalPoints = new Map(rankedPlayers.map((player, index) => [
        player,
        player.score + (index === 0 ? depositPoints : 0)
    ]));
    if ([...finalPoints.values()].some((points) => !Number.isSafeInteger(points))) {
        return null;
    }
    const okaRaw = (scoreRecordingConfig.returnPoints - startingPoints) * rankedPlayers.length;
    if (!Number.isSafeInteger(okaRaw)) {
        return null;
    }
    const oka = parseFloat((okaRaw / 1000).toFixed(1));
    const scores = new Map();
    rankedPlayers.forEach((player, index) => {
        const difference = finalPoints.get(player) - scoreRecordingConfig.returnPoints;
        if (!Number.isSafeInteger(difference)) {
            return;
        }
        let score = parseFloat((difference / 1000).toFixed(1)) + scoreRecordingConfig.uma[index];
        if (index === 0) {
            score += oka;
        }
        scores.set(player, score);
    });
    if (scores.size !== rankedPlayers.length || [...scores.values()].some((score) => !Number.isFinite(score))) {
        return null;
    }
    const chipScores = new Map();
    const chipDifferences = new Map();
    if (chipUsageEnabled) {
        if (!Number.isSafeInteger(startingChipCount) || startingChipCount < 0 ||
            !Number.isSafeInteger(chipUnitPoints) || chipUnitPoints < 1) {
            return null;
        }
        for (const player of rankedPlayers) {
            const chipDifference = player.chipCount - startingChipCount;
            const chipValuePoints = chipDifference * chipUnitPoints;
            if (!Number.isSafeInteger(chipDifference) || !Number.isSafeInteger(chipValuePoints)) {
                return null;
            }
            chipDifferences.set(player, chipDifference);
            chipScores.set(player, parseFloat((chipValuePoints / 1000).toFixed(1)));
        }
        if ([...chipScores.values()].some((score) => !Number.isFinite(score))) {
            return null;
        }
    }
    const bustingPlayers = rankedPlayers.filter((player) =>
        finalPoints.get(player) < 0 && scoreRecordingConfig.bustBonus > 0
    );
    for (const player of bustingPlayers) {
        scores.set(player, scores.get(player) - scoreRecordingConfig.bustBonus);
        const recipient = recipients.get(player.direction);
        if (recipient && scores.has(recipient)) {
            scores.set(recipient, scores.get(recipient) + scoreRecordingConfig.bustBonus);
        }
    }
    if ([...scores.values()].some((score) => !Number.isSafeInteger(Math.round(score * 10)))) {
        return null;
    }
    return { rankedPlayers, scores, finalPoints, chipScores, chipDifferences, bustingPlayers, depositPoints };
}

function getBustRecipients() {
    const recipients = new Map();
    for (const select of endGameBustOptions.querySelectorAll("select")) {
        const player = players.find((candidate) => candidate.direction === select.dataset.bustPlayer);
        const recipient = players.find((candidate) => candidate.direction === select.value);
        if (player && recipient) {
            recipients.set(player.direction, recipient);
        }
    }
    return recipients;
}

function renderEndGamePreview() {
    const recipients = getBustRecipients();
    const summary = calculateRecordedScores(recipients);
    endGameResultBody.replaceChildren();
    endGameChipHeader.hidden = !chipUsageEnabled;
    if (!summary) {
        endGameError.textContent = "スコアを計算できません。ゲーム設定と持ち点を確認してください。";
        confirmEndGame.disabled = true;
        return;
    }
    for (const [index, player] of summary.rankedPlayers.entries()) {
        const row = document.createElement("tr");
        const rankCell = document.createElement("td");
        rankCell.textContent = `${index + 1}位`;
        const nameCell = document.createElement("td");
        nameCell.textContent = `${player.windDisplay.textContent}・${player.nameDisplay.textContent}`;
        const pointCell = document.createElement("td");
        const pointAdjustment = summary.finalPoints.get(player) - player.score;
        pointCell.textContent = pointAdjustment === 0
            ? `${player.score.toLocaleString("ja-JP")}点`
            : `${player.score.toLocaleString("ja-JP")}点 + ${pointAdjustment.toLocaleString("ja-JP")}点`;
        row.append(rankCell, nameCell, pointCell);
        if (chipUsageEnabled) {
            const chipCell = document.createElement("td");
            chipCell.textContent = `${player.chipCount.toLocaleString("ja-JP")}枚`;
            row.append(chipCell);
        }
        const scoreCell = document.createElement("td");
        scoreCell.textContent = formatRecordedScore(summary.scores.get(player));
        row.append(scoreCell);
        endGameResultBody.append(row);
    }
    const missingRecipient = summary.bustingPlayers.some((player) => !recipients.has(player.direction));
    endGameError.textContent = missingRecipient ? "トビ賞の受取先を選択してください。" : "";
    confirmEndGame.disabled = missingRecipient || gameResultRecorded;
}

function renderScoreHistory() {
    scoreHistorySettings.hidden = !scoreRecordingConfig;
    if (scoreRecordingConfig) {
        scoreHistoryStartingPoints.textContent = `${startingPoints.toLocaleString("ja-JP")}点`;
        scoreHistoryReturnPoints.textContent = `${scoreRecordingConfig.returnPoints.toLocaleString("ja-JP")}点`;
        scoreHistoryUma.textContent = scoreRecordingConfig.uma.map((value) =>
            value.toLocaleString("ja-JP")
        ).join(" / ");
        scoreHistoryBustBonus.textContent = scoreRecordingConfig.bustBonus.toLocaleString("ja-JP");
    }
    scoreHistoryChipStartRow.hidden = !chipUsageEnabled;
    scoreHistoryChipUnitRow.hidden = !chipUsageEnabled;
    if (chipUsageEnabled) {
        scoreHistoryChipStartCount.textContent = `${startingChipCount.toLocaleString("ja-JP")}枚`;
        scoreHistoryChipUnitPoints.textContent = `${chipUnitPoints.toLocaleString("ja-JP")}点/枚`;
    }
    const columnMap = new Map();
    for (const record of scoreRecords) {
        for (const player of record.players) {
            const key = `${player.playerIndex}:${player.name}`;
            if (!columnMap.has(key)) {
                columnMap.set(key, { key, name: player.name, playerIndex: player.playerIndex });
            }
        }
    }
    const columns = [...columnMap.values()].sort((left, right) =>
        left.playerIndex - right.playerIndex
    );
    const rankCount = Math.max(0, ...scoreRecords.map((record) => record.players.length));
    const rankCounts = new Map(columns.map((column) => [
        column.key,
        Array(rankCount).fill(0)
    ]));
    for (const record of scoreRecords) {
        record.players.forEach((player, rankIndex) => {
            const counts = rankCounts.get(`${player.playerIndex}:${player.name}`);
            if (counts && rankIndex < counts.length) {
                counts[rankIndex] += 1;
            }
        });
    }
    scoreHistoryHeader.replaceChildren();
    scoreHistoryTotalRow.replaceChildren();
    const gameHeader = document.createElement("th");
    gameHeader.scope = "col";
    gameHeader.textContent = "対局";
    scoreHistoryHeader.append(gameHeader);
    const totalLabel = document.createElement("th");
    totalLabel.scope = "row";
    totalLabel.textContent = "計";
    scoreHistoryTotalRow.append(totalLabel);
    const totals = new Map(columns.map((column) => [
        column.key,
        { score: 0, chipScore: 0, hasChipRecords: false }
    ]));
    for (const column of columns) {
        const header = document.createElement("th");
        header.scope = "col";
        header.textContent = `${column.name} (${rankCounts.get(column.key).join(",")})`;
        scoreHistoryHeader.append(header);
        const total = document.createElement("td");
        scoreHistoryTotalRow.append(total);
    }
    scoreHistoryRows.replaceChildren();
    scoreRecords.forEach((record, recordIndex) => {
        const row = document.createElement("tr");
        const gameNumber = document.createElement("td");
        gameNumber.textContent = String(recordIndex + 1);
        row.append(gameNumber);
        const playersByKey = new Map(record.players.map((player) => [
            `${player.playerIndex}:${player.name}`,
            player
        ]));
        for (const column of columns) {
            const cell = document.createElement("td");
            const player = playersByKey.get(column.key);
            if (player) {
                const total = totals.get(column.key);
                const pointScore = document.createElement("span");
                pointScore.className = "score-history-point-value";
                pointScore.textContent = `点: ${formatRecordedScore(player.score)}`;
                cell.append(pointScore);
                total.score += player.score;
                if (Number.isFinite(player.chipScore) && Number.isSafeInteger(player.chips)) {
                    const chipScore = document.createElement("span");
                    chipScore.className = "score-history-chip-value";
                    chipScore.textContent = `C: ${player.chips.toLocaleString("ja-JP")}枚`;
                    cell.append(chipScore);
                    total.chipScore += player.chipScore;
                    total.hasChipRecords = true;
                }
            }
            row.append(cell);
        }
        scoreHistoryRows.append(row);
    });
    [...scoreHistoryTotalRow.querySelectorAll("td")].forEach((cell, index) => {
        const total = totals.get(columns[index].key);
        const pointScore = document.createElement("span");
        pointScore.className = "score-history-point-value";
        pointScore.textContent = `点: ${formatRecordedScore(total.score)}`;
        cell.append(pointScore);
        if (total.hasChipRecords) {
            const chipScore = document.createElement("span");
            chipScore.className = "score-history-chip-value";
            chipScore.textContent = `C: ${formatRecordedScore(total.chipScore)}`;
            cell.append(chipScore);
        }
    });
    const hasRecords = scoreRecords.length > 0;
    scoreHistoryEmpty.hidden = hasRecords;
    scoreHistoryTableWrap.hidden = !hasRecords;
}

function updatePlayerWinds(roundIndex) {
    const activePlayers = getPlayersInTurnOrder();
    const startingIndex = activePlayers.findIndex((player) => player.direction === startingDealer);
    const dealerIndex = (startingIndex + roundIndex) % activePlayers.length;
    const winds = ["東", "南", "西", "北"];
    activePlayers.forEach((player, index) => {
        player.windDisplay.textContent = winds[(index - dealerIndex + activePlayers.length) % activePlayers.length];
    });
    renderScores();
}

function renderScores() {
    for (const player of players) {
        let text = player.score.toLocaleString("ja-JP");
        if (comparisonPlayer && player !== comparisonPlayer) {
            const difference = BigInt(player.score) - BigInt(comparisonPlayer.score);
            text = `${difference > 0n ? "+" : ""}${difference.toLocaleString("ja-JP")}`;
        }
        player.display.textContent = text;
        const chipCountText = player.chipCount.toLocaleString("ja-JP");
        player.chipCountNumber.textContent = chipCountText;
        player.chipCountDisplay.hidden = !chipUsageEnabled;
        const displayLength = text.length + (chipUsageEnabled ? chipCountText.length * 0.45 + 1.6 : 0);
        player.display.parentElement.style.fontSize = `min(4.2cqw, ${30 / (displayLength + 2)}cqw, 29px)`;
        const dealer = player.scoreRegion.classList.contains("starting-dealer") ? "、起家" : "";
        const scoreType = comparisonPlayer && player !== comparisonPlayer ? "点差" : "点数";
        const chipLabel = chipUsageEnabled ? `、チップ ${player.chipCount.toLocaleString("ja-JP")}枚` : "";
        player.scoreRegion.setAttribute("aria-label", `${player.scoreLabel}、${player.nameDisplay.textContent}、自風 ${player.windDisplay.textContent}${dealer}、${scoreType} ${text}点${chipLabel}`);
    }
}

function endScoreHold() {
    if (!scoreHold) {
        return;
    }
    clearTimeout(scoreHold.timer);
    scoreHold = null;
    if (comparisonPlayer) {
        comparisonPlayer = null;
        renderScores();
    }
}

function beginScoreHold(player, input, pointerId = null) {
    if (scoreHold) {
        return false;
    }
    scoreHold = {
        player,
        input,
        pointerId,
        timer: setTimeout(() => {
            comparisonPlayer = player;
            renderScores();
        }, 500)
    };
    return true;
}

for (const player of players) {
    const region = player.scoreRegion;
    region.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0) {
            return;
        }
        if (beginScoreHold(player, "pointer", event.pointerId)) {
            region.setPointerCapture(event.pointerId);
        }
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
        region.addEventListener(type, (event) => {
            if (scoreHold && scoreHold.input === "pointer" && scoreHold.pointerId === event.pointerId) {
                endScoreHold();
            }
        });
    }
    region.addEventListener("contextmenu", (event) => event.preventDefault());
    region.addEventListener("keydown", (event) => {
        if (event.key === " ") {
            event.preventDefault();
            if (!event.repeat) {
                beginScoreHold(player, "keyboard");
            }
        }
    });
    region.addEventListener("keyup", (event) => {
        if (event.key === " " && scoreHold && scoreHold.input === "keyboard" && scoreHold.player === player) {
            event.preventDefault();
            endScoreHold();
        }
    });
    region.addEventListener("blur", () => {
        if (scoreHold && scoreHold.input === "keyboard" && scoreHold.player === player) {
            endScoreHold();
        }
    });
}

window.addEventListener("blur", endScoreHold);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        endScoreHold();
    }
});
renderScores();

function adjustRiichiScore(direction, isRiichi) {
    const player = players.find((item) => item.direction === direction && item.active);
    if (!player) {
        throw new Error(`Unknown riichi player: ${direction}`);
    }
    const score = player.score + (isRiichi ? 1000 : -1000);
    const nextDepositCount = depositCount + (isRiichi ? -1 : 1);
    if (!Number.isSafeInteger(score) || !Number.isSafeInteger(nextDepositCount) || nextDepositCount < 0) {
        return false;
    }
    updateScores(players.map((item) => item === player ? score : item.score));
    updateDeposit(nextDepositCount);
    return true;
}

function updatePlayerNameFields() {
    const count = Number(playerCountInput.value);
    playerNameInputs.forEach((input, index) => {
        const enabled = index < count;
        input.closest("label").hidden = !enabled;
        input.disabled = !enabled;
        input.required = enabled;
    });
}

function updateScoreRecordingFields() {
    const enabled = recordScoresToggle.checked;
    scoreRecordingFieldset.hidden = !enabled;
    scoreRecordingFieldset.disabled = !enabled;
    const fourthUmaRow = scoreUmaInputs[3].closest("label");
    const usesFourthUma = setupPlayerCount === 4;
    fourthUmaRow.hidden = !usesFourthUma;
    scoreUmaInputs[3].disabled = !enabled || !usesFourthUma;
    updateChipFields();
}

function updateChipFields() {
    const chipsEnabled = useChipsToggle.checked;
    const chipUnitValueEnabled = chipsEnabled && recordScoresToggle.checked;
    chipSettingsFieldset.hidden = !chipsEnabled;
    chipSettingsFieldset.disabled = !chipsEnabled;
    chipUnitValueRow.hidden = !chipUnitValueEnabled;
    chipUnitPointsInput.disabled = !chipUnitValueEnabled;
}

function populateChipFields() {
    useChipsToggle.checked = chipUsageEnabled;
    startingChipCountInput.value = startingChipCount === null ? "" : String(startingChipCount);
    chipUnitPointsInput.value = chipUnitPoints === null ? "" : String(chipUnitPoints);
    updateChipFields();
}

function populateScoreRecordingFields() {
    recordScoresToggle.checked = scoreRecordingEnabled;
    scoreReturnPointsInput.value = scoreRecordingConfig ? String(scoreRecordingConfig.returnPoints) : "";
    scoreUmaInputs.forEach((input, index) => {
        const value = scoreRecordingConfig ? scoreRecordingConfig.uma[index] : undefined;
        input.value = value === undefined ? "" : String(value);
    });
    scoreBustBonusInput.value = scoreRecordingConfig ? String(scoreRecordingConfig.bustBonus) : "";
    updateScoreRecordingFields();
}

recordScoresToggle.addEventListener("change", () => {
    updateScoreRecordingFields();
    gameSettingsError.textContent = "";
});

useChipsToggle.addEventListener("change", () => {
    updateChipFields();
    gameSettingsError.textContent = "";
});

chipSettingsFieldset.addEventListener("input", () => {
    gameSettingsError.textContent = "";
});

scoreRecordingFieldset.addEventListener("input", () => {
    gameSettingsError.textContent = "";
});

playerSettingsButton.addEventListener("click", () => {
    playerCountInput.value = String(setupPlayerCount);
    playerNameInputs.forEach((input, index) => {
        input.value = setupNames[index];
    });
    updatePlayerNameFields();
    playerSettingsError.textContent = "";
    playerSettingsDialog.showModal();
});

playerCountInput.addEventListener("change", updatePlayerNameFields);

cancelPlayerSettings.addEventListener("click", () => playerSettingsDialog.close());

playerSettingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const count = Number(playerCountInput.value);
    const names = playerNameInputs.map((input) => input.value.trim());
    if (names.slice(0, count).some((name) => name.length === 0)) {
        playerSettingsError.textContent = "各プレイヤーの名前を入力してください。";
        return;
    }

    setupPlayerCount = count;
    setupNames = names;
    seatAssignments = normalizeSeatAssignments(seatAssignments);
    draftSeatAssignments = Object.assign({}, seatAssignments);
    selectedPlayerIndex = null;
    playerSettingsDialog.close();
});

gameSettingsButton.addEventListener("click", () => {
    draftSeatAssignments = normalizeSeatAssignments(seatAssignments);
    draftDealerIndex = draftSeatAssignments[startingDealer];
    selectedPlayerIndex = null;
    renderSeatAssignments();
    startPointsInput.value = String(startingPoints);
    populateChipFields();
    populateScoreRecordingFields();
    gameSettingsForm.querySelector(`input[name="game-length"][value="${gameLength}"]`).checked = true;
    gameSettingsError.textContent = "";
    gameSettingsDialog.showModal();
});

cancelGameSettings.addEventListener("click", () => gameSettingsDialog.close());

document.getElementById("open-game-reset").addEventListener("click", () => gameResetDialog.showModal());
document.getElementById("cancel-game-reset").addEventListener("click", () => gameResetDialog.close());
document.getElementById("confirm-game-reset").addEventListener("click", () => {
    document.querySelectorAll("form").forEach((form) => form.reset());
    window.location.reload();
});

gameSettingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const points = startPointsInput.valueAsNumber;
    if (!Number.isSafeInteger(points)) {
        gameSettingsError.textContent = "開始点数は安全に扱える範囲の整数で入力してください。";
        return;
    }
    let nextStartingChipCount = null;
    if (useChipsToggle.checked) {
        const chipCount = startingChipCountInput.valueAsNumber;
        if (!Number.isSafeInteger(chipCount) || chipCount < 0) {
            gameSettingsError.textContent = "各プレイヤーのチップ開始枚数は0以上の整数で入力してください。";
            return;
        }
        nextStartingChipCount = chipCount;
    }
    let nextChipUnitPoints = null;
    let nextScoreRecordingConfig = null;
    if (recordScoresToggle.checked) {
        if (useChipsToggle.checked) {
            const unitPoints = chipUnitPointsInput.valueAsNumber;
            if (!Number.isSafeInteger(unitPoints) || unitPoints < 1) {
                gameSettingsError.textContent = "チップ1枚の単価点数は1以上の整数で入力してください。";
                return;
            }
            nextChipUnitPoints = unitPoints;
        }
        const returnPoints = scoreReturnPointsInput.valueAsNumber;
        const uma = scoreUmaInputs.slice(0, setupPlayerCount).map((input) => input.valueAsNumber);
        const bustBonus = scoreBustBonusInput.valueAsNumber;
        if (!Number.isSafeInteger(returnPoints) || returnPoints <= points) {
            gameSettingsError.textContent = "返却点数は開始点数より大きい整数で入力してください。";
            return;
        }
        const umaTotal = uma.reduce((total, value) => total + value, 0);
        if (uma.some((value) => !Number.isSafeInteger(value)) ||
            !Number.isSafeInteger(umaTotal) || umaTotal !== 0) {
            gameSettingsError.textContent = "順位ウマは整数で入力し、合計を0にしてください。";
            return;
        }
        if (!Number.isSafeInteger(bustBonus) || bustBonus < 0) {
            gameSettingsError.textContent = "トビ賞は0以上の整数で入力してください。";
            return;
        }
        nextScoreRecordingConfig = { returnPoints, uma, bustBonus };
    }
    const assignedIndices = Object.values(draftSeatAssignments).filter(Number.isInteger);
    if (assignedIndices.length !== setupPlayerCount ||
        new Set(assignedIndices).size !== setupPlayerCount ||
        assignedIndices.some((value) => value >= setupPlayerCount)) {
        gameSettingsError.textContent = "全プレイヤーを重複なく席に配置してください。";
        return;
    }
    const dealer = players.find((player) =>
        Number.isInteger(draftSeatAssignments[player.direction]) &&
        draftSeatAssignments[player.direction] === draftDealerIndex
    );
    if (!dealer) {
        gameSettingsError.textContent = "起家を選択してください。";
        return;
    }

    players.forEach((player) => {
        const playerIndex = draftSeatAssignments[player.direction];
        const isActive = Number.isInteger(playerIndex);
        const name = isActive ? setupNames[playerIndex] : "";
        player.active = isActive;
        player.scoreRegion.hidden = !isActive;
        player.rollButton.hidden = !isActive;
        player.riichiButton.hidden = !isActive;
        player.settlementEntry.hidden = !isActive;
        player.chipSettlementEntry.hidden = !isActive;
        player.adjustment.disabled = !isActive;
        player.chipAdjustment.disabled = !isActive;
        player.nameDisplay.textContent = name;
        player.nameDisplay.title = name;
        player.settlementName.textContent = name;
        player.settlementName.title = name;
        player.chipSettlementName.textContent = name;
        const isStartingDealer = player === dealer;
        player.scoreRegion.classList.toggle("starting-dealer", isStartingDealer);
    });
    startingPoints = points;
    chipUsageEnabled = useChipsToggle.checked;
    if (nextStartingChipCount !== null) {
        startingChipCount = nextStartingChipCount;
    }
    if (nextChipUnitPoints !== null) {
        chipUnitPoints = nextChipUnitPoints;
    }
    players.forEach((player) => {
        player.chipCount = chipUsageEnabled ? startingChipCount : 0;
    });
    scoreRecordingEnabled = recordScoresToggle.checked;
    gameResultRecorded = false;
    endGameButton.hidden = !scoreRecordingEnabled;
    endGameButton.disabled = false;
    if (nextScoreRecordingConfig) {
        scoreRecordingConfig = nextScoreRecordingConfig;
    }
    startingDealer = dealer.direction;
    gameLength = gameSettingsForm.querySelector('input[name="game-length"]:checked').value;
    gameLengthDisplay.textContent = `${setupPlayerCount}人打・${gameLength === "east" ? "東風戦" : "半荘戦"}`;
    seatAssignments = Object.assign({}, draftSeatAssignments);
    updateScores(players.map(() => points));
    resetDice();
    resetRiichi();
    configureRoundSettings(setupPlayerCount);
    resetRound();
    resetIndicator();
    updateDeposit(0);
    gameSettingsDialog.close();
});

endGameButton.addEventListener("click", () => {
    if (!scoreRecordingEnabled || gameResultRecorded) {
        return;
    }
    if (!scoreRecordingConfig) {
        console.error("スコア記録設定がありません。ゲーム設定を確認してください。");
        endGameError.textContent = "スコア記録設定がありません。ゲーム設定を確認してください。";
        endGameDialog.showModal();
        return;
    }
    endGameBustOptions.replaceChildren();
    endGameError.textContent = "";
    const bustingPlayers = players.filter((player) =>
        player.active && player.score < 0 && scoreRecordingConfig.bustBonus > 0
    );
    const rankedPlayers = getRankedPlayers();
    const depositPoints = depositCount * 1000;
    const firstPlace = rankedPlayers[0];
    const firstPlacePoints = firstPlace ? firstPlace.score + depositPoints : 0;
    const adjustedBustingPlayers = bustingPlayers.filter((player) =>
        player !== firstPlace || firstPlacePoints < 0
    );
    endGameDepositNote.hidden = depositCount === 0;
    if (depositCount > 0 && firstPlace) {
        endGameDepositNote.textContent =
            `供託${depositCount}本（${depositPoints.toLocaleString("ja-JP")}点）は首位の${firstPlace.nameDisplay.textContent}に加算して計算します。`;
    }
    if (adjustedBustingPlayers.length > 0) {
        const hint = document.createElement("p");
        hint.textContent = `トビ賞（${scoreRecordingConfig.bustBonus}千点）の受取先を選択してください。`;
        endGameBustOptions.append(hint);
        for (const player of adjustedBustingPlayers) {
            const label = document.createElement("label");
            label.textContent = `${player.nameDisplay.textContent}のトビ賞`;
            const select = document.createElement("select");
            select.dataset.bustPlayer = player.direction;
            select.setAttribute("aria-label", `${player.nameDisplay.textContent}のトビ賞の受取先`);
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "受取先を選択";
            select.append(placeholder);
            for (const recipient of players.filter((candidate) => candidate.active && candidate !== player)) {
                const option = document.createElement("option");
                option.value = recipient.direction;
                option.textContent = recipient.nameDisplay.textContent;
                select.append(option);
            }
            select.addEventListener("change", renderEndGamePreview);
            label.append(select);
            endGameBustOptions.append(label);
        }
    }
    renderEndGamePreview();
    endGameDialog.showModal();
});

cancelEndGame.addEventListener("click", () => endGameDialog.close());

endGameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const recipients = getBustRecipients();
    const summary = calculateRecordedScores(recipients);
    if (!summary || summary.bustingPlayers.some((player) => !recipients.has(player.direction))) {
        renderEndGamePreview();
        return;
    }
    scoreRecords.push({
        players: summary.rankedPlayers.map((player) => ({
            playerIndex: seatAssignments[player.direction],
            name: player.nameDisplay.textContent,
            points: summary.finalPoints.get(player),
            score: summary.scores.get(player),
            chips: chipUsageEnabled ? player.chipCount : null,
            chipScore: chipUsageEnabled ? summary.chipScores.get(player) : null
        }))
    });
    renderScoreHistory();
    gameResultRecorded = true;
    endGameButton.disabled = true;
    endGameDialog.close();
});

openScoreHistoryButton.addEventListener("click", () => {
    renderScoreHistory();
    scoreHistoryDialog.showModal();
});

closeScoreHistoryButton.addEventListener("click", () => scoreHistoryDialog.close());

function getSettlementSummary() {
    const activePlayers = players.filter((player) => player.active);
    const amounts = activePlayers.map((player) => player.adjustment.valueAsNumber);
    if (amounts.some((amount) => !Number.isSafeInteger(amount) || amount < 0)) {
        return null;
    }
    const adjustments = activePlayers.map((player, index) =>
        player.directionButtons[1].getAttribute("aria-pressed") === "true" ? -amounts[index] : amounts[index]
    );
    const scores = players.map((player) => {
        const index = activePlayers.indexOf(player);
        return index === -1 ? player.score : player.score + adjustments[index];
    });
    if (scores.some((score) => !Number.isSafeInteger(score))) {
        return null;
    }
    const total = adjustments.reduce((sum, value) => sum + BigInt(value), 0n);
    const requiredTotal = settlementType === "win" ? BigInt(depositCount) * 1000n : 0n;
    return { scores, difference: requiredTotal - total };
}

function getChipSettlementSummary() {
    const activePlayers = players.filter((player) => player.active);
    const amounts = activePlayers.map((player) => player.chipAdjustment.valueAsNumber);
    if (amounts.some((amount) => !Number.isSafeInteger(amount) || amount < 0)) {
        return null;
    }
    const adjustments = activePlayers.map((player, index) =>
        player.chipDirectionButtons[1].getAttribute("aria-pressed") === "true" ? -amounts[index] : amounts[index]
    );
    const counts = players.map((player) => {
        const index = activePlayers.indexOf(player);
        return index === -1 ? player.chipCount : player.chipCount + adjustments[index];
    });
    if (counts.some((count) => !Number.isSafeInteger(count) || count < 0)) {
        return null;
    }
    const total = adjustments.reduce((sum, value) => sum + BigInt(value), 0n);
    return { counts, difference: -total };
}

function updateSettlementBalance() {
    const summary = getSettlementSummary();
    const chipSummary = chipUsageEnabled ? getChipSettlementSummary() : null;
    const pointsBalanced = summary !== null && summary.difference === 0n;
    const chipsBalanced = !chipUsageEnabled || (chipSummary !== null && chipSummary.difference === 0n);
    settlementBalance.dataset.balanced = String(pointsBalanced);
    if (chipUsageEnabled) {
        chipSettlementBalance.dataset.balanced = String(chipsBalanced);
        if (!chipSummary) {
            chipSettlementBalance.textContent = "-";
            chipSettlementBalance.setAttribute("aria-label", "チップ枚数が計算可能な範囲であることを確認してください。");
        } else {
            const chipDifference = chipSummary.difference;
            chipSettlementBalance.textContent = chipDifference === 0n
                ? "OK"
                : `${chipDifference > 0n ? "+" : ""}${chipDifference.toLocaleString("ja-JP")}枚`;
            chipSettlementBalance.setAttribute("aria-label", chipDifference === 0n
                ? "チップの精算誤差なし"
                : `${chipDifference > 0n ? "受取" : "支払"}が${(chipDifference > 0n ? chipDifference : -chipDifference).toLocaleString("ja-JP")}枚不足しています。`);
        }
    }
    confirmSettlement.disabled = !pointsBalanced || !chipsBalanced;
    if (!summary) {
        settlementBalance.textContent = "-";
        settlementBalance.setAttribute("aria-label", "入力点数と精算後の点数が計算可能な範囲であることを確認してください。");
        return;
    }
    const difference = summary.difference;
    settlementBalance.textContent = difference === 0n
        ? "OK"
        : `${difference > 0n ? "+" : ""}${difference.toLocaleString("ja-JP")}点`;
    settlementBalance.setAttribute("aria-label", difference === 0n
        ? "精算誤差なし"
        : `${difference > 0n ? "受取" : "支払"}が${(difference > 0n ? difference : -difference).toLocaleString("ja-JP")}点不足しています。`);
}

function openSettlement(type) {
    settlementType = type;
    settlementTabs.hidden = !chipUsageEnabled;
    setSettlementTab("points");
    for (const player of players) {
        if (!player.active) {
            continue;
        }
        player.adjustment.value = "0";
        player.chipAdjustment.value = "0";
        setSettlementDirection(player, false);
        setChipSettlementDirection(player, false);
        player.settlementScore.textContent = `(${player.score.toLocaleString("ja-JP")})`;
        player.settlementDealer.hidden = player.rollButton.getAttribute("aria-pressed") !== "true";
        player.riichiIndicator.hidden = player.riichiButton.getAttribute("aria-pressed") !== "true";
        player.chipSettlementName.textContent = player.nameDisplay.textContent;
        player.chipSettlementCount.textContent = `(所持 ${player.chipCount.toLocaleString("ja-JP")}枚)`;
    }
    settlementTitle.textContent = `${type === "draw" ? "流局" : "和了"}・${chipUsageEnabled ? "精算" : "点棒精算"}`;
    settlementRound.textContent = `${getRoundLabel()} ${honbaCount}本場`;
    settlementDepositCount.textContent = depositCount.toLocaleString("ja-JP");
    settlementDeposit.setAttribute("aria-label", `供託 ${depositCount}本`);
    settlementDialog.setAttribute("aria-describedby", `settlement-round settlement-deposit ${chipUsageEnabled ? "chip-settlement-description" : "settlement-description"}`);
    updateSettlementBalance();
    settlementDialog.showModal();
}

function setSettlementTab(tab) {
    const showingChips = tab === "chips" && chipUsageEnabled;
    pointsSettlementTab.setAttribute("aria-selected", String(!showingChips));
    pointsSettlementTab.tabIndex = showingChips ? -1 : 0;
    chipsSettlementTab.setAttribute("aria-selected", String(showingChips));
    chipsSettlementTab.tabIndex = showingChips ? 0 : -1;
    pointsSettlementPanel.hidden = showingChips;
    chipsSettlementPanel.hidden = !showingChips;
}

function setSettlementDirection(player, isPayment) {
    player.directionButtons[0].setAttribute("aria-pressed", String(!isPayment));
    player.directionButtons[1].setAttribute("aria-pressed", String(isPayment));
}

function setChipSettlementDirection(player, isPayment) {
    player.chipDirectionButtons[0].setAttribute("aria-pressed", String(!isPayment));
    player.chipDirectionButtons[1].setAttribute("aria-pressed", String(isPayment));
}

pointsSettlementTab.addEventListener("click", () => setSettlementTab("points"));
chipsSettlementTab.addEventListener("click", () => setSettlementTab("chips"));
settlementTabs.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const nextTab = pointsSettlementTab.getAttribute("aria-selected") === "true" ? "chips" : "points";
        setSettlementTab(nextTab);
        (nextTab === "chips" ? chipsSettlementTab : pointsSettlementTab).focus();
    }
});

for (const player of players) {
    for (const [index, button] of player.directionButtons.entries()) {
        button.addEventListener("click", () => {
            setSettlementDirection(player, index === 1);
            updateSettlementBalance();
        });
    }
    player.adjustment.addEventListener("input", updateSettlementBalance);
    player.adjustmentReset.addEventListener("click", () => {
        player.adjustment.value = "0";
        updateSettlementBalance();
    });
    for (const [index, button] of player.chipDirectionButtons.entries()) {
        button.addEventListener("click", () => {
            setChipSettlementDirection(player, index === 1);
            updateSettlementBalance();
        });
    }
    player.chipAdjustment.addEventListener("input", updateSettlementBalance);
    player.chipAdjustmentReset.addEventListener("click", () => {
        player.chipAdjustment.value = "0";
        updateSettlementBalance();
    });
    for (const button of player.chipAdjustmentButtons) {
        button.addEventListener("click", () => {
            const amount = player.chipAdjustment.valueAsNumber;
            const total = amount + Number(button.dataset.chips);
            if (!Number.isSafeInteger(amount) || amount < 0 || !Number.isSafeInteger(total)) {
                console.error("チップ枚数は安全に扱える範囲の0以上の整数で入力してください。");
                return;
            }
            player.chipAdjustment.value = String(total);
            updateSettlementBalance();
        });
    }
    for (const button of player.scoreStickButtons) {
        button.addEventListener("click", () => {
            const amount = player.adjustment.valueAsNumber;
            const total = amount + Number(button.dataset.points);
            if (!Number.isSafeInteger(amount) || amount < 0 || !Number.isSafeInteger(total)) {
                console.error("点数は安全に扱える範囲の0以上の整数で入力してください。");
                return;
            }
            player.adjustment.value = String(total);
            updateSettlementBalance();
        });
    }
}

settlementButton.addEventListener("click", () => openSettlement("win"));
drawSettlementButton.addEventListener("click", () => openSettlement("draw"));

cancelSettlement.addEventListener("click", () => settlementDialog.close());

settlementForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const summary = getSettlementSummary();
    const chipSummary = chipUsageEnabled ? getChipSettlementSummary() : null;
    if (!summary || summary.difference !== 0n ||
        (chipUsageEnabled && (!chipSummary || chipSummary.difference !== 0n))) {
        updateSettlementBalance();
        console.error("精算を確定できません。入力点数と収支を確認してください。");
        return;
    }
    if (chipSummary) {
        players.forEach((player, index) => {
            player.chipCount = chipSummary.counts[index];
        });
    }
    updateScores(summary.scores);
    if (settlementType === "win") {
        updateDeposit(0);
    }
    resetRiichi();
    settlementDialog.close();
});
