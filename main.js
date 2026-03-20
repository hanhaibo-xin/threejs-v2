import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Setup

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.setZ(30);
camera.position.setX(-3);

renderer.render(scene, camera);

// Torus

const geometry = new THREE.TorusGeometry(10, 3, 16, 100);
const material = new THREE.MeshStandardMaterial({ color: 0xff6347 });
const torus = new THREE.Mesh(geometry, material);

scene.add(torus);

// Lights

const pointLight = new THREE.PointLight(0xffffff);
pointLight.position.set(5, 5, 5);

const ambientLight = new THREE.AmbientLight(0xffffff);
scene.add(pointLight, ambientLight);

// Helpers

// const lightHelper = new THREE.PointLightHelper(pointLight)
// const gridHelper = new THREE.GridHelper(200, 50);
// scene.add(lightHelper, gridHelper)

// const controls = new OrbitControls(camera, renderer.domElement);

// Stars with twinkling effect
const stars = [];
const starMaterials = [];

function addStar() {
  const geometry = new THREE.SphereGeometry(0.25, 24, 24);
  const material = new THREE.MeshStandardMaterial({ 
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.5
  });
  const star = new THREE.Mesh(geometry, material);

  const [x, y, z] = Array(3)
    .fill()
    .map(() => THREE.MathUtils.randFloatSpread(100));

  star.position.set(x, y, z);
  
  star.userData = {
    baseIntensity: Math.random() * 0.5 + 0.3,
    twinkleSpeed: Math.random() * 3 + 1,
    twinklePhase: Math.random() * Math.PI * 2,
    baseScale: Math.random() * 0.5 + 0.8
  };
  
  scene.add(star);
  stars.push(star);
  starMaterials.push(material);
}

Array(200).fill().forEach(addStar);

function updateStarsTwinkle(time) {
  stars.forEach((star, index) => {
    const { baseIntensity, twinkleSpeed, twinklePhase, baseScale } = star.userData;
    const twinkle = Math.sin(time * twinkleSpeed + twinklePhase);
    const intensity = baseIntensity + twinkle * 0.3;
    const scale = baseScale + twinkle * 0.2;
    
    starMaterials[index].emissiveIntensity = Math.max(0.1, intensity);
    star.scale.setScalar(Math.max(0.5, scale));
  });
}

// Background

const spaceTexture = new THREE.TextureLoader().load('space.jpg');
scene.background = spaceTexture;

// Avatar

const jeffTexture = new THREE.TextureLoader().load('jeff.png');

const jeff = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshBasicMaterial({ map: jeffTexture }));

scene.add(jeff);

// Moon

const moonTexture = new THREE.TextureLoader().load('moon.jpg');
const normalTexture = new THREE.TextureLoader().load('normal.jpg');

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(3, 32, 32),
  new THREE.MeshStandardMaterial({
    map: moonTexture,
    normalMap: normalTexture,
  })
);

scene.add(moon);

moon.position.z = 30;
moon.position.setX(-10);

jeff.position.z = -5;
jeff.position.x = 2;

// Scroll Progress Bar
const progressBar = document.getElementById('progress-bar');

function updateProgressBar() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrollPercent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  progressBar.style.width = scrollPercent + '%';
}

// Scroll Animation

function moveCamera() {
  const t = document.body.getBoundingClientRect().top;
  moon.rotation.x += 0.05;
  moon.rotation.y += 0.075;
  moon.rotation.z += 0.05;

  jeff.rotation.y += 0.01;
  jeff.rotation.z += 0.01;

  camera.position.z = t * -0.01;
  camera.position.x = t * -0.0002;
  camera.rotation.y = t * -0.0002;
  
  updateProgressBar();
}

document.body.onscroll = moveCamera;
moveCamera();

// Mouse Parallax Effect
let mouseX = 0;
let mouseY = 0;
let targetRotateX = 0;
let targetRotateY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX - windowHalfX) / windowHalfX;
  mouseY = (event.clientY - windowHalfY) / windowHalfY;
});

function updateJeffParallax() {
  targetRotateY = mouseX * 0.5;
  targetRotateX = mouseY * 0.5;
  
  jeff.rotation.x += (targetRotateX - jeff.rotation.x) * 0.05;
  jeff.rotation.y += (targetRotateY - jeff.rotation.y) * 0.05;
}

// Animation Loop

function animate() {
  requestAnimationFrame(animate);

  const time = performance.now() * 0.001;

  torus.rotation.x += 0.01;
  torus.rotation.y += 0.005;
  torus.rotation.z += 0.01;

  moon.rotation.x += 0.005;

  updateStarsTwinkle(time);
  updateJeffParallax();

  // controls.update();

  renderer.render(scene, camera);
}

animate();
