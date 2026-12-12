/** Select exactly one prerecorded camera path per entrance; never touch battle RNG. */
(function (root) {
  'use strict';
  const styles = Object.freeze(['original', 'aerial', 'diagonal']);
  function drawCameraIndex() {
    if (!root.crypto?.getRandomValues) return Math.floor(Math.random() * styles.length);
    const max = 0x100000000, limit = max - max % styles.length;
    const roll = new Uint32Array(1);
    do { root.crypto.getRandomValues(roll); } while (roll[0] >= limit);
    return roll[0] % styles.length;
  }
  // Each camera path ships a 1920 master and a lighter 1280 cut ("-m").
  const lite = path => path.replace(/\.(webm|mp4)$/, '-m.$1');
  function choose(arena, override, draw = drawCameraIndex) {
    const id = styles.includes(override) ? override : styles[draw()] || styles[0];
    const base = id === 'original' ? 'intro' : 'intro-' + id;
    const webm = arena.webm.replace(/intro\.webm$/, base + '.webm');
    const mp4 = arena.mp4.replace(/intro\.mp4$/, base + '.mp4');
    return { id, webm, mp4, lite: { webm: lite(webm), mp4: lite(mp4) } };
  }
  const api = Object.freeze({ styles, choose });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.BeastBrawl = root.BeastBrawl || {}).Intros = api;
})(globalThis);
