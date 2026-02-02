import { Input } from './Input.js';
import { World } from './World.js';
import { Player } from './Player.js';
import { TILE_SIZE } from './Constants.js';

export class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.input = new Input();
        this.world = new World();
        this.player = new Player(this.input, this.world);

        this.camera = { x: 0, y: 0 };

        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.lastTime = 0;
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.ctx.imageSmoothingEnabled = false; // Pixel art style
    }

    start() {
        requestAnimationFrame(this.loop.bind(this));
    }

    loop(timestamp) {
        let dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        // Cap dt to avoid huge physics steps (e.g., after tabbing out)
        if (dt > 0.1) dt = 0.1;

        this.update(dt);
        this.draw();

        requestAnimationFrame(this.loop.bind(this));
    }

    update(dt) {
        this.player.update(dt);

        // Camera follow player
        this.camera.x = this.player.x - this.canvas.width / 2;
        this.camera.y = this.player.y - this.canvas.height / 2;
    }

    draw() {
        // Sky Gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#4facfe'); // Deep sky blue
        gradient.addColorStop(1, '#00f2fe'); // Light cyan
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Simple background clouds
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let i = 0; i < 5; i++) {
            const cx = (i * 400 - this.camera.x * 0.2) % (this.canvas.width + 200) - 100;
            const cy = 100 + i * 50;
            this.ctx.beginPath();
            this.ctx.arc(cx, cy, 30, 0, Math.PI * 2);
            this.ctx.arc(cx + 40, cy, 40, 0, Math.PI * 2);
            this.ctx.arc(cx + 80, cy, 30, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.save();

        // Optimized drawing with camera
        this.world.draw(this.ctx, this.camera.x, this.camera.y);
        this.player.draw(this.ctx, this.camera.x, this.camera.y);

        this.ctx.restore();
    }
}
