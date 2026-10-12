import * as T from './vendor/three.module.js';
export function createCameraRig(camera, canvas) {
  const target = new T.Vector3(-3, 0, 0);
  const offset = new T.Vector3();
  const pan = new T.Vector3();
  let yaw = .69, pitch = .65, distance = 51, follow = false, mode = 'orbit', cinema = null;
  const pointers = new Map();
  const clamp = T.MathUtils.clamp;
  const setManual = () => { follow = false; cinema = null; document.querySelector('#camera-follow').setAttribute('aria-pressed', 'false'); };
  function panBy(dx, dy) {
    const scale = distance * .0015;
    target.x += (-Math.cos(yaw) * dx - Math.sin(yaw) * dy) * scale;
    target.z += (Math.sin(yaw) * dx - Math.cos(yaw) * dy) * scale;
    target.x = clamp(target.x, -13, 13); target.z = clamp(target.z, -12, 12);
  }
  function orbit(dx, dy) { yaw -= dx * .006; pitch = clamp(pitch + dy * .004, .4, 1.25); }
  function zoom(delta) { distance = clamp(distance * Math.exp(delta), 9, 65); }
  function gesture() {
    const p = [...pointers.values()];
    if (p.length < 2) return null;
    return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) };
  }
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    if (![0, 1, 2].includes(e.button)) return;
    canvas.focus(); canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.shiftKey || e.button !== 0 || mode === 'pan' });
  });
  canvas.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const before = gesture(), dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!dx && !dy) return;
    setManual(); canvas.classList.add('dragging');
    p.x = e.clientX; p.y = e.clientY;
    const after = gesture();
    if (before && after) { panBy(after.x - before.x, after.y - before.y); if (before.d > 0 && after.d > 0) zoom(Math.log(before.d / after.d)); }
    else if (p.pan) panBy(dx, dy); else orbit(dx, dy);
  });
  function release(e) { pointers.delete(e.pointerId); if (!pointers.size) canvas.classList.remove('dragging'); }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, release);
  window.addEventListener('blur', () => { pointers.clear(); canvas.classList.remove('dragging'); });
  canvas.addEventListener('wheel', e => { e.preventDefault(); setManual(); zoom(clamp(e.deltaY, -100, 100) * .0017); }, { passive: false });
  document.querySelectorAll('[data-camera-mode]').forEach(button => {
    button.onclick = () => { mode = button.dataset.cameraMode; document.querySelectorAll('[data-camera-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === button))); canvas.dataset.cameraMode = mode; };
  });
  document.querySelector('#zoom-in').onclick = () => { setManual(); zoom(-.18); };
  document.querySelector('#zoom-out').onclick = () => { setManual(); zoom(.18); };
  document.querySelector('#camera-follow').onclick = () => { follow = true; cinema = null; distance = 30; document.querySelector('#camera-follow').setAttribute('aria-pressed', 'true'); };
  document.querySelector('#camera-home').onclick = () => { setManual(); yaw = .69; pitch = .65; distance = 46; target.set(0, 0, 0); };
  const pad = document.querySelector('#camera-pad');
  pad.addEventListener('keydown', e => {
    const directions = { ArrowLeft: [-36, 0], ArrowRight: [36, 0], ArrowUp: [0, -36], ArrowDown: [0, 36] };
    if (!directions[e.code]) return;
    e.preventDefault(); setManual(); (mode === 'pan' ? panBy : orbit)(...directions[e.code]);
  });
  return {
    start() { if(cinema){yaw=.69;pitch=.65;}cinema=null;follow = true; distance = 31; document.querySelector('#camera-follow').setAttribute('aria-pressed', 'true'); },
    encounter(point) { cinema = { point: point.clone(), time: 10.5 }; target.copy(point); yaw = .04; pitch = .78; distance = innerWidth < 800 ? 16 : 12; },
    room(point) { cinema = {point:point.clone(),time:Infinity};target.copy(point);yaw=0;pitch=1.02;distance=10; },
    update(dt, player, advance=true) {
      if (cinema) { if(advance)cinema.time -= dt; target.copy(cinema.point); if (cinema.time <= 0) { cinema = null; follow = true; distance = 29; yaw = .69; pitch = .68; document.querySelector('#camera-follow').setAttribute('aria-pressed', 'true'); } }
      else if (follow) target.lerp(new T.Vector3(player.x, .5, player.z), 1 - Math.exp(-dt * 2.5));
      const mobile = innerWidth < 800 ? 1.16 : 1;
      offset.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance * mobile);
      camera.position.lerp(target.clone().add(offset), 1 - Math.exp(-dt * 5));
      pan.lerp(target, 1 - Math.exp(-dt * 6)); camera.lookAt(pan);
      canvas.dataset.camera = JSON.stringify({ yaw: +yaw.toFixed(2), pitch: +pitch.toFixed(2), distance: +distance.toFixed(2), x: +target.x.toFixed(2), z: +target.z.toFixed(2), mode, follow });
    },
    movement(dx, dz) {
      // Screen-relative controls remain intuitive after the camera rotates.
      const dir = camera.getWorldDirection(new T.Vector3()); dir.y = 0; dir.normalize();
      return new T.Vector3(-dir.z * dx + dir.x * -dz, 0, dir.x * dx + dir.z * -dz);
    },
  };
}
