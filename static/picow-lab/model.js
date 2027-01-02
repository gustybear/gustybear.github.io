/* Pico W Virtual Lab: deterministic teaching models, not a MicroPython emulator. */
(function (root, factory) {
  'use strict';
  var model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.PicoLabModel = model;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(value, low, high) {
    return Math.max(low, Math.min(high, value));
  }

  function number(value, name) {
    var result = Number(value);
    if (!Number.isFinite(result)) throw new TypeError(name + ' must be finite.');
    return result;
  }

  /**
   * Lab 2's night lamp, with Lab 3's active-low pull-up button.
   * Light runs from 0 (dark) to 100 (bright). The ideal sensor range is
   * 8000..56000 in read_u16() units, not a claim of 16-bit ADC precision.
   * low/high are calibrated bright/dark endpoints. duty is a duty_u16 value.
   * Equal or reversed endpoints cannot calibrate the lamp and safely return 0.
   */
  function signals(options) {
    options = options || {};
    var light = clamp(number(options.light === undefined ? 50 : options.light, 'Light'), 0, 100);
    var low = Number(options.low === undefined ? 8000 : options.low);
    var high = Number(options.high === undefined ? 56000 : options.high);
    var adc = Math.round(56000 - 480 * light);
    var valid = Number.isFinite(low) && Number.isFinite(high) && high > low;
    var fraction = valid ? clamp((adc - low) / (high - low), 0, 1) : 0;
    return {
      adc: adc,
      duty: Math.round(65535 * fraction),
      dutyPercent: 100 * fraction,
      gpio: options.buttonPressed ? 0 : 1,
      valid: valid
    };
  }

  /** Lab 4: paddleX is its left edge; the ball is a point in OLED coordinates. */
  function createPong() {
    return { paddleX: 49, ballX: 64, ballY: 24, vx: 1.6, vy: 1.2, score: 0, misses: 0 };
  }

  // Reflect overshoot instead of sticking the ball to a wall for one frame.
  function reflect(position, velocity, maximum) {
    var phase = ((position % (2 * maximum)) + 2 * maximum) % (2 * maximum);
    var reflected = phase > maximum;
    var value = reflected ? 2 * maximum - phase : phase;
    var speed = reflected ? -velocity : velocity;
    if (value === 0) speed = Math.abs(speed);
    if (value === maximum) speed = -Math.abs(speed);
    return { value: value, velocity: speed };
  }

  /**
   * One frame: move the 30-pixel paddle, then the ball. Joystick deflection
   * maps 0..65535 to -1..1 and at most 3 pixels/frame, as in the workbook.
   * The paddle is at y=59. A downward crossing inside its span scores;
   * falling below y=63 resets only the ball and increments misses.
   * Returns a new object, leaving the supplied frame unchanged.
   */
  function stepPong(state, adc) {
    var next = Object.assign({}, state);
    var deflection = 2 * clamp(number(adc, 'Joystick ADC'), 0, 65535) / 65535 - 1;
    next.paddleX = clamp(state.paddleX + 3 * deflection, 0, 98);
    var horizontal = reflect(state.ballX + state.vx, state.vx, 127);
    next.ballX = horizontal.value;
    next.vx = horizontal.velocity;
    next.ballY = state.ballY + state.vy;
    if (state.vy > 0 && state.ballY <= 59 && next.ballY >= 59) {
      var fraction = (59 - state.ballY) / state.vy;
      var crossingX = reflect(state.ballX + state.vx * fraction, state.vx, 127).value;
      if (crossingX >= next.paddleX && crossingX <= next.paddleX + 30) {
        next.ballY = 59 - (next.ballY - 59);
        next.vy = -state.vy;
        next.score = state.score + 1;
      }
    }
    if (next.ballY < 0) {
      next.ballY = -next.ballY;
      next.vy = Math.abs(next.vy);
    }
    if (next.ballY > 63) {
      var reset = createPong();
      next.ballX = reset.ballX;
      next.ballY = reset.ballY;
      next.vx = reset.vx;
      next.vy = reset.vy;
      next.misses = state.misses + 1;
    }
    return next;
  }

  /** Lab 5's RGB_COLOR query. No network access is performed. */
  function requestColor(hex) {
    var valid = typeof hex === 'string' && /^#?[0-9a-fA-F]{6}$/.test(hex);
    if (!valid) {
      return {
        valid: false,
        color: null,
        request: '',
        response: 'HTTP/1.1 400 Bad Request\r\nContent-Type: application/json\r\n\r\n' +
          JSON.stringify({ ok: false, error: 'Use exactly six hexadecimal digits.' })
      };
    }
    var digits = hex.replace(/^#/, '').toLowerCase();
    var color = '#' + digits;
    return {
      valid: true,
      color: color,
      request: 'GET /?RGB_COLOR=' + digits + ' HTTP/1.1',
      response: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' +
        JSON.stringify({ ok: true, color: color })
    };
  }

  /**
   * Lab 9's room monitor payload, published every five virtual seconds.
   * Fixed UTC epoch keeps runs repeatable; these are sample sensor readings.
   * This function creates a payload only: it never contacts an MQTT broker.
   */
  function mqttMessage(options) {
    var sequence = number(options.sequence, 'Sequence');
    if (!Number.isSafeInteger(sequence) || sequence < 0 || sequence > 1000000) {
      throw new RangeError('Sequence must be an integer from 0 to 1000000.');
    }
    return JSON.stringify({
      clientId: String(options.clientId),
      sequence: sequence,
      timestamp: new Date(Date.UTC(2027, 0, 1) + sequence * 5000).toISOString(),
      timestampSeconds: sequence * 5,
      temperature: number(options.temp, 'Temperature'),
      humidity: clamp(number(options.humidity, 'Humidity'), 0, 100)
    });
  }

  function formatClock(ticks) {
    var seconds = (23 * 3600 + 59 * 60 + 57 + ticks) % 86400;
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(function (part) { return String(part).padStart(2, '0'); }).join(':');
  }

  /**
   * Lab 7, sampled every 0.5 virtual seconds. Timer callbacks set Boolean
   * flags every 1 s / 7.5 s; main handles them whenever it can run. They are
   * flags, not queues, so multiple clock events can coalesce while blocked.
   * A server request occupies t=2 through t<8. In blocking mode it occupies
   * core 0; in dual mode core 1 handles it while core 0 services both flags.
   * These idealized task durations are illustrative, not hardware benchmarks.
   * SensorRead counts completed updates after start, with no initial reading.
   */
  function simulateClock(mode, duration) {
    if (mode !== 'blocking' && mode !== 'dual') throw new RangeError('Mode must be blocking or dual.');
    duration = number(duration === undefined ? 12 : duration, 'Duration');
    if (duration < 0 || duration > 3600) throw new RangeError('Duration must be from 0 to 3600 seconds.');
    var snapshots = [];
    var clockTicks = 0;
    var sensorReads = 0;
    var pendingClock = false;
    var pendingSensor = false;
    for (var step = 0; step <= Math.floor(duration * 2); step += 1) {
      var time = step / 2;
      var events = [];
      var serverBusy = time >= 2 && time < 8;
      if (time === 0) events.push('Start at 23:59:57.');
      if (time === 2) events.push(mode === 'blocking' ? 'Server blocks core 0.' : 'Server starts on core 1.');
      if (time === 8) events.push(mode === 'blocking' ? 'Server returns; core 0 resumes.' : 'Server finishes on core 1.');
      if (step > 0 && step % 2 === 0) {
        events.push(pendingClock ? 'Clock timer fires; its flag is already pending.' : 'Clock timer sets its flag.');
        pendingClock = true;
      }
      if (step > 0 && step % 15 === 0) {
        events.push('Sensor timer sets its flag.');
        pendingSensor = true;
      }
      if (mode === 'dual' || !serverBusy) {
        if (pendingClock) {
          clockTicks += 1;
          pendingClock = false;
          events.push('Main advances the clock once.');
        }
        if (pendingSensor) {
          sensorReads += 1;
          pendingSensor = false;
          events.push('Main reads temperature and humidity.');
        }
      }
      snapshots.push({
        time: time,
        clock: formatClock(clockTicks),
        sensorReads: sensorReads,
        pendingClock: pendingClock,
        pendingSensor: pendingSensor,
        serverBusy: serverBusy,
        events: events,
        clockTicks: clockTicks
      });
    }
    return snapshots;
  }

  return Object.freeze({
    signals: signals,
    createPong: createPong,
    stepPong: stepPong,
    requestColor: requestColor,
    mqttMessage: mqttMessage,
    simulateClock: simulateClock
  });
}));
