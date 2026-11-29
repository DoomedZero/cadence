const sequencer = document.getElementById('sequencer');

const tracks = [

    {
        name: "Kick",
        src: "./samples/kick.wav",
        type: "sample",
        muted: false,
        solo: false
    },
    {
        name: "Snare",
        src: "./samples/snare.wav",
        type: "sample",
        muted: false,
        solo: false
    },
    {
        name: "Bass",
        src: "./samples/bass.mp3",
        type: "sample",
        muted: false,
        solo: false
    },
    {
        name: "Clap",
        src: "./samples/clap.mp3",
        type: "sample",
        muted: false,
        solo: false
    },
        {
        name: "Closed Hat",
        src: "./samples/hihat.wav",
        type: "sample",
        muted: false,
        solo: false
    },
    {
        name: "Open Hat",
        src: "./samples/open-hit-hat.mp3",
        type: "sample",
        muted: false,
        solo: false
    },
    {
        name: "Synth",
        src: "./samples/synth.mp3",
        type: "sample",
        muted: false,
        solo: false
    }
    
];

const steps = 16;

let sequencerState = tracks.map(() => Array(steps).fill(false));

// CADENCE AUDIO ENGINE 

const audio = new AudioContext();

const trackGains = [];
const trackPanners = [];

const masterGain = audio.createGain();
masterGain.gain.value = 0.8;
masterGain.connect(audio.destination);

tracks.forEach(() => {

    const gain = audio.createGain();
    const panner = audio.createStereoPanner();

    gain.connect(panner);
    panner.connect(masterGain);

    trackGains.push(gain);
    trackPanners.push(panner);

})

const loadedSounds = [];

const soundFiles = tracks.map(track => track.src);

tracks.forEach(async (track, trackIndex) => {

    const response = await fetch(track.src);
    const data = await response.arrayBuffer();

    loadedSounds[trackIndex] = await audio.decodeAudioData(data);

})

function playSample(trackIndex) {

    const player = audio.createBufferSource();
    player.buffer = loadedSounds[trackIndex];

    player.connect(trackGains[trackIndex]);
    player.start(0);

}

const bpmInput = document.getElementById('bpm-input');

bpmInput.value = 120;

let bpm = Number(bpmInput.value) || 120;

let isPlaying = false;
let currentStep = 0;
let timerID = null;

bpmInput.addEventListener("change", (e) => {

    let val = Number(e.target.value);

    if (val < 40) val = 40;

    if (val > 250) val = 250;

    bpmInput.value = val;
    bpm = val;

})

// UI

tracks.forEach((track, trackIndex) => {

    const trackRow = document.createElement('div');
    trackRow.classList.add('track-row');

    const trackInfo = document.createElement('div');
    trackInfo.classList.add('track-info');

    const trackName = document.createElement('div');
    trackName.classList.add('track-name');
    trackName.textContent = track.name;

    const trackControls = document.createElement('div');
    trackControls.classList.add('track-controls');

    const muteButton = document.createElement('button');
    muteButton.textContent = 'M';
    muteButton.classList.add('track-control');

    muteButton.addEventListener('click', () => {

        track.muted = !track.muted;
        muteButton.classList.toggle('muted', track.muted);

    })

    const soloButton = document.createElement('button');
    soloButton.textContent = 'S';
    soloButton.classList.add('track-control');

    soloButton.addEventListener('click', () => {

        track.solo = !track.solo;
        soloButton.classList.toggle('solo', track.solo);

    })

    const voulmeControl = document.createElement('label');
    voulmeControl.classList.add('slider-control');

    const volumeLabel = document.createElement('span');
    volumeLabel.textContent = 'VOL';
    volumeLabel.classList.add('slider-label');

    const volumeSlider = document.createElement('input');

    volumeSlider.type = 'range';
    volumeSlider.min = 0;
    volumeSlider.max = 1;
    volumeSlider.step = 0.01;
    volumeSlider.value = 1;

    volumeSlider.classList.add('track-volume');

    volumeSlider.addEventListener('input', () => {
        trackGains[trackIndex].gain.value = Number(volumeSlider.value);
    })

    voulmeControl.append(volumeLabel, volumeSlider);

    const panControl = document.createElement('label');
    panControl.classList.add('slider-control');


    const panLabel = document.createElement('span')
    panLabel.textContent = 'PAN';
    panLabel.classList.add('slider-label');

    const panSlider = document.createElement('input');

    panSlider.type = 'range';
    panSlider.min = -1;
    panSlider.max = 1;
    panSlider.step = 0.1;
    panSlider.value = 0;

    panSlider.classList.add('track-pan');

    panSlider.addEventListener('input', () => {
        trackPanners[trackIndex].pan.value = Number(panSlider.value)
    })

    panControl.append(panLabel, panSlider);

    trackControls.append(muteButton, soloButton, voulmeControl, panControl);
    trackInfo.append(trackName, trackControls);

    trackRow.appendChild(trackInfo);

    for (let i = 0; i < steps; i++) {

        const button = document.createElement('button');
        button.classList.add('step');

        button.dataset.track = trackIndex;
        button.dataset.step = i;

        button.addEventListener('click', (event) => {

            sequencerState[trackIndex][i] = !sequencerState[trackIndex][i];

            button.classList.toggle('active');

            const hasSolo = tracks.some(track => track.solo);

            if (!isPlaying && !track.muted && ( !hasSolo || track.solo )) playSample(trackIndex);

        })

        trackRow.appendChild(button);

    }

    sequencer.appendChild(trackRow);

})
// Play Logic

function playMusic() {

    const hasSolo = tracks.some(track => track.solo);

    document.querySelectorAll('.step.playing').forEach(btn => {
        btn.classList.remove('playing');
    });

    document.querySelectorAll(`.step[data-step="${currentStep}"]`).forEach(btn => {
        btn.classList.add('playing');
    });

    for (let trackIndex = 0; trackIndex < tracks.length; trackIndex++) {

        const track = tracks[trackIndex];

        if (sequencerState[trackIndex][currentStep]
            && !tracks[trackIndex].muted
            && (!hasSolo || track.solo)
        ) {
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

const masterVolume = document.getElementById('master-volume');
const masterVolumeValue = document.getElementById('master-volume-value');

masterVolume.addEventListener('input', () => {

    console.log("test")

    const volume = Number(masterVolume.value);

    masterGain.gain.value = volume;

    masterVolumeValue.textContent = 
    `${Math.round(volume * 100 )}%`
})