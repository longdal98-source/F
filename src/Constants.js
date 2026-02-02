export const TILE_SIZE = 32;
export const GRAVITY = 0.5;
export const WORLD_WIDTH = 100; // in tiles
export const WORLD_HEIGHT = 60; // in tiles

export const CONTROLS = {
    LEFT: ['KeyA', 'ArrowLeft'],
    RIGHT: ['KeyD', 'ArrowRight'],
    JUMP: ['KeyW', 'ArrowUp', 'Space'],
    DOWN: ['KeyS', 'ArrowDown'],
    ATTACK: ['Space', 'Click'],
};

export const CHARACTERS = {
    FRIEREN: { name: 'Frieren', sprite: 'assets/sprites/frieren.png', color: '#eeeeee', width: 32, height: 48, speed: 4, jumpPower: 10, canFly: true, flySpeed: 6 },
    FERN: { name: 'Fern', sprite: 'assets/sprites/fern.png', color: '#8844aa', width: 32, height: 48, speed: 4.5, jumpPower: 9, canFly: true, flySpeed: 7 },
    STARK: { name: 'Stark', sprite: 'assets/sprites/stark.png', color: '#aa3333', width: 32, height: 48, speed: 5, jumpPower: 11, canDoubleJump: true },
};

export const TILES = {
    AIR: 0,
    DIRT: 1,
    GRASS: 2,
    STONE: 3,
    COPPER: 4,
    IRON: 5,
    WOOD: 6,
    LEAVES: 7,
};
