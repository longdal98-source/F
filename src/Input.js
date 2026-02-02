export class Input {
    constructor() {
        this.keys = new Set();
        this.mouse = { x: 0, y: 0, leftDown: false };

        this.doubleTapMap = new Map();
        this.tapThreshold = 250; // ms
        this.doubleTapEvent = null;

        window.addEventListener('keydown', (e) => {
            if (!this.keys.has(e.code)) {
                const lastTap = this.doubleTapMap.get(e.code) || 0;
                const now = performance.now();
                if (now - lastTap < this.tapThreshold) {
                    this.doubleTapEvent = e.code;
                }
                this.doubleTapMap.set(e.code, now);
            }
            this.keys.add(e.code);
        });
        window.addEventListener('keyup', (e) => this.keys.delete(e.code));

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouse.leftDown = true;
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouse.leftDown = false;
        });

        // Prevention for sticky keys on focus loss
        window.addEventListener('blur', () => {
            this.keys.clear();
            this.mouse.leftDown = false;
        });
    }

    isDown(codes) {
        if (typeof codes === 'string') {
            return this.keys.has(codes);
        }
        if (Array.isArray(codes)) {
            return codes.some(code => this.keys.has(code));
        }
        return false;
    }
}
