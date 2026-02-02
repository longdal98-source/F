export class Sprite {
    constructor(imageUrl, targetCols = 4, targetRows = 3) {
        this.image = new Image();
        this.image.src = imageUrl;
        this.cols = targetCols;
        this.rows = targetRows;
        this.frameWidth = 0;
        this.frameHeight = 0;
        this.loaded = false;
        this.canvas = null; // For transparency processing
        this.ctx = null;

        this.image.onload = () => {
            this.frameWidth = this.image.width / this.cols;
            this.frameHeight = this.image.height / this.rows;
            this.processTransparency();
        };
    }

    processTransparency() {
        // Create an offscreen canvas to process the image and make the background transparent
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.image.width;
        this.canvas.height = this.image.height;
        const ctx = this.canvas.getContext('2d');
        ctx.drawImage(this.image, 0, 0);

        const imageData = ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;

        // Simple Chroma Key: make pure white or near-white transparent
        // Also detect checkerboard pattern if possible, but let's start with white
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // If white or very light gray
            if (r > 240 && g > 240 && b > 240) {
                data[i + 3] = 0;
            }
        }
        ctx.putImageData(imageData, 0, 0);
        this.loaded = true;
    }

    draw(ctx, x, y, width, height, frameX, frameY) {
        if (!this.loaded) return;

        ctx.drawImage(
            this.canvas || this.image,
            frameX * this.frameWidth,
            frameY * this.frameHeight,
            this.frameWidth,
            this.frameHeight,
            Math.floor(x),
            Math.floor(y),
            width,
            height
        );
    }
}
