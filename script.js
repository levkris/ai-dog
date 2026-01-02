import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const textureLoader = new THREE.TextureLoader();
const clock = new THREE.Clock();

const woofSounds = [
    'sounds/woof/dog-1.mp3',
    'sounds/woof/dog-2.mp3',
    'sounds/woof/dog-3.mp3',
    'sounds/woof/dog-4.mp3'
];

let isTalking = false;
let neck3_002
let neckOriginalX
let analyser;
let dataArray;


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.physicallyCorrectLights = true;
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

const loader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');
loader.setDRACOLoader(dracoLoader);

const dog = await loader.loadAsync('models/dog/source/dog.glb');
scene.add(dog.scene);

const mixer = new THREE.AnimationMixer(dog.scene);
const clip = dog.animations[0];
const action = mixer.clipAction(clip);
action.play();

const house = await loader.loadAsync('models/house/house.glb');
scene.add(house.scene);
house.scene.scale.setScalar(1);

dog.scene.traverse((child) => {
if (!child.isMesh || !child.material) return;
const mat = child.material;
if (mat.map) {
    mat.map.colorSpace = THREE.SRGBColorSpace;
}
if (mat.specularGlossinessMap) {
    mat.specularGlossinessMap.colorSpace = THREE.NoColorSpace;
}
mat.needsUpdate = true;
});

renderer.compile(scene, camera);

const box = new THREE.Box3().setFromObject(dog.scene);
const center = box.getCenter(new THREE.Vector3());
const size = box.getSize(new THREE.Vector3()).length();
dog.scene.position.sub(center);

const yAmount = 6.345;
const xAmount = 5;
const zAmount = 5;

const houseBox = new THREE.Box3().setFromObject(house.scene);
const houseCenter = houseBox.getCenter(new THREE.Vector3());
house.scene.position.sub(houseCenter);
house.scene.position.z = -size * 0.8;

const angle = Math.PI / 4;

const pivot = new THREE.Group();
pivot.add(dog.scene);
pivot.position.set(xAmount, -yAmount, zAmount);
pivot.rotation.y = angle;
scene.add(pivot);

camera.near = size / 100;
camera.far = size * 100;
camera.updateProjectionMatrix();
camera.position.set(
    pivot.position.x, 
    size * 0.3 + pivot.position.y, 
    size * 1.2 + pivot.position.z
);
camera.position.sub(pivot.position);
camera.position.applyAxisAngle(
new THREE.Vector3(0, 1, 0), 
angle
);
camera.position.add(pivot.position);

camera.lookAt(pivot.position);

textureLoader.load('skyboxes/day.png', (texture) => {
texture.mapping = THREE.EquirectangularReflectionMapping;
texture.colorSpace = THREE.SRGBColorSpace;

texture.center.set(0.5, 0.5);
texture.rotation = Math.PI;

scene.background = texture;
scene.environment = texture;
});

const body = dog.scene.getObjectByName('Body');

if (body) {
    const back = body.getObjectByName('Back');
    const torso = back?.getObjectByName('Torso');
    const torso2 = torso?.getObjectByName('Torso2');
    const torso3 = torso2?.getObjectByName('Torso3');
    const neck1 = torso3?.getObjectByName('Neck1');
    const neck2 = neck1?.getObjectByName('Neck2');
    const neck3 = neck2?.getObjectByName('Neck3');
    const neck3_001 = neck3?.getObjectByName('Neck3001');
    neck3_002 = neck3_001?.getObjectByName('Neck3002');
    neckOriginalX = neck3_002.rotation.x;
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    mixer.update(delta);

    renderer.render(scene, camera);
}
animate();

function speakTextWithNeck(text) {
    puter.ai.txt2speech(text, { provider: "openai" })
    .then(audio => {
        const audioCtx = new (window.AudioContext||window.webkitAudioContext)();

        if (audioCtx.state === 'suspended') audioCtx.resume();

        const source = audioCtx.createMediaElementSource(audio);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        const dataArray = new Uint8Array(analyser.fftSize);

        source.connect(analyser);
        analyser.connect(audioCtx.destination);

        isTalking = true;
        audio.play();

        audio.onended = () => {
            isTalking = false;
            if (neck3_002) neck3_002.rotation.x = neckOriginalX;
        };

        function animateNeck() {
            if (!isTalking) return;
            analyser.getByteTimeDomainData(dataArray);

            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += Math.abs(dataArray[i] - 128);
            const avg = sum / dataArray.length;
            if (neck3_002) neck3_002.rotation.x = neckOriginalX - (avg / 64) * 0.9;
            console.log(neck3_002.rotation.x);

            requestAnimationFrame(animateNeck);
            renderer.render(scene, camera);
        }

        animateNeck();
    })
    .catch(err => console.error("Puter TTS error:", err));
}
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
function playWoof() {
    const audio = new Audio(woofSounds[Math.floor(Math.random() * woofSounds.length)]);
    audio.play();
}

const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.continuous = true;
recognition.lang = "en-US";
recognition.interimResults = false;
recognition.maxAlternatives = 1;
let speech = new SpeechSynthesisUtterance();
const startBtn = document.getElementById('startBtn');
const micIcon = document.querySelector('.mic-icon');

let isListening = false;

startBtn.addEventListener('click', () => {
    if (isListening) {
    recognition.stop();
    isListening = false;
    micIcon.classList.remove('filled');
    } else {
    try {
        recognition.start();
        isListening = true;
        micIcon.classList.add('filled');
    } catch (error) {
        console.error('Failed to start:', error);
    }
    }
});

recognition.onresult = async (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript;
    recognition.stop();
    isListening = false;
    micIcon.classList.remove('filled');

    try {
        const messages = [
            {
                role: 'system',
                content: 'You are a friendly talking dog. Keep your answers very short and concise since they will be spoken aloud using text-to-speech. Act like a dog would talk - enthusiastic, loyal, and simple. Do not use markdown formatting, bullet points, lists, or emojis. Just give plain text responses. Be conversational and warm like a dog would be. Always talk english.'
            },
            {
                role: 'user',
                content: transcript
            }
        ];

        const aiResponse = await puter.ai.chat(JSON.stringify(messages), {
            model: 'gpt-4o'
        });

        let aiText = aiResponse.message?.content || '';

        if (/woof/i.test(aiText)) {
            playWoof();
            aiText = aiText.replace(/woof/gi, '');
        }

        if (aiText.trim()) {
            speakTextWithNeck(aiText);
        }

    } catch (error) {
        console.error('API Error:', error);
    }
};

speech.onstart = () => {
    isTalking = true;
};

speech.onend = () => {
    isTalking = false;
    if (neck3_002) neck3_002.rotation.x = neckOriginalX;
};

speechSynthesis.onvoiceschanged = () => {
    console.log('Available voices:', speechSynthesis.getVoices());
};

recognition.onend = () => {
    if (isListening) {
    try {
        recognition.start();
    } catch (error) {
        console.error('Failed to restart:', error);
        isListening = false;
        startBtn.textContent = 'Start Listening';
        startBtn.style.background = '#4CAF50';
    }
    }
};

recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error);
    
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
    isListening = false;
    startBtn.textContent = 'Start Listening';
    startBtn.style.background = '#4CAF50';
    } else if (event.error === 'no-speech') {
    console.log('No speech detected.');
    } else {
    console.error('Speech recognition error:', event.error);
    }
};