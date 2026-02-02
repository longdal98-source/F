import { TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT, TILES } from './Constants.js';

export class World {
    constructor() {
        this.width = WORLD_WIDTH;
        this.height = WORLD_HEIGHT;
        this.tiles = new Array(this.width * this.height).fill(TILES.AIR);
        this.generate();
    }

    generate() {
        const noise = (x) => {
            return Math.sin(x * 0.1) * 2 + Math.sin(x * 0.05) * 4;
        };

        for (let x = 0; x < this.width; x++) {
            const h = Math.floor(this.height / 2.5 + noise(x));

            for (let y = 0; y < this.height; y++) {
                if (y < h) {
                    this.setTile(x, y, TILES.AIR);
                } else if (y === h) {
                    this.setTile(x, y, TILES.GRASS);
                } else if (y < h + 4) {
                    this.setTile(x, y, TILES.DIRT);
                } else {
                    const r = Math.random();
                    if (r < 0.02) this.setTile(x, y, TILES.IRON);
                    else if (r < 0.04) this.setTile(x, y, TILES.COPPER);
                    else if (r < 0.2) this.setTile(x, y, TILES.STONE);
                    else this.setTile(x, y, TILES.DIRT);
                }
            }
        }

        for (let i = 0; i < 60; i++) {
            let cx = Math.floor(Math.random() * this.width);
            let cy = Math.floor(this.height / 2 + Math.random() * (this.height / 2));
            let cr = 2 + Math.random() * 5;
            this.digCircle(cx, cy, cr);
        }

        for (let x = 5; x < this.width - 5; x += 8 + Math.floor(Math.random() * 10)) {
            for (let y = 0; y < this.height; y++) {
                if (this.getTile(x, y) === TILES.GRASS) {
                    this.spawnTree(x, y - 1);
                    break;
                }
            }
        }
    }

    spawnTree(tx, ty) {
        const height = 4 + Math.floor(Math.random() * 4);
        for (let i = 0; i < height; i++) {
            this.setTile(tx, ty - i, TILES.WOOD);
        }
        const canopySize = 2;
        for (let dx = -canopySize; dx <= canopySize; dx++) {
            for (let dy = -canopySize; dy <= canopySize; dy++) {
                if (Math.abs(dx) + Math.abs(dy) < 4) {
                    if (this.getTile(tx + dx, ty - height - dy) === TILES.AIR) {
                        this.setTile(tx + dx, ty - height - dy, TILES.LEAVES);
                    }
                }
            }
        }
    }

    digCircle(cx, cy, cr) {
        for (let x = Math.floor(cx - cr); x <= Math.ceil(cx + cr); x++) {
            for (let y = Math.floor(cy - cr); y <= Math.ceil(cy + cr); y++) {
                const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
                if (dist < cr) {
                    this.setTile(x, y, 0);
                }
            }
        }
    }

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return TILES.DIRT;
        return this.tiles[y * this.width + x];
    }

    setTile(x, y, value) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.tiles[y * this.width + x] = value;
        }
    }

    draw(ctx, cameraX, cameraY) {
        const startCol = Math.floor(cameraX / TILE_SIZE);
        const endCol = startCol + Math.ceil(ctx.canvas.width / TILE_SIZE) + 1;
        const startRow = Math.floor(cameraY / TILE_SIZE);
        const endRow = startRow + Math.ceil(ctx.canvas.height / TILE_SIZE) + 1;

        for (let c = startCol; c <= endCol; c++) {
            for (let r = startRow; r <= endRow; r++) {
                let tile = this.getTile(c, r);
                if (tile !== TILES.AIR) {
                    this.drawTile(ctx, c, r, tile, cameraX, cameraY);
                }
            }
        }
    }

    drawTile(ctx, c, r, type, cameraX, cameraY) {
        let baseColor, detailColor, shadowColor;

        switch (type) {
            case TILES.DIRT:
                baseColor = '#6d4229'; detailColor = '#7d4d33'; shadowColor = '#412818'; break;
            case TILES.GRASS:
                baseColor = '#3e8914'; detailColor = '#4eb62d'; shadowColor = '#21490b'; break;
            case TILES.STONE:
                baseColor = '#7c7c7c'; detailColor = '#949494'; shadowColor = '#505050'; break;
            case TILES.COPPER:
                baseColor = '#b0591b'; detailColor = '#e38541'; shadowColor = '#6e3911'; break;
            case TILES.IRON:
                baseColor = '#a1918a'; detailColor = '#c7b6ae'; shadowColor = '#635955'; break;
            case TILES.WOOD:
                baseColor = '#4a2d18'; detailColor = '#5e3a20'; shadowColor = '#2b1a0e'; break;
            case TILES.LEAVES:
                baseColor = '#2d5e20'; detailColor = '#3a7a2a'; shadowColor = '#1a3311'; break;
            default: return;
        }

        const x = Math.floor(c * TILE_SIZE - cameraX);
        const y = Math.floor(r * TILE_SIZE - cameraY);

        // 1. Base
        ctx.fillStyle = baseColor;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        // 2. Delicate patterns (less noisy, more structured)
        // We add a subtle "border highlight" and "inner shadow"
        ctx.fillStyle = detailColor;
        ctx.fillRect(x, y, TILE_SIZE, 2); // top edge
        ctx.fillRect(x, y, 2, TILE_SIZE); // left edge

        ctx.fillStyle = shadowColor;
        ctx.fillRect(x, y + TILE_SIZE - 2, TILE_SIZE, 2); // bottom edge
        ctx.fillRect(x + TILE_SIZE - 2, y, 2, TILE_SIZE); // right edge

        // Structured "cracks" or details instead of random spray
        const seed = (c * 37 + r * 13) % 100;
        if (type === TILES.STONE || type === TILES.DIRT) {
            ctx.fillStyle = shadowColor;
            if (seed > 80) { // some cracks
                ctx.fillRect(x + 4, y + 10, 8, 2);
                ctx.fillRect(x + 18, y + 20, 6, 2);
            }
        }

        if (type === TILES.GRASS) {
            // Grass bottom transition
            ctx.fillStyle = '#6d4229'; // Dirt blend
            ctx.fillRect(x, y + TILE_SIZE - 6, TILE_SIZE, 6);
            // Tufts
            ctx.fillStyle = detailColor;
            ctx.fillRect(x + 4, y - 4, 2, 4);
            ctx.fillRect(x + 14, y - 6, 2, 6);
            ctx.fillRect(x + 24, y - 3, 2, 3);
        }

        if (type === TILES.WOOD) {
            ctx.fillStyle = detailColor;
            ctx.fillRect(x + 8, y, 2, TILE_SIZE); // grain
            ctx.fillRect(x + 22, y, 2, TILE_SIZE);
        }

        if (type === TILES.LEAVES) {
            ctx.fillStyle = shadowColor;
            ctx.fillRect(x + 4, y + 4, 4, 4);
            ctx.fillRect(x + 20, y + 20, 4, 4);
        }

        // Final subtle 1px border for clarity
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
    }
}
