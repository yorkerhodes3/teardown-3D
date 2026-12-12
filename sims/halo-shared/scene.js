import * as THREE from 'three';
import {device} from './device-data.mjs';

export function createHaloScene(canvas, onPick) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#edf0f2');
  scene.add(new THREE.HemisphereLight('#ffffff', '#9ca7b1', 2.2));

  const key = new THREE.DirectionalLight('#ffffff', 3.2);
  key.position.set(-3, 5, -4);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#d8e6ef', 1.4);
  fill.position.set(3, 2, 4);
  scene.add(fill);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshStandardMaterial({color: '#e1e5e9', roughness: 1}),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.42;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  camera.position.set(2.4, 1.9, -3.4);
  camera.lookAt(0, 0.02, 0);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pickables = [];
  const groups = new Map();
  const meshes = new Map();

  for (const part of device.parts) {
    const group = new THREE.Group();
    group.name = part.id;
    group.visible = false;
    const shape = part.geometry;
    const meshGeometry = shape.shape === 'cylinder'
      ? new THREE.CylinderGeometry(Math.max(shape.size[0], shape.size[2]) / 2, Math.max(shape.size[0], shape.size[2]) / 2, shape.size[1], 24)
      : new THREE.BoxGeometry(...shape.size);
    const positions = shape.instances || [shape.position];
    for (const position of positions) {
      const material = new THREE.MeshStandardMaterial({
        color: shape.color || '#9aa3ad',
        metalness: 0.18,
        roughness: 0.58,
        emissive: '#000000',
      });
      const mesh = new THREE.Mesh(meshGeometry, material);
      mesh.position.set(...position);
      mesh.userData.partId = part.id;
      group.add(mesh);
      pickables.push(mesh);
      if (!meshes.has(part.id)) meshes.set(part.id, []);
      meshes.get(part.id).push(mesh);
    }
    scene.add(group);
    groups.set(part.id, group);
  }

  let selected = null;
  let stageIndex = 0;
  const setSelected = (id) => {
    selected = id;
    for (const [partId, partMeshes] of meshes) {
      for (const mesh of partMeshes) {
        mesh.material.emissive.set(partId === selected ? '#087e72' : '#000000');
        mesh.material.emissiveIntensity = partId === selected ? 0.32 : 0;
      }
    }
  };

  const setStage = (stage) => {
    stageIndex = stage.index;
    const revealed = new Set(stage.revealIds);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [id, group] of groups) {
      const wasVisible = group.visible;
      group.visible = revealed.has(id);
      group.position.set(id === 'metal-cover' && stage.index > 0 ? 1.25 : 0, 0, 0);
      if (!wasVisible && group.visible) {
        group.scale.setScalar(reducedMotion ? 1 : 0.82);
        if (reducedMotion) delete group.userData.revealStart;
        else group.userData.revealStart = performance.now();
      }
    }
    // Keep the enclosure visible but translucent so revealed internals remain inspectable.
    const assembled = stage.index === 0;
    const transparent = !assembled;
    for (const mesh of meshes.get('enclosure') || []) {
      if (mesh.material.transparent !== transparent) {
        mesh.material.transparent = transparent;
        mesh.material.needsUpdate = true;
      }
      mesh.material.opacity = assembled ? 1 : 0.12;
      mesh.material.depthWrite = assembled;
    }
  };

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const pick = (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false).find(({object}) =>
      object.parent.visible && !(stageIndex > 0 && object.userData.partId === 'enclosure'),
    );
    if (hit) onPick(hit.object.userData.partId);
  };
  canvas.addEventListener('click', pick);

  const animate = () => {
    const now = performance.now();
    for (const group of groups.values()) {
      if (group.userData.revealStart === undefined) continue;
      const progress = Math.min(1, (now - group.userData.revealStart) / 380);
      const eased = 1 - (1 - progress) ** 3;
      group.scale.setScalar(0.82 + eased * 0.18);
      if (progress === 1) delete group.userData.revealStart;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  resize();
  requestAnimationFrame(animate);
  new ResizeObserver(resize).observe(canvas);

  return {resize, setStage, setSelected};
}
