// Sound effects using the Web Audio API
// Makes pleasant ding sounds when you finish tasks

class SoundEffects {
  constructor() {
    // Audio context handles all sound generation
    this.audioContext = null;
  }

  // Set up the audio context when we need it
  // Done on-demand to avoid browser warnings about autoplay
  initAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return this.audioContext;
  }

  // Pleasant two-tone chime for completed pomodoros
  playCompletionSound() {
    const context = this.initAudioContext();
    
    // Oscillator generates the sound wave
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    // Wire up: oscillator → volume control → speakers
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    
    // Two notes for a nice ding-dong effect
    oscillator.frequency.setValueAtTime(800, context.currentTime); // Higher note
    oscillator.frequency.setValueAtTime(600, context.currentTime + 0.1); // Lower note
    
    // Fade out smoothly so it doesn't sound harsh
    gainNode.gain.setValueAtTime(0.3, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5);
    
    // Play it
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.5);
  }

  // More celebratory rising melody for task completion
  playTaskCompleteSound() {
    const context = this.initAudioContext();
    
    // Three-note ascending melody (C, E, G - a major chord)
    const times = [0, 0.1, 0.2];
    const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5
    
    times.forEach((time, index) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      
      oscillator.frequency.setValueAtTime(frequencies[index], context.currentTime + time);
      
      // Quick fade in and out for each note
      gainNode.gain.setValueAtTime(0, context.currentTime + time);
      gainNode.gain.linearRampToValueAtTime(0.2, context.currentTime + time + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + time + 0.3);
      
      oscillator.start(context.currentTime + time);
      oscillator.stop(context.currentTime + time + 0.3);
    });
  }
}

// Single instance shared across the app
const soundEffects = new SoundEffects();

export default soundEffects;
