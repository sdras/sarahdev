const KEY = 'midnight-mischief-progress-v2';
export function cleanProgress(value) {
  return {
    bins: [...new Set(Array.isArray(value?.bins) ? value.bins.filter(id => Number.isInteger(id) && id >= 0 && id < 3) : [])],
    house: value?.house === true,
    cat: value?.cat === true,
  };
}
export function missionView(value) {
  const state = cleanProgress(value);
  const snacks = state.bins.length;
  return { snacks, total: Number(snacks === 3) + Number(state.house) + Number(state.cat),
    rows: [
      { id: 'bin', done: snacks === 3, status: `${snacks} / 3 · bin, alley & porch` },
      { id: 'house', done: state.house, status: state.house ? 'Dinner borrowed' : 'Find the little pink house' },
      { id: 'cat', done: state.cat, status: state.cat ? 'Friends, probably' : 'Follow the little pawprints' },
    ] };
}
export function createProgress(storage) {
  let state = cleanProgress(null);
  try { state = cleanProgress(JSON.parse(storage?.getItem(KEY) || 'null')); } catch {}
  const listeners = new Set();
  const snapshot = () => cleanProgress(state);
  function emit() {
    try { storage?.setItem(KEY, JSON.stringify(state)); } catch {}
    for (const listener of listeners) listener(snapshot(), missionView(state));
  }
  return {
    snapshot,
    subscribe(listener) { listeners.add(listener); listener(snapshot(), missionView(state)); return () => listeners.delete(listener); },
    collect(id) {
      if (!Number.isInteger(id) || id < 0 || id > 2 || state.bins.includes(id)) return false;
      state.bins.push(id); emit(); return true;
    },
    complete(id) {
      if (!['house', 'cat'].includes(id) || state[id]) return false;
      state[id] = true; emit(); return true;
    },
    reset() { state = cleanProgress(null); emit(); },
  };
}
