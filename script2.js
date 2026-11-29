const sequencer = document.getElementById('sequencer');

const tracks = ["Kick", "Snare", "Hi hat", "Open Hit Hat", "Clap", "Bass", "c#6", "Synth"];
const steps = 16;

let sequencerState = tracks.map(() => Array(steps).fill(false));

// CADENCE AUDIO ENGINE 

const audio = new AudioContext(); // Web Audio API audio context to generate, route, and process sound in the browser
const loadedSounds = [];

const soundFiles = [
    './samples/kick.wav',
    './samples/snare.wav',
    './samples/hihat.wav',
    './samples/open-hit-hat.mp3',
    './samples/clap.mp3',
    './samples/bass.mp3',
    './samples/cs6.mp3',
    './samples/synth.mp3'
]

const bpmInput = document.getElementById('bpm-input');

bpmInput.value = 120;

let bpm = Number(bpmInput.value) || 120;

let isPlaying = false;
let currentStep = 0;
let timerID = null;

soundFiles.forEach(async (filePath, trackIndex) => {

    const response = await fetch(filePath);
    const data = await response.arrayBuffer();

    loadedSounds[trackIndex] = await audio.decodeAudioData(data);

})

function playSample(trackIndex) {

    const player = audio.createBufferSource();
    player.buffer = loadedSounds[trackIndex];
    player.connect(audio.destination);
    player.start(0);

}


bpmInput.addEventListener("change", (e) => {

    let val = Number(e.target.value);

    if (val < 40) val = 40;

    if (val > 250) val = 250;

    bpmInput.value = val;
    bpm = val;

})

// UI

tracks.forEach((track, trackIndex) => {

    const trackName = document.createElement('div');
    trackName.textContent = track
    trackName.classList.add('track-name');
    sequencer.appendChild(trackName);

    for (let i = 0; i < steps; i++) {

        const button = document.createElement('button');

        button.classList.add('step');

        button.dataset.track = trackIndex;
        button.dataset.step = i;

        button.addEventListener('click', (event) => {

            if (!isPlaying) playSample(trackIndex);

            sequencerState[trackIndex][i] = !sequencerState[trackIndex][i];

            button.classList.toggle('active');

        })

        sequencer.appendChild(button);

    }

})

// Play Logic

function playMusic() {

    document.querySelectorAll('.step.playing').forEach(btn => {
        btn.classList.remove('playing');
    });

    document.querySelectorAll(`.step[data-step="${currentStep}"]`).forEach(btn => {
        btn.classList.add('playing');
    });

    for (let trackIndex = 0; trackIndex < tracks.length; trackIndex++) {
        if (sequencerState[trackIndex][currentStep]) {
            playSample(trackIndex);
        }
    }

    currentStep = (currentStep + 1) % steps;

    const stepTime = (60 / bpm / 4) * 1000;

    timerID = setTimeout(playMusic, stepTime);

}

const playButton = document.getElementById('play');

playButton.addEventListener('click', () => {

    if (audio.state === 'suspended') audio.resume();

    isPlaying = !isPlaying

    if (isPlaying) {
        playButton.textContent = 'Pause';
        playMusic();
    }
    else {
        clearTimeout(timerID);
        playButton.textContent = 'Play';
    }
})

const resetButton = document.getElementById('reset');

resetButton.addEventListener('click', () => {
    if (audio.state === 'suspended') audio.resume();

    clearTimeout(timerID);
    currentStep = 0;

    document.querySelectorAll('.step.playing').forEach(btn => {
        btn.classList.remove('playing');
    });

    if (isPlaying) {
        isPlaying = !isPlaying
        playButton.textContent = 'Play';
    }

});

const clearButton = document.getElementById('clear');

clearButton.addEventListener('click', () => {

    sequencerState = tracks.map(() => Array(steps).fill(false));

    document.querySelectorAll('.active').forEach(element => {
        element.classList.remove('active');
    });


})