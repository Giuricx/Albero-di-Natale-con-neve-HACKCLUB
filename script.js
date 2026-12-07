const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

// audio
let audioCtx;
let ventoGain;

function initAudio() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    ventoGain = audioCtx.createGain();
    ventoGain.gain.value = 0.08;
    ventoGain.connect(audioCtx.destination);

    // vento continuo leggero
    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;

    whiteNoise.connect(filter);
    filter.connect(ventoGain);
    whiteNoise.start();
}

function suonoFiocco() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 800 + Math.random() * 600;
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
}

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight * 0.65;

window.addEventListener("mousemove", function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
});

let fiocchi = [];
let altezzaNeve = [];

function preparaNeve() {
    altezzaNeve = [];
    for (let i = 0; i < 120; i++) {
        altezzaNeve.push(4 + Math.random() * 10);
    }
}
preparaNeve();

function creaFiocco() {
    fiocchi.push({
        x: mouseX + (Math.random() - 0.5) * 90,
        y: mouseY - 25,
        raggio: 1.2 + Math.random() * 2.8,
        velocita: 0.7 + Math.random() * 1.8,
        oscillazione: Math.random() * 10
    });
}

function disegnaAlbero() {
    let centroX = canvas.width / 2;
    let baseY = canvas.height - 90;

    ctx.fillStyle = "#5c3a1e";
    ctx.fillRect(centroX - 14, baseY, 28, 38);

    ctx.fillStyle = "#1b7a38";
    ctx.beginPath();
    ctx.moveTo(centroX, baseY - 170);
    ctx.lineTo(centroX - 115, baseY + 5);
    ctx.lineTo(centroX + 115, baseY + 5);
    ctx.fill();

    ctx.fillStyle = "#229445";
    ctx.beginPath();
    ctx.moveTo(centroX, baseY - 240);
    ctx.lineTo(centroX - 85, baseY - 70);
    ctx.lineTo(centroX + 85, baseY - 70);
    ctx.fill();

    ctx.fillStyle = "#1a6e34";
    ctx.beginPath();
    ctx.moveTo(centroX, baseY - 300);
    ctx.lineTo(centroX - 55, baseY - 150);
    ctx.lineTo(centroX + 55, baseY - 150);
    ctx.fill();

    ctx.fillStyle = "#ffd966";
    ctx.beginPath();
    ctx.arc(centroX, baseY - 315, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff4d4d";
    ctx.beginPath();
    ctx.arc(centroX - 45, baseY - 55, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.arc(centroX + 38, baseY - 95, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(centroX - 12, baseY - 140, 5, 0, Math.PI * 2);
    ctx.fill();
}

function disegnaRagazza() {
    let x = mouseX;
    let y = mouseY;

    ctx.fillStyle = "#ffc2d4";
    ctx.beginPath();
    ctx.arc(x, y - 32, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e0314b";
    ctx.fillRect(x - 13, y - 16, 26, 38);

    ctx.fillStyle = "#c9182b";
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 42);
    ctx.lineTo(x + 17, y - 42);
    ctx.lineTo(x, y - 72);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 19, y - 44, 38, 6);
    ctx.beginPath();
    ctx.arc(x, y - 72, 6.5, 0, Math.PI * 2);
    ctx.fill();
}

function disegnaNeveTerra() {
    ctx.fillStyle = "#f4f7ff";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let i = 0; i < altezzaNeve.length; i++) {
        let x = (canvas.width / (altezzaNeve.length - 1)) * i;
        ctx.lineTo(x, canvas.height - altezzaNeve[i]);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.fill();
}

function loop() {
    ctx.fillStyle = "#101820";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    disegnaAlbero();
    disegnaNeveTerra();

    if (Math.random() < 0.55) creaFiocco();

    ctx.fillStyle = "#ffffff";
    for (let i = fiocchi.length - 1; i >= 0; i--) {
        let f = fiocchi[i];
        f.y += f.velocita;
        f.x += Math.sin(f.oscillazione + f.y * 0.015) * 0.45;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.raggio, 0, Math.PI * 2);
        ctx.fill();

        if (f.y > canvas.height - 8) {
            let indice = Math.floor((f.x / canvas.width) * (altezzaNeve.length - 1));
            if (altezzaNeve[indice] != null) {
                altezzaNeve[indice] = Math.min(altezzaNeve[indice] + 0.18, 55);
            }
            if (Math.random() < 0.3) suonoFiocco(); // suono occasionale
            fiocchi.splice(i, 1);
        }
    }

    if (fiocchi.length > 700) fiocchi.splice(0, fiocchi.length - 700);

    disegnaRagazza();
    requestAnimationFrame(loop);
}

// avvia audio al primo click (i browser lo richiedono)
window.addEventListener("click", function() {
    if (!audioCtx) initAudio();
}, { once: true });

loop();