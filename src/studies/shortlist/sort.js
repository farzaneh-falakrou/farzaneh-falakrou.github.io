  // Sort once on first view, then leave the selected job on top. All positions are in the original SVG viewBox.
  (() => {
    const stack = document.querySelector('.paper-art .print');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 760px)');
    const papers = Object.fromEntries([...stack.querySelectorAll('[data-paper]')]
      .map(layer => [layer.dataset.paper, layer]));
    const mark = papers.alder.querySelector('.winner-mark');
    // Place each clipping by its centre, compensating for the original tilt.
    const pose = {
      back: [337,318,-14], folio: [393,247,12],
      quill: [365,484,8], alder: [312.5,295,-6]
    };
    const duration = 1660;
    const tracks = [];
    const finalPose = {};
    const artwork = Object.values(papers).flatMap(layer =>
      [...layer.querySelectorAll('svg > g')].map(group => ({
        key:layer.dataset.paper, group, original:group.getAttribute('transform') || ''
      })));

    // Each row is time (ms), centre x/y, angle, scale and lift about the x axis.
    // Interpolate through each grip and release without stopping at every pose.
    function sample(poses, time) {
      const i = poses.findIndex(row => row[0] > time);
      if (i < 0) return poses.at(-1).slice(1);
      const a = poses[i-1], b = poses[i];
      const prev = poses[i-2] || a, next = poses[i+1] || b;
      const span = b[0] - a[0], t = (time - a[0]) / span;
      return a.slice(1).map((value, k) => {
        const j = k + 1;
        const enter = i === 1 ? 0 : (b[j]-prev[j]) / (b[0]-prev[0]);
        const exit = next === b ? 0 : (next[j]-a[j]) / (next[0]-a[0]);
        return value + (b[j]-value)*t*t*(3-2*t)
          + span*t*(1-t)*((1-t)*enter - t*exit);
      });
    }
    function buildTracks() {
      const narrow = mobile.matches;
      const landing = narrow ? 359 : 398;
      const tilt = narrow ? 4 : -2;
      const poses = {
        folio: [
          [0,350,265,6,1.16,0], [100,359,272,8,1.16,0],
          [295,316,183,2,1.16,-5], [455,narrow?301:295,153,0,1.16,-2],
          [555,narrow?300:290,148,0,1.16,-1],
          [765,326,narrow?207:231,10,1.16,0]
        ],
        back: [
          [0,336,314,-14], [146,336,314,-14], [397,313,302,-18],
          [790,313,302,-18], [1000,318,304,-16]
        ],
        quill: [
          [0,365,509,-5], [240,365,509,-5], [515,391,528,2],
          [695,388,524,1], [940,342,narrow?432:468,1]
        ],
        alder: [
          [0,350,265,8,.94,0], [172,352,265,8,.94,0],
          [320,380,322,3,.94,0], [466,narrow?395:410,437,-4,.96,2],
          [555,narrow?383:397,465,-1,.98,4],
          [646,352,442,1,1.027,7],
          [805,303,landing-8,tilt-4,1.072,2],
          [915,317,landing,tilt,1.055,0]
        ]
      };

      // The grip drives the pull. After release, position settles first and
      // the free edge trails it. Bake the springs once at a fixed time step.
      function motion(key, path) {
        const release = {folio:555, alder:555, quill:695, back:790}[key];
        const state = path[0].slice(1);
        const speed = state.map(() => 0);
        const dt = 1/240;
        const samples = [];
        for (let step=0; step<=312; step++) {
          const time = step * 1000 * dt;
          const goal = sample(path,time);
          goal.forEach((value,k) => {
            if (time <= release) {
              speed[k] = (value-state[k])/dt;
              state[k] = value;
              return;
            }
            const edge = k === 2 || k === 4;
            const frequency = edge ? 24 : 30;
            const damping = edge ? .49 : .69;
            const force = frequency ** 2 * (value-state[k]);
            speed[k] += dt * (force - 2*damping*frequency*speed[k]);
            state[k] += dt * speed[k];
          });
          if (step % 4 === 0) samples.push([time, ...state]);
        }
        samples.push([1350,...path.at(-1).slice(1)]);
        return samples;
      }
      const frames = {};
      for (const [key, path] of Object.entries(poses)) {
        const [cx, cy, rest] = pose[key];
        frames[key] = motion(key, path).map(([time,x,y,angle,scale=1,lift=0]) => {
          const turn = angle - rest;
          finalPose[key] = `translate(${x} ${y}) rotate(${turn}) scale(${scale}) translate(${-cx} ${-cy})`;
          return {
            offset:time/duration,
            transform:`translate3d(${(x-cx)*100/690}%, ${(y-cy)*100/650}%, 0) perspective(1200px) rotateX(${lift}deg) rotate(${turn}deg) scale(${scale})`
          };
        });
      }
      function track(element, keys, options = {}) {
        const effect = new KeyframeEffect(element, keys, {duration, fill:'both', ...options});
        const animation = new Animation(effect, document.timeline);
        animation.currentTime = 0;
        tracks.push(animation);
      }
      for (const [key, layer] of Object.entries(papers)) {
        const [cx, cy] = pose[key];
        layer.style.transformOrigin = `${cx*100/690}% ${cy*100/650}%`;
        const keys = frames[key];
        track(layer, [...keys, {transform: keys.at(-1).transform, offset:1}]);
      }
      // Switch order in the gap between the two papers, without moving DOM nodes.
      const swap = 555;
      track(papers.alder, [{zIndex:0},{zIndex:2}],
        {delay:swap, duration:1, endDelay:duration - swap - 1});
      track(mark, [
        {strokeDashoffset:1,opacity:0},
        {strokeDashoffset:1,opacity:1,offset:.005,easing:'cubic-bezier(.36,.03,.18,.98)'},
        {strokeDashoffset:0,opacity:1}
      ], {delay:1240, duration:duration - 1240});
    }
    // Return to native vector rendering at rest so scaled lettering stays crisp.
    function settle() {
      for (const {key,group,original} of artwork) {
        group.setAttribute('transform', finalPose[key] + ' ' + original);
      }
      tracks.splice(0).forEach(track => track.cancel());
    }
    // Play once when the artwork is in view, even on short phone screens.
    let pending = true;
    function checkVisibility() {
      if (!pending) return;
      const rect = stack.getBoundingClientRect();
      const height = window.innerHeight;
      const visible = Math.min(height, rect.bottom) - Math.max(0, rect.top);
      const ready = !document.hidden && visible >= .72 * Math.min(height, rect.height);
      if (ready) start();
    }
    function stopWaiting() {
      pending = false;
      window.removeEventListener('scroll', checkVisibility);
      window.removeEventListener('resize', checkVisibility);
      document.removeEventListener('visibilitychange', checkVisibility);
    }
    function start() {
      stopWaiting();
      for (const track of tracks) track.play();
      tracks[0].onfinish = settle;
    }
    buildTracks();
    if (reduced.matches) {
      stopWaiting();
      settle();
    } else {
      window.addEventListener('scroll', checkVisibility, {passive:true});
      window.addEventListener('resize', checkVisibility);
      document.addEventListener('visibilitychange', checkVisibility);
      document.fonts.ready.then(checkVisibility);
      checkVisibility();
    }
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        stopWaiting();
        settle();
      }
    });
    mobile.addEventListener('change', () => {
      tracks.splice(0).forEach(track => track.cancel());
      buildTracks();
      if (pending) checkVisibility();
      else settle();
    });
  })();
