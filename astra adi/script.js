// Solar Background Animation
let canvas = null;
let ctx = null;

function initSolarBackground() {
    canvas = document.getElementById('solar-canvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    animate();
}

function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// Particles for solar wind
const particles = [];
const particleCount = 80;

class Particle {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.size = 0;
        this.speedX = 0;
        this.speedY = 0;
        this.opacity = 0;
        this.life = 0;
        this.reset();
        if (canvas) {
            this.y = Math.random() * canvas.height;
        }
    }
    
    reset() {
        if (!canvas) return;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.speedY = Math.random() * 0.3 + 0.1;
        this.opacity = Math.random() * 0.3 + 0.1;
        this.life = Math.random() * 100;
    }
    
    update() {
        if (!canvas) return;
        this.x += this.speedX;
        this.y += this.speedY;
        this.life--;
        
        if (this.life <= 0 || this.y > canvas.height || this.x < 0 || this.x > canvas.width) {
            this.reset();
            this.y = -10;
        }
    }
    
    draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 166, 35, ${this.opacity})`;
        ctx.fill();
    }
}

// Solar flares (soft, low opacity)
function drawSolarFlares() {
    if (!canvas || !ctx) return;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const time = Date.now() * 0.001;
    
    // Multiple soft flares
    for (let i = 0; i < 6; i++) {
        const angle = (time * 0.1 + i * Math.PI / 3) % (Math.PI * 2);
        const distance = 250 + Math.sin(time * 0.5 + i) * 30;
        const flareX = centerX + Math.cos(angle) * distance;
        const flareY = centerY + Math.sin(angle) * distance;
        const flareWidth = 3 + Math.sin(time * 0.4 + i) * 1;
        
        const gradient = ctx.createLinearGradient(
            centerX, centerY,
            flareX, flareY
        );
        gradient.addColorStop(0, `rgba(245, 166, 35, 0)`);
        gradient.addColorStop(0.5, `rgba(245, 166, 35, ${0.08 + Math.sin(time + i) * 0.02})`);
        gradient.addColorStop(1, `rgba(245, 166, 35, 0)`);
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(flareX, flareY);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = flareWidth;
        ctx.stroke();
    }
}

// Animation loop
function animate() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw solar flares
    drawSolarFlares();
    
    // Update and draw particles
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    requestAnimationFrame(animate);
}

// Gauge Animation
function animateGauge() {
    const gaugeFill = document.querySelector('.gauge-fill');
    const gaugeIndicator = document.querySelector('.gauge-indicator');
    const valueNumber = document.querySelector('.value-number');
    
    if (!gaugeFill || !gaugeIndicator || !valueNumber) return;
    
    const targetValue = 7.2;
    const maxValue = 10;
    const percentage = (targetValue / maxValue) * 100;
    const circumference = 251.2;
    
    // Animate gauge fill
    let currentOffset = circumference;
    const animationDuration = 2000;
    const startTime = Date.now();
    
    function updateGauge() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / animationDuration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        
        currentOffset = circumference - (circumference * percentage / 100 * easeOut);
        gaugeFill.style.strokeDashoffset = currentOffset.toString();
        
        // Update indicator position
        const angle = (180 - (percentage * 1.8 * easeOut)) * (Math.PI / 180);
        const radius = 80;
        const indicatorX = 100 + Math.cos(angle) * radius;
        const indicatorY = 100 - Math.sin(angle) * radius;
        gaugeIndicator.setAttribute('cx', indicatorX.toString());
        gaugeIndicator.setAttribute('cy', indicatorY.toString());
        
        // Update number
        valueNumber.textContent = (targetValue * easeOut).toFixed(1);
        
        if (progress < 1) {
            requestAnimationFrame(updateGauge);
        }
    }
    
    updateGauge();
}

// Line Graph
function drawActivityGraph() {
    const canvas = document.getElementById('activity-graph');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    function resizeGraph() {
        const container = canvas.parentElement;
        if (container) {
            canvas.width = container.clientWidth - 64;
            canvas.height = 250;
        }
    }
    
    resizeGraph();
    window.addEventListener('resize', resizeGraph);
    
    // Sample data for 7 days
    const data = [
        { day: 'Mon', value: 5.2 },
        { day: 'Tue', value: 6.1 },
        { day: 'Wed', value: 5.8 },
        { day: 'Thu', value: 6.5 },
        { day: 'Fri', value: 7.0 },
        { day: 'Sat', value: 6.8 },
        { day: 'Sun', value: 7.2 }
    ];
    
    const padding = { top: 20, right: 20, bottom: 40, left: 40 };
    const width = canvas.width - padding.left - padding.right;
    const height = canvas.height - padding.top - padding.bottom;
    const maxValue = 10;
    
    function drawGraph() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Grid lines
        ctx.strokeStyle = '#3A3636';
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = padding.top + (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(canvas.width - padding.right, y);
            ctx.stroke();
        }
        
        // Data line
        ctx.strokeStyle = '#F5A623';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        data.forEach((point, index) => {
            const x = padding.left + (width / (data.length - 1)) * index;
            const y = padding.top + height - (point.value / maxValue) * height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();
        
        // Data points
        data.forEach((point, index) => {
            const x = padding.left + (width / (data.length - 1)) * index;
            const y = padding.top + height - (point.value / maxValue) * height;
            
            // Draw point
            ctx.fillStyle = '#F5A623';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Day labels
            ctx.fillStyle = '#A8A6A6';
            ctx.font = '11px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(point.day, x, canvas.height - padding.bottom + 20);
            
            // Value labels
            ctx.fillStyle = '#E8E6E6';
            ctx.font = '10px Inter';
            ctx.fillText(point.value.toFixed(1), x, y - 10);
        });
        
        // Y-axis labels
        ctx.fillStyle = '#A8A6A6';
        ctx.font = '11px Inter';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 5; i++) {
            const value = maxValue - (maxValue / 5) * i;
            const y = padding.top + (height / 5) * i;
            ctx.fillText(value.toFixed(0), padding.left - 10, y + 4);
        }
    }
    
    drawGraph();
}

// Initialize on load
window.addEventListener('load', () => {
    initSolarBackground();
    animateGauge();
    drawActivityGraph();
});

