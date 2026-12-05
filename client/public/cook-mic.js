// Average input samples into evenly spaced 16 kHz mono frames.
class CookMic extends AudioWorkletProcessor {
  phase = 0;
  total = 0;
  count = 0;
  frame = new Int16Array(320);
  offset = 0;

  process(inputs) {
    for (const sample of inputs[0]?.[0] ?? []) {
      this.total += sample;
      this.count++;
      this.phase += 16000;
      if (this.phase < sampleRate) continue;
      this.phase -= sampleRate;
      const value = Math.max(-1, Math.min(1, this.total / this.count));
      this.frame[this.offset++] = Math.round(value * 32767);
      this.total = this.count = 0;
      if (this.offset === this.frame.length) {
        this.port.postMessage(this.frame.buffer, [this.frame.buffer]);
        this.frame = new Int16Array(320);
        this.offset = 0;
      }
    }
    return true;
  }
}
registerProcessor("cook-mic", CookMic);
