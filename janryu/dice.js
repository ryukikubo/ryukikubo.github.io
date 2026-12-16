"use strict";

const pipPositions = [
    [[2, 2]],
    [[1, 1], [3, 3]],
    [[1, 1], [2, 2], [3, 3]],
    [[1, 1], [1, 3], [3, 1], [3, 3]],
    [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
    [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]]
];

const rollButtons = document.querySelectorAll(".outer-button");
const dice = document.querySelectorAll(".die");
const result = document.getElementById("dice-result");
const diceBitOneButton = document.getElementById("dice-bit-one");
const diceBitZeroButton = document.getElementById("dice-bit-zero");
const forcedDiceStatus = document.getElementById("forced-dice-status");
const table = document.querySelector(".table");
const diceStyles = ["classic", "red", "black", "jade", "sakura"];
const diceOrbitDuration = 650;
let rollGeneration = 0;
let rollFrame = null;
let diceStyleIndex = 0;
let diceBits = "";

function appendDiceBit(bit) {
    if (diceBits.length === 4) {
        forcedDiceStatus.textContent = "4桁まで入力できます。";
        return;
    }
    diceBits += bit;
    const total = parseInt(diceBits, 2);
    forcedDiceStatus.textContent = diceBits.length === 4
        ? total >= 2 && total <= 12
            ? `入力 ${diceBits}。次のサイコロの合計は${total}です。`
            : `入力 ${diceBits} は無効です。通常の抽選になります。`
        : `入力 ${diceBits}。4桁入力してください。`;
}

diceBitOneButton.addEventListener("click", () => appendDiceBit("1"));
diceBitZeroButton.addEventListener("click", () => appendDiceBit("0"));

function takeForcedDiceValues() {
    const total = diceBits.length === 4 ? parseInt(diceBits, 2) : 0;
    diceBits = "";
    forcedDiceStatus.textContent = "";
    if (total < 2 || total > 12) return null;
    const min = Math.max(1, total - 6);
    const max = Math.min(6, total - 1);
    const first = min + Math.floor(Math.random() * (max - min + 1));
    return [first, total - first];
}

for (const label of document.querySelectorAll(".round-suffix")) {
    label.addEventListener("click", () => {
        diceStyleIndex = (diceStyleIndex + 1) % diceStyles.length;
        document.body.dataset.diceStyle = diceStyles[diceStyleIndex];
    });
}

function showDie(die, value) {
    const pips = pipPositions[value - 1].map(([row, column]) => {
        const pip = document.createElement("span");
        pip.style.gridArea = `${row} / ${column}`;
        return pip;
    });

    die.replaceChildren(...pips);
    die.dataset.value = value;
    die.setAttribute("aria-label", `サイコロ、${value}の目`);
}

function cancelDiceRoll() {
    rollGeneration++;
    if (rollFrame !== null) {
        cancelAnimationFrame(rollFrame);
        rollFrame = null;
    }
}

function finishDiceRoll(generation, facesAlreadyRolled = false, forcedValues = null) {
    if (generation !== rollGeneration) {
        return;
    }
    cancelDiceRoll();
    const values = Array.from(dice, (die, index) => {
        const value = forcedValues !== null ? forcedValues[index] : facesAlreadyRolled ? Number(die.dataset.value) : Math.floor(Math.random() * 6) + 1;
        if (!facesAlreadyRolled || (forcedValues !== null && Number(die.dataset.value) !== value)) {
            showDie(die, value);
        }
        return value;
    });
    result.textContent = `サイコロの出目は${values[0]}と${values[1]}です。`;
}

function animateDiceFaces(animation, generation, forcedValues) {
    for (const die of dice) {
        showDie(die, Math.floor(Math.random() * 6) + 1);
    }
    let lastStep = 0;
    function updateFaces() {
        if (generation !== rollGeneration) {
            return;
        }
        const time = animation.currentTime || 0;
        if (time >= diceOrbitDuration) {
            if (forcedValues !== null) {
                dice.forEach((die, index) => showDie(die, forcedValues[index]));
            }
            rollFrame = null;
            return;
        }
        const step = Math.floor(time / 110);
        if (step !== lastStep) {
            lastStep = step;
            for (const die of dice) {
                const current = Number(die.dataset.value);
                const next = ((current + Math.floor(Math.random() * 5)) % 6) + 1;
                showDie(die, next);
            }
        }
        rollFrame = requestAnimationFrame(updateFaces);
    }
    rollFrame = requestAnimationFrame(updateFaces);
    animation.finished.then(
        () => finishDiceRoll(generation, true, forcedValues),
        () => finishDiceRoll(generation, true, forcedValues)
    );
}

function resetDice() {
    cancelDiceRoll();
    diceBits = "";
    forcedDiceStatus.textContent = "";
    for (const button of rollButtons) {
        button.setAttribute("aria-pressed", "false");
        button.classList.remove("press-animation");
    }
    for (const die of dice) {
        die.classList.remove("roll-animation");
        showDie(die, 1);
    }
    result.textContent = "";
}

for (const button of rollButtons) {
    button.addEventListener("click", () => {
        cancelDiceRoll();
        const forcedValues = takeForcedDiceValues();
        const previousButton = Array.from(rollButtons).find((rollButton) =>
            rollButton.getAttribute("aria-pressed") === "true"
        );
        if (button.classList.contains(startingDealer)) {
            if (getRoundLabel() === "東一局" && honbaCount === 0) {
                playProgressVoice("gameStart");
            }
            if (southVoicePending) {
                southVoicePending = false;
                playProgressVoice("intoSouth");
            }
        }
        selectRoundDealer(button);
        if (previousButton && previousButton !== button) {
            resetIndicator();
        }
        if (isFinalRound() && honbaCount === 0) {
            playProgressVoice("ohrasu");
        }
        for (const rollButton of rollButtons) {
            rollButton.setAttribute("aria-pressed", String(rollButton === button));
            rollButton.classList.remove("press-animation");
        }
        for (const die of dice) {
            die.classList.remove("roll-animation");
        }

        void table.offsetWidth;
        button.classList.add("press-animation");
        for (const die of dice) {
            die.classList.add("roll-animation");
        }

        const generation = rollGeneration;
        const animation = dice[0].getAnimations().find((item) => item.animationName === "dice-roll");
        if (animation) {
            result.textContent = "サイコロを振っています。";
            animateDiceFaces(animation, generation, forcedValues);
        } else {
            finishDiceRoll(generation, false, forcedValues);
        }
    });
}
