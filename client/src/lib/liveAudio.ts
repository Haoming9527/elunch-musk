import { CookingAnimation, CookingImage, CookingTool, type CookingAction, type Recipe } from "@elunch/shared";

type Events = {
  state: (value: "Listening" | "Speaking") => void;
  tool: (action: CookingAction) => void;
  image: (image: CookingImage) => void;
  animation: (plan: CookingAnimation | null) => void;
  error: (message: string) => void;
};
export class LiveAudio {
  private audio = new AudioContext();
  private socket?: WebSocket;
  private stream?: MediaStream;
  private playing = new Set<AudioBufferSourceNode>();
  private next = 0;
  private closed = false;
  private ready = false;
  private muted = false;
  constructor(private events: Events) {}

  async start(recipe: Recipe) {
    await this.audio.resume();
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Voice cooking needs HTTPS or localhost and microphone access.");
    this.stream = await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
    if (this.closed) {this.stream.getTracks().forEach(track => track.stop()); return;}
    await this.audio.audioWorklet.addModule("/cook-mic.js");
    if (this.closed) return;
    const mic = this.audio.createMediaStreamSource(this.stream);
    const worklet = new AudioWorkletNode(this.audio,"cook-mic",{numberOfOutputs:0});
    mic.connect(worklet);
    const url = new URL("/api/live-ws",location.href);
    url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const ws = this.socket = new WebSocket(url);
    ws.binaryType = "arraybuffer";
    ws.onopen = () => {
      const { imageUrl: _omitImage, ...recipeForLive } = recipe;
      ws.send(JSON.stringify({ type: "start", recipe: recipeForLive }));
    };
    worklet.port.onmessage = ({data}) => {
      if (this.ready && !this.muted && ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 65536) ws.send(data);
    };
    ws.onmessage = ({data}) => {
      if (this.closed) return;
      if (data instanceof ArrayBuffer) { this.play(data); return; }
      const msg = JSON.parse(data);
      if (msg.type === "ready") {
        this.ready = true;
        this.events.state("Listening");
        this.text("Start cooking. Introduce the dish, animate step one using animate_cooking_step, and guide me through it.");
      }
      if (msg.type === "interrupted") {this.flush(); this.events.state("Listening");}
      if (msg.type === "animation") {
        const parsed = CookingAnimation.safeParse(msg.plan);
        this.events.animation(parsed.success ? parsed.data : null);
      }
      if (msg.type === "animation_error") this.events.animation(null);
      if (msg.type === "image") {
        const result = CookingImage.safeParse(msg);
        if (result.success) this.events.image(result.data);
      }
      if (msg.type === "tool_call") {
        const result = CookingTool.safeParse(msg);
        if (result.success) this.events.tool(result.data);
      }
      if (msg.type === "error") this.fail(msg.message);
    };
    ws.onerror = () => this.fail("Connection failed. Check your network and try again.");
    ws.onclose = () => this.fail("Voice session ended. Tap Start Cooking to reconnect.");
  }
  private fail(message: string) {
    if (this.closed) return;
    this.close();
    this.events.error(message);
  }
  text(text: string) {
    if (this.socket?.readyState === WebSocket.OPEN && this.ready) this.socket.send(JSON.stringify({type:"text",text}));
  }
  mute(muted: boolean) {
    this.muted = muted;
    this.stream?.getAudioTracks().forEach(track => {track.enabled = !muted;});
    if (muted && this.ready && this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify({type:"audio_end"}));
  }
  private play(data: ArrayBuffer) {
    const samples = new Int16Array(data);
    if (!samples.length) return;
    const buffer = this.audio.createBuffer(1,samples.length,24000);
    const channel = buffer.getChannelData(0);
    samples.forEach((v,i) => {channel[i] = v / 32768;});
    const source = this.audio.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audio.destination);
    const start = Math.max(this.audio.currentTime,this.next);
    this.next = start + buffer.duration;
    this.playing.add(source);
    source.onended = () => {
      this.playing.delete(source);
      if (!this.closed && !this.playing.size) this.events.state("Listening");
    };
    this.events.state("Speaking");
    source.start(start);
  }
  private flush() {
    for (const source of this.playing) {source.onended = null; source.stop(); source.disconnect();}
    this.playing.clear();
    this.next = 0;
  }
  chime() {
    const tone = this.audio.createOscillator();
    const gain = this.audio.createGain();
    gain.gain.setValueAtTime(0.16,this.audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001,this.audio.currentTime+0.7);
    tone.frequency.value = 880;
    tone.connect(gain).connect(this.audio.destination);
    tone.start(); tone.stop(this.audio.currentTime+0.7);
  }
  close() {
    if (this.closed) return;
    this.closed = true; this.ready = false;
    this.socket?.close();
    this.flush();
    this.stream?.getTracks().forEach(t => t.stop());
    void this.audio.close();
  }
}
