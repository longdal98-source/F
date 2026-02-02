import { CONTROLS, GRAVITY, TILE_SIZE, CHARACTERS } from './Constants.js';
import { Sprite } from './Sprite.js';

export class Player {
    constructor(input, world) {
        this.input = input;
        this.world = world;

        this.sprites = {};
        this.setCharacter('STARK');

        this.x = 100;
        this.y = 100;
        this.vx = 0;
        this.vy = 0;
        this.grounded = false;
        this.isFlying = false;
        this.canDoubleJump = false;

        this.frameX = 0;
        this.frameY = 0;
        this.frameTimer = 0;
        this.frameInterval = 100;
        this.facing = 1;
    }

    setCharacter(name) {
        const charData = CHARACTERS[name];
        if (charData) {
            this.character = charData;
            this.width = charData.width;
            this.height = charData.height;

            if (!this.character.canFly) {
                this.isFlying = false;
            }

            // Correct Sprite Initialization (4 columns, 3 rows)
            if (!this.sprites[name]) {
                const spritePath = charData.sprite;
                this.sprites[name] = new Sprite(spritePath, 4, 3);
            }
        }
    }

    update(dt) {
        if (this.input.doubleTapEvent) {
            const code = this.input.doubleTapEvent;
            if (CONTROLS.JUMP.includes(code)) {
                if (this.character.canFly) {
                    this.isFlying = !this.isFlying;
                    if (this.isFlying) this.vy = 0;
                } else if (this.character.canDoubleJump && !this.grounded && this.canDoubleJump) {
                    this.vy = -this.character.jumpPower;
                    this.canDoubleJump = false;
                }
            }
            this.input.doubleTapEvent = null;
        }

        if (this.input.isDown('Digit1')) this.setCharacter('FRIEREN');
        if (this.input.isDown('Digit2')) this.setCharacter('FERN');
        if (this.input.isDown('Digit3')) this.setCharacter('STARK');

        if (this.isFlying) {
            if (this.input.isDown(CONTROLS.JUMP)) {
                this.vy = -this.character.flySpeed;
            } else if (this.input.isDown(CONTROLS.DOWN)) {
                this.vy = this.character.flySpeed;
            } else {
                this.vy = 0;
            }

            if (this.input.isDown(CONTROLS.LEFT)) {
                this.vx = -this.character.flySpeed;
            } else if (this.input.isDown(CONTROLS.RIGHT)) {
                this.vx = this.character.flySpeed;
            } else {
                this.vx = 0;
            }
        } else {
            if (this.input.isDown(CONTROLS.LEFT)) {
                this.vx = -this.character.speed;
            } else if (this.input.isDown(CONTROLS.RIGHT)) {
                this.vx = this.character.speed;
            } else {
                this.vx = 0;
            }

            if (this.input.isDown(CONTROLS.JUMP) && this.grounded) {
                this.vy = -this.character.jumpPower;
                this.grounded = false;
                this.canDoubleJump = true;
            }

            let currentGravity = GRAVITY * dt * 60;
            if (!this.grounded && this.input.isDown(CONTROLS.DOWN)) {
                currentGravity *= 3;
            }
            this.vy += currentGravity;
        }

        this.updateAnimation(dt);

        const stepX = this.vx * dt * 60;
        const stepY = this.vy * dt * 60;

        this.x += stepX;
        this.checkCollisionX();

        this.y += stepY;
        this.grounded = false;
        this.checkCollisionY();
    }

    updateAnimation(dt) {
        if (this.vx !== 0 || (this.isFlying && this.vy !== 0)) {
            this.frameTimer += dt * 1000;
            if (this.frameTimer >= this.frameInterval) {
                this.frameX = (this.frameX + 1) % 4;
                this.frameTimer = 0;
            }

            if (this.vx > 0) this.facing = 1;
            else if (this.vx < 0) this.facing = -1;

            this.frameY = 1;
        } else {
            this.frameX = 0;
            this.frameY = 0;
        }

        if (this.isFlying && this.vy < 0) this.frameY = 2;
        if (this.isFlying && this.vy > 0) this.frameY = 0;
    }

    checkCollisionX() {
        if (this.x < 0) this.x = 0;
        if (this.x > this.world.width * TILE_SIZE - this.width) this.x = this.world.width * TILE_SIZE - this.width;

        if (this.vx < 0) {
            if (this.isSolidAt(this.x, this.y) || this.isSolidAt(this.x, this.y + this.height - 1)) {
                this.x = (Math.floor(this.x / TILE_SIZE) + 1) * TILE_SIZE;
                this.vx = 0;
            }
        }
        if (this.vx > 0) {
            if (this.isSolidAt(this.x + this.width, this.y) || this.isSolidAt(this.x + this.width, this.y + this.height - 1)) {
                this.x = (Math.floor((this.x + this.width) / TILE_SIZE)) * TILE_SIZE - this.width;
                this.vx = 0;
            }
        }
    }

    checkCollisionY() {
        if (this.vy < 0) {
            if (this.isSolidAt(this.x, this.y) || this.isSolidAt(this.x + this.width - 1, this.y)) {
                this.y = (Math.floor(this.y / TILE_SIZE) + 1) * TILE_SIZE;
                this.vy = 0;
            }
        }
        if (this.vy > 0) {
            if (this.isSolidAt(this.x, this.y + this.height) || this.isSolidAt(this.x + this.width - 1, this.y + this.height)) {
                this.y = (Math.floor((this.y + this.height) / TILE_SIZE)) * TILE_SIZE - this.height;
                this.vy = 0;
                this.grounded = true;
                this.isFlying = false;
                this.canDoubleJump = false;
            }
        }
    }

    isSolidAt(px, py) {
        const tx = Math.floor(px / TILE_SIZE);
        const ty = Math.floor(py / TILE_SIZE);
        return this.world.getTile(tx, ty) !== 0;
    }

    draw(ctx, cameraX, cameraY) {
        const charKey = this.character.name.toUpperCase();
        const sprite = this.sprites[charKey];

        ctx.save();
        let drawX = Math.floor(this.x - cameraX);
        let drawY = Math.floor(this.y - cameraY);

        if (sprite && sprite.loaded) {
            if (this.facing === -1) {
                ctx.translate(drawX + this.width, drawY);
                ctx.scale(-1, 1);
                drawX = 0;
                drawY = 0;
            }
            sprite.draw(ctx, drawX, drawY, this.width, this.height, this.frameX, this.frameY);
        } else {
            ctx.fillStyle = this.character.color;
            ctx.fillRect(drawX, drawY, this.width, this.height);
        }
        ctx.restore();
    }
}
