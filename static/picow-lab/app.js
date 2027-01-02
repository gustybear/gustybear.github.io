(function () {
  'use strict';
  const M = window.PicoLabModel;
  const $ = (id) => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value; };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  let pongTimer = null, clockTimer = null;
  let low = 8000, high = 56000;
  let pong = M.createPong();
  let clockIndex = 0, clockRows = M.simulateClock('blocking', 12);
  let sequence = 0;
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

  function stopPong() { clearInterval(pongTimer); pongTimer = null; text('pong-run', 'Run Pong'); }
  function stopClock() { clearInterval(clockTimer); clockTimer = null; text('clock-run', 'Run timeline'); }
  function selectTab(id, focus) {
    if (!tabs.some((tab) => tab.dataset.tab === id)) id = 'signals';
    stopPong(); stopClock();
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      $(tab.dataset.tab).hidden = !active;
      if (active && focus) tab.focus();
    });
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.tab, false));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectTab(tabs[next].dataset.tab, true); }
    });
  });
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#workspace') selectTab(location.hash.slice(1), false);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopPong(); stopClock(); } });

  function renderSignals() {
    const light = Number($('room-light').value);
    const state = M.signals({ light, low, high, buttonPressed: $('button-pressed').checked });
    text('light-value', light + '%');
    text('adc-reading', fmt(state.adc));
    text('pwm-duty', state.valid ? state.dutyPercent.toFixed(1) + '%' : '—');
    text('gpio-reading', state.gpio + ($('button-pressed').checked ? ' · pressed' : ' · released'));
    text('pwm-count', state.valid ? 'duty_u16(' + state.duty + ')' : 'Calibration needed');
    const fraction = state.valid ? state.duty / 65535 : 0;
    $('lamp').firstElementChild.style.opacity = String(0.07 + 0.93 * fraction);
    $('lamp').firstElementChild.style.boxShadow = '0 0 ' + (45 * fraction) + 'px #ffec8b99';
    $('lamp').setAttribute('aria-label', 'Virtual lamp at ' + Math.round(fraction * 100) + ' percent brightness');
    const x = 20 + 360 * fraction;
    $('pwm-path').setAttribute('d', fraction === 0 ? 'M20 52H380' : fraction === 1 ? 'M20 12H380' : 'M20 52V12H' + x + 'V52H380');
    text('wave-title', 'PWM waveform at ' + Math.round(fraction * 100) + ' percent duty');
    text('calibration-values', 'Bright: ' + fmt(low) + ' · Dark: ' + fmt(high));
    text('calibration-status', state.valid ? 'Calibration ready. Readings beyond the endpoints are clamped.' : 'Capture a higher dark reading than the bright reading. Equal or reversed endpoints cannot define this mapping.');
    $('calibration-status').classList.toggle('error', !state.valid);
  }
  $('room-light').addEventListener('input', renderSignals);
  $('button-pressed').addEventListener('change', renderSignals);
  $('capture-bright').addEventListener('click', () => { low = M.signals({ light: Number($('room-light').value) }).adc; renderSignals(); });
  $('capture-dark').addEventListener('click', () => { high = M.signals({ light: Number($('room-light').value) }).adc; renderSignals(); });
  $('reset-calibration').addEventListener('click', () => { low = 8000; high = 56000; renderSignals(); });

  const ctx = $('oled-screen').getContext('2d');
  function renderPong() {
    ctx.fillStyle = '#04171a'; ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = '#a5f9ec';
    ctx.fillRect(Math.round(pong.paddleX), 59, 30, 3);
    ctx.fillRect(Math.round(pong.ballX) - 1, Math.round(pong.ballY) - 1, 3, 3);
    ctx.fillStyle = '#265b5d'; ctx.fillRect(0, 0, 128, 1); ctx.fillRect(0, 0, 1, 64); ctx.fillRect(127, 0, 1, 64);
    text('pong-score', pong.score); text('pong-misses', pong.misses); text('paddle-x', pong.paddleX.toFixed(1));
    const adc = Number($('joystick').value);
    text('joystick-value', fmt(adc)); text('paddle-speed', (3 * (2 * adc / 65535 - 1)).toFixed(2));
    $('oled-screen').setAttribute('aria-label', '128 by 64 Pong display. Paddle x ' + pong.paddleX.toFixed(1) + ', ball ' + pong.ballX.toFixed(1) + ', ' + pong.ballY.toFixed(1) + '. ' + pong.score + ' returns, ' + pong.misses + ' misses.');
  }
  function stepPong() { pong = M.stepPong(pong, Number($('joystick').value)); renderPong(); }
  $('joystick').addEventListener('input', renderPong);
  $('center-joystick').addEventListener('click', () => { $('joystick').value = 32768; renderPong(); });
  $('pong-step').addEventListener('click', () => { stopPong(); stepPong(); });
  $('pong-run').addEventListener('click', () => {
    if (pongTimer) { stopPong(); return; }
    pongTimer = setInterval(stepPong, 50); text('pong-run', 'Pause Pong');
  });
  $('pong-reset').addEventListener('click', () => { stopPong(); pong = M.createPong(); $('joystick').value = 32768; renderPong(); });

  $('led-color').addEventListener('input', () => text('color-value', $('led-color').value));
  $('http-send').addEventListener('click', () => {
    const result = M.requestColor($('led-color').value);
    if (!result.valid) { text('http-status', 'Enter a six-digit RGB color.'); return; }
    text('http-request', result.request); text('http-response', typeof result.response === 'string' ? result.response : JSON.stringify(result.response, null, 2));
    const color = result.color.startsWith('#') ? result.color : '#' + result.color;
    $('rgb-led').style.backgroundColor = color; $('rgb-led').style.boxShadow = '0 0 24px ' + color + '70';
    $('rgb-led').setAttribute('aria-label', 'RGB LED set to ' + color);
    text('http-status', 'Request handled. The device LED is now ' + color + '.');
  });
  $('network-mode').addEventListener('change', () => {
    const mqtt = $('network-mode').value === 'mqtt';
    $('http-demo').hidden = mqtt; $('mqtt-demo').hidden = !mqtt;
    text('network-prompt', mqtt ? 'Change only the subscriber topic and publish again. Does the broker deliver the message? What changes if the topic differs only by a capital letter?' : 'Choose a second color without sending it. Should the device change immediately? Explain which event actually updates the server’s LED.');
  });
  $('mqtt-publish').addEventListener('click', () => {
    const temp = Number($('temperature').value), humidity = Number($('humidity').value);
    const topic = $('publish-topic').value, subscriber = $('subscribe-topic').value;
    if (!$('temperature').checkValidity() || !$('humidity').checkValidity() || $('temperature').value === '' || $('humidity').value === '' || !topic.trim() || !subscriber.trim() || /[+#]/.test(topic + subscriber)) {
      text('mqtt-status', 'Use a temperature from 0–50 °C, humidity from 20–90%, and two nonempty topics without wildcards.');
      $('mqtt-status').classList.add('error'); return;
    }
    sequence += 1;
    const message = M.mqttMessage({ temp, humidity, clientId: 'pico-room-01', sequence });
    let formatted = message;
    try { formatted = JSON.stringify(JSON.parse(message), null, 2); } catch (_) { /* Model text remains readable. */ }
    text('mqtt-payload', formatted);
    const delivered = topic === subscriber;
    if (delivered) text('mqtt-inbox', formatted);
    text('mqtt-status', delivered ? 'Delivered: both topics are "' + topic + '".' : 'Published, but not delivered: the topics differ. The inbox keeps its last received message.');
    $('mqtt-status').classList.toggle('error', !delivered);
  });

  function renderClock() {
    const row = clockRows[clockIndex], dual = $('clock-mode').value === 'dual';
    text('clock-display', row.clock); text('clock-time', row.time.toFixed(1) + ' s');
    text('clock-ticks', row.clockTicks); text('sensor-reads', row.sensorReads);
    text('core-zero', row.serverBusy && !dual ? 'Blocked in server call' : 'Handling clock + sensor' + (dual ? '' : ' + server'));
    text('core-one', dual ? (row.serverBusy ? 'Blocked in server call' : 'Server ready') : 'Unused');
    $('core-zero').parentElement.classList.toggle('busy', row.serverBusy && !dual);
    $('core-one').parentElement.classList.toggle('busy', row.serverBusy && dual);
    text('clock-flags', 'Clock flag: ' + (row.pendingClock ? 'pending' : 'clear') + ' · Sensor flag: ' + (row.pendingSensor ? 'pending' : 'clear'));
    $('clock-progress').style.width = (row.time / 12 * 100) + '%';
    const events = clockRows.slice(Math.max(0, clockIndex - 5), clockIndex + 1).flatMap((entry) => entry.events.map((event) => entry.time.toFixed(1) + ' s · ' + event));
    $('clock-events').replaceChildren();
    if (!events.length) text('clock-events', 'Ready. Step or run to begin.');
    else events.slice(-6).forEach((event) => { const div = document.createElement('div'); div.textContent = event; $('clock-events').appendChild(div); });
    $('clock-step').disabled = clockIndex >= clockRows.length - 1;
    $('clock-run').disabled = clockIndex >= clockRows.length - 1;
  }
  function stepClock() { if (clockIndex < clockRows.length - 1) clockIndex += 1; renderClock(); if (clockIndex === clockRows.length - 1) stopClock(); }
  function resetClock() { stopClock(); clockIndex = 0; clockRows = M.simulateClock($('clock-mode').value, 12); renderClock(); }
  $('clock-step').addEventListener('click', () => { stopClock(); stepClock(); });
  $('clock-run').addEventListener('click', () => { if (clockTimer) { stopClock(); return; } clockTimer = setInterval(stepClock, 500); text('clock-run', 'Pause timeline'); });
  $('clock-reset').addEventListener('click', resetClock);
  $('clock-mode').addEventListener('change', resetClock);
  renderSignals(); renderPong(); renderClock(); selectTab(location.hash.slice(1), false);
}());
