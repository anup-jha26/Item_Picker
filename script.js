// Data Pool & Constants
let dataPool = [];
const gibberishChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>";
let currentIndex = null;

// UI References
const viewConfig = document.getElementById("config-view");
const viewDecrypt = document.getElementById("decryption-view");
const textInput = document.getElementById("matrix-input");
const screenOutput = document.getElementById("output-screen");

// Tool Controls
const btnShuffle = document.getElementById("btn-shuffle");
const btnSpeed = document.getElementById("btn-speed");
const speedDropdown = document.getElementById("speed-dropdown");
const sliderSpeed = document.getElementById("timer-slider");
const displaySpeed = document.getElementById("timer-display");

// Action Buttons
const btnInit = document.getElementById("btn-initialize");
const btnTrigger = document.getElementById("btn-trigger");
const btnModify = document.getElementById("btn-modify");

// Dialog Overlay
const overlay = document.getElementById("decision-overlay");
const dialogResult = document.getElementById("dialog-result");
const btnRetain = document.getElementById("btn-retain");
const btnDiscard = document.getElementById("btn-discard");

// --- UTILITIES ---

const parseInput = () => textInput.value.split('\n').map(val => val.trim()).filter(val => val);

// --- CONFIGURATION PHASE ---

btnShuffle.addEventListener("click", () => {
    const list = parseInput();
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    textInput.value = list.join('\n');
});

btnSpeed.addEventListener("click", () => speedDropdown.classList.toggle("hidden"));

sliderSpeed.addEventListener("input", (e) => {
    displaySpeed.innerText = parseFloat(e.target.value).toFixed(1);
});

btnInit.addEventListener("click", () => {
    dataPool = parseInput();
    if (dataPool.length === 0) return alert("System requires at least one data entry.");

    viewConfig.classList.add("hidden");
    speedDropdown.classList.add("hidden");
    viewDecrypt.classList.remove("hidden");

    screenOutput.innerText = "READY???";
    btnTrigger.disabled = false;
    btnTrigger.innerText = "Trigger Selection";
});

// --- DECRYPTION PHASE ---

btnTrigger.addEventListener("click", () => {
    if (dataPool.length === 0) {
        screenOutput.innerText = "POOL DEPLETED";
        return;
    }

    currentIndex = Math.floor(Math.random() * dataPool.length);
    const finalWord = dataPool[currentIndex].toUpperCase();

    btnTrigger.disabled = true;
    btnModify.disabled = true;

    const durationMs = parseFloat(sliderSpeed.value) * 1000;
    const tickRate = 30;
    const stepRatio = finalWord.length / (durationMs / tickRate);

    let charsRevealed = 0;

    const cipherEffect = setInterval(() => {
        screenOutput.innerText = finalWord.split("").map((char, i) => {
            if (i < charsRevealed) return char;
            if (char === " ") return " ";
            return gibberishChars[Math.floor(Math.random() * gibberishChars.length)];
        }).join("");

        if (charsRevealed >= finalWord.length) {
            clearInterval(cipherEffect);
            setTimeout(() => showDecisionDialog(finalWord), 250);
        }
        charsRevealed += stepRatio;
    }, tickRate);
});

btnModify.addEventListener("click", () => {
    textInput.value = dataPool.join('\n');
    viewDecrypt.classList.add("hidden");
    viewConfig.classList.remove("hidden");
});

// --- DECISION HANDLING ---

const showDecisionDialog = (resultText) => {
    dialogResult.innerText = resultText;
    overlay.classList.remove("hidden");
};

const resolveDialog = () => {
    overlay.classList.add("hidden");
    btnTrigger.disabled = false;
    btnModify.disabled = false;
    currentIndex = null;

    if (dataPool.length === 0) {
        screenOutput.innerText = "ALL DATA PROCESSED";
        btnTrigger.disabled = true;
    } else {
        screenOutput.innerText = "READY???";
    }
};

btnRetain.addEventListener("click", resolveDialog);

btnDiscard.addEventListener("click", () => {
    if (currentIndex !== null) dataPool.splice(currentIndex, 1);
    resolveDialog();
});