/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SwipeDirection = 'LEFT' | 'RIGHT' | 'UP' | 'DOWN';

export class InputHandler {
  private startX = 0;
  private startY = 0;
  private minDistance = 30;
  private onSwipe: (direction: SwipeDirection) => void;

  constructor(onSwipe: (direction: SwipeDirection) => void) {
    this.onSwipe = onSwipe;
    this.init();
  }

  private init() {
    window.addEventListener('touchstart', (e) => {
      this.startX = e.touches[0].clientX;
      this.startY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      this.handleSwipe(this.startX, this.startY, endX, endY);
    });

    window.addEventListener('mousedown', (e) => {
      this.startX = e.clientX;
      this.startY = e.clientY;
    });

    window.addEventListener('mouseup', (e) => {
      const endX = e.clientX;
      const endY = e.clientY;
      this.handleSwipe(this.startX, this.startY, endX, endY);
    });

    window.addEventListener('keydown', (e) => {
      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          this.onSwipe('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          this.onSwipe('RIGHT');
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case ' ':
          this.onSwipe('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          this.onSwipe('DOWN');
          break;
      }
    });
  }

  private handleSwipe(x1: number, y1: number, x2: number, y2: number) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < this.minDistance) return;

    if (absX > absY) {
      this.onSwipe(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      this.onSwipe(dy > 0 ? 'DOWN' : 'UP');
    }
  }

  public dispose() {
    // Basic cleanup logic could go here if needed
  }
}
