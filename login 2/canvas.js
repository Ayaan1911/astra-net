// 3D Space Background Animation
class SpaceBackground {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.resizeCanvas();
        this.initParticles();
        this.setupEventListeners();
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initParticles() {
        for (let i = 0; i < 100; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                z: Math.random() * 1000,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                vz: Math.random() * 3 + 1,
                size: Math.random() * 3 + 1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.resizeCanvas());
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
    }

    updateParticles() {
        for (let particle of this.particles) {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.z -= particle.vz;

            if (particle.z <= 0) {
                particle.z = 1000;
                particle.x = Math.random() * this.canvas.width;
                particle.y = Math.random() * this.canvas.height;
            }

            const perspective = 1000 / (particle.z + 1);
            particle.x += (this.mouseX - this.canvas.width / 2) * perspective * 0.001;
            particle.y += (this.mouseY - this.canvas.height / 2) * perspective * 0.001;
        }
    }

    drawParticles() {
        for (let particle of this.particles) {
            const scale = 500 / (particle.z + 500);
            const x = (particle.x - this.canvas.width / 2) * scale + this.canvas.width / 2;
            const y = (particle.y - this.canvas.height / 2) * scale + this.canvas.height / 2;
            const size = particle.size * scale;

            this.ctx.fillStyle = `rgba(100, 180, 220, ${particle.opacity * scale})`;
            this.ctx.beginPath();
            this.ctx.arc(x, y, Math.max(size, 0.5), 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    animate = () => {
        this.ctx.fillStyle = 'rgba(13, 27, 42, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.updateParticles();
        this.drawParticles();
        requestAnimationFrame(this.animate);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new SpaceBackground('spaceCanvas');
});
