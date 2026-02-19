const socket = io();
const roomId = "aryan-room";

let localStream;
let peers = {};
let muted = false;
let deafened = false;

socket.emit('join-room', roomId);

navigator.mediaDevices.getUserMedia({ audio: true })
.then(stream => {
    localStream = stream;

    socket.on('user-connected', userId => {
        createPeer(userId, true);
    });

    socket.on('signal', data => {
        if (!peers[data.from]) {
            createPeer(data.from, false);
        }
        peers[data.from].signal(data.signal);
    });
});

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
