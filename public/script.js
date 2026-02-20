const socket = io();
const roomId = "aryan-room";

let localStream;
let peers = {};
let username;
let muted = false;
let deafened = false;

const joinBtn = document.getElementById("joinBtn");
const joinScreen = document.getElementById("joinScreen");
const vcScreen = document.getElementById("vcScreen");
const usersDiv = document.getElementById("users");

joinBtn.onclick = async () => {
    username = document.getElementById("username").value;
    if (!username) return alert("Enter name");

    joinScreen.style.display = "none";
    vcScreen.style.display = "block";

    localStream = await navigator.mediaDevices.getUserMedia({
    audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
    }
});


    addUser(socket.id, username);

    socket.emit('join-room', roomId);

    socket.on('user-connected', userId => {
        createPeer(userId, true);
    });

    socket.on('signal', data => {
        if (!peers[data.from]) {
            createPeer(data.from, false);
        }
        peers[data.from].signal(data.signal);
    });

    detectSpeaking();
};

function createPeer(userId, initiator) {
    const peer = new SimplePeer({
        initiator,
        trickle: false,
        stream: localStream
    });

    peer.on('signal', signal => {
        socket.emit('signal', {
            to: userId,
            signal
        });
    });

    peer.on('stream', stream => {
        const audio = document.createElement('audio');
        audio.srcObject = stream;
        audio.autoplay = true;
        document.body.appendChild(audio);
    });

    peers[userId] = peer;
}

function addUser(id, name) {
    const div = document.createElement("div");
    div.className = "user";
    div.id = "user-" + id;
    div.innerText = name;
    usersDiv.appendChild(div);
}

function detectSpeaking() {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    const mic = audioContext.createMediaStreamSource(localStream);

    mic.connect(analyser);
    analyser.fftSize = 256;

    const data = new Uint8Array(analyser.frequencyBinCount);

    function check() {
        analyser.getByteFrequencyData(data);
        let volume = data.reduce((a,b)=>a+b) / data.length;

        const myDiv = document.getElementById("user-" + socket.id);

        if (volume > 20) {
            myDiv.classList.add("speaking");
        } else {
            myDiv.classList.remove("speaking");
        }

        requestAnimationFrame(check);
    }

    check();
}

document.getElementById('mute').onclick = () => {
    muted = !muted;
    localStream.getAudioTracks()[0].enabled = !muted;
};

document.getElementById('deafen').onclick = () => {
    deafened = !deafened;
    document.querySelectorAll("audio").forEach(a => {
        a.muted = deafened;
    });

};
