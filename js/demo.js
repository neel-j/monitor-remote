// The remote at the top of the page. Each input button changes the drawn monitor;
// the other buttons say what they would need.
(() => {
  const screen = document.querySelector('.screen');
  const remote = document.querySelector('.remote');
  if (!screen || !remote) return;
  const led = remote.querySelector('.led');
  const note = document.getElementById('note');
  const label = screen.querySelector('.osd text');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const inputs = {
    hdmi1: ['HDMI 1', 'HDMI 1 is the socket the dongle sits in, so there is no computer to show. The other three are for computers.'],
    hdmi2: ['HDMI 2', 'The monitor is showing the work computer on HDMI 2.'],
    dp: ['DP', 'The monitor is showing the games PC on DP.'],
    usbc: ['USB-C', 'The monitor is showing the laptop on USB-C.'],
  };
  const others = {
    on: 'ON and OFF are built in, but they have not been tested on a real monitor. So this demo leaves them out.',
    off: 'OFF and ON are built in, but they have not been tested on a real monitor. So this demo leaves them out.',
    f: 'Hold F for five seconds and the remote swaps between its two set-ups. A tap does nothing here.',
    bright: 'Brightness does nothing yet. The button is there for later.',
    volume: 'Volume and mute need Home Assistant. With only the dongle they do nothing.',
  };

  let timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const light = (colour) => { led.dataset.led = colour; };

  function show(key) {
    screen.dataset.input = key;
    label.textContent = inputs[key][0];
    screen.classList.toggle('label', key !== 'hdmi1');
    note.textContent = inputs[key][1];
    light('green');
    later(1100, () => light('off'));
    later(2400, () => screen.classList.remove('label'));
  }

  function press(key) {
    timers.forEach(clearTimeout);
    timers = [];
    light('white');
    screen.classList.remove('label');
    if (inputs[key]) {
      remote.querySelectorAll('[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
      if (calm.matches) return show(key);
      // A real monitor goes dark for a moment while it changes over.
      later(220, () => { screen.dataset.input = 'none'; });
      later(620, () => show(key));
      return;
    }
    // Put the picture back if a change was cut short.
    const current = remote.querySelector('[aria-pressed="true"]').dataset.key;
    screen.dataset.input = current;
    note.textContent = others[key];
    const tested = key !== 'on' && key !== 'off';
    later(320, () => light(tested ? 'red' : 'off'));
    later(1200, () => light('off'));
  }

  remote.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button) press(button.dataset.key);
  });

  note.textContent = 'Try it: press HDMI 2, DP or USB-C on the remote.';
})();
