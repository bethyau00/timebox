// Confetti animation for celebrating completed tasks
// Throws colourful particles across the screen when you finish something

class ConfettiAnimation {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.animationFrame = null;
  }

  // Set up the canvas element for drawing confetti
  createCanvas() {
    // Check if we've already got a canvas floating about
    let canvas = document.getElementById('confetti-canvas');
    
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'confetti-canvas';
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none'; // Let clicks go through to the page below
      canvas.style.zIndex = '9999';
      document.body.appendChild(canvas);
    }
    
    // Match canvas size to the window
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    return canvas;
  }

  // Make a single confetti particle with random properties
  createParticle(x, y) {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    
    return {
      x: x,
      y: y,
      // Random velocities for varied movement
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() * -10) - 5,
      // Random size between 4-12px
      size: Math.random() * 8 + 4,
      // Pick a random colour
      color: colors[Math.floor(Math.random() * colors.length)],
      // Random rotation angle
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      // Gravity pulls it down
      gravity: 0.5,
      // Fades out over time
      opacity: 1,
      // Either a circle or square shape
      shape: Math.random() > 0.5 ? 'circle' : 'square'
    };
  }

  // Update particle position and properties each frame
  updateParticle(particle) {
    particle.vy += particle.gravity;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.rotation += particle.rotationSpeed;
    
    // Start fading once it's past halfway down
    if (particle.y > window.innerHeight / 2) {
      particle.opacity -= 0.01;
    }
    
    return particle.opacity > 0 && particle.y < window.innerHeight + 50;
  }

  // Draw a single particle on the canvas
  drawParticle(particle) {
    this.ctx.save();
    this.ctx.translate(particle.x, particle.y);
    this.ctx.rotate((particle.rotation * Math.PI) / 180);
    this.ctx.globalAlpha = particle.opacity;
    this.ctx.fillStyle = particle.color;
    
    if (particle.shape === 'circle') {
      this.ctx.beginPath();
      this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
    } else {
      this.ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
    }
    
    this.ctx.restore();
  }

  // Main animation loop that runs each frame
  animate() {
    if (!this.ctx) return;
    
    // Clear the previous frame
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Update and draw each particle, remove dead ones
    this.particles = this.particles.filter(particle => {
      const isAlive = this.updateParticle(particle);
      if (isAlive) {
        this.drawParticle(particle);
      }
      return isAlive;
    });
    
    // Keep going if there are still particles to animate
    if (this.particles.length > 0) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
    } else {
      // Tidy up when we're done
      this.cleanup();
    }
  }

  // Remove the canvas and stop the animation
  cleanup() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
    
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
      this.canvas = null;
      this.ctx = null;
    }
  }

  // Launch confetti from a specific element on the page
  celebrate(element) {
    // Work out where the element is on screen
    const rect = element ? element.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 3;
    
    // Set up the canvas
    this.createCanvas();
    
    // Create 50-80 particles for a decent effect
    const particleCount = Math.floor(Math.random() * 30) + 50;
    for (let i = 0; i < particleCount; i++) {
      this.particles.push(this.createParticle(x, y));
    }
    
    // Start the animation
    this.animate();
  }

  // Full screen confetti burst from multiple points
  fullScreenCelebration() {
    this.createCanvas();
    
    // Create particles from three points across the top
    const points = [
      { x: window.innerWidth * 0.25, y: 0 },
      { x: window.innerWidth * 0.5, y: 0 },
      { x: window.innerWidth * 0.75, y: 0 }
    ];
    
    points.forEach(point => {
      for (let i = 0; i < 30; i++) {
        this.particles.push(this.createParticle(point.x, point.y));
      }
    });
    
    this.animate();
  }
}

// Single instance used throughout the app
const confetti = new ConfettiAnimation();

export default confetti;
