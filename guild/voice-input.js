// Batch 32 ms of mono audio. Never send samples to the speakers.
class MiaInput extends AudioWorkletProcessor {
  constructor() {
    super();
    this.block = new Float32Array(512);
    this.position = 0;
  }
  process([input]) {
    if (input[0]) {
      for (const sample of input[0]) {
        this.block[this.position++] = sample;
        if (this.position === this.block.length) {
          this.port.postMessage(this.block);
          this.position = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('mia-input', MiaInput);
