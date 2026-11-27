// Gobble Dash — keyboard and mouse, nothing else.
// One job: turn presses into edge-triggered actions (jump, slide, start,
// restart, pause, mute) and hold the keys the game needs to know about.

export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.slideQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.hideQueued = false;
    this.pointerDown = false;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      switch (event.code) {
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          event.preventDefault();
          this.jumpQueued = true;
          this.startQueued = true;
          break;
        case 'ArrowDown':
        case 'KeyS':
          event.preventDefault();
          this.slideQueued = true;
          break;
        case 'KeyH':
          this.hideQueued = true;
          break;
        case 'Enter':
          this.startQueued = true;
          this.restartQueued = true;
          break;
        case 'KeyR':
          this.restartQueued = true;
          break;
        case 'KeyP':
        case 'Escape':
          this.pauseQueued = true;
          break;
        case 'KeyM':
          this.muteQueued = true;
          break;
        default:
          break;
      }
    });

    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.pointerDown = true;
      this.jumpQueued = true;
      this.startQueued = true;
      this.restartQueued = true;
    });
    canvas.addEventListener('pointerup', () => {
      this.pointerDown = false;
    });
  }

  // The game drains each queued action once per frame, so a press is never
  // read twice and never lost between frames.
  takeJump() {
    const value = this.jumpQueued;
    this.jumpQueued = false;
    return value;
  }

  takeSlide() {
    const value = this.slideQueued;
    this.slideQueued = false;
    return value;
  }

  takeStart() {
    const value = this.startQueued;
    this.startQueued = false;
    return value;
  }

  takeRestart() {
    const value = this.restartQueued;
    this.restartQueued = false;
    return value;
  }

  takePause() {
    const value = this.pauseQueued;
    this.pauseQueued = false;
    return value;
  }

  takeMute() {
    const value = this.muteQueued;
    this.muteQueued = false;
    return value;
  }

  takeHide() {
    const value = this.hideQueued;
    this.hideQueued = false;
    return value;
  }

  clear() {
    this.jumpQueued = false;
    this.slideQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.hideQueued = false;
  }
}
