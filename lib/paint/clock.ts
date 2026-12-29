export class Clock {
  remainder = 0;
  advance(seconds: number, step: () => void) {
    this.remainder = Math.min(3, this.remainder + 60 * seconds);
    while (this.remainder >= 1) {
      step();
      this.remainder--;
    }
  }
}

export class AdaptiveQuality {
  ema = 0;
  private consecutive = 0;
  observe(ms: number, size: number) {
    this.ema = this.ema ? this.ema * 0.9 + ms * 0.1 : ms;
    this.consecutive = this.ema > 14 ? this.consecutive + 1 : 0;
    if (this.consecutive < 30) return size;
    this.consecutive = 0;
    return size === 256 ? 192 : size === 192 ? 160 : 128;
  }
}
