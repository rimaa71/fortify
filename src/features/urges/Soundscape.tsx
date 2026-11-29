import { useEffect, useRef, useState } from 'react';
import { Music4, Pause, Play, Volume2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Slider } from '../../components/ui/misc';

type Preset = 'rain' | 'ocean' | 'drone';

const PRESETS: { id: Preset; label: string; description: string }[] = [
  { id: 'rain', label: 'Soft rain', description: 'Steady, filtered noise' },
  { id: 'ocean', label: 'Ocean', description: 'Slow swell and fade' },
  { id: 'drone', label: 'Low drone', description: 'Steady warm hum' },
];

function createNoiseBuffer(context: AudioContext): AudioBuffer {
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

export function Soundscape({ onFinish }: { onFinish: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [preset, setPreset] = useState<Preset>('rain');
  const [volume, setVolume] = useState(35);
  const contextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ gain: GainNode; stop: () => void } | null>(null);

  const stop = (): void => {
    nodesRef.current?.stop();
    nodesRef.current = null;
    setPlaying(false);
  };

  const start = async (nextPreset: Preset): Promise<void> => {
    stop();
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const context = new Ctor();
    contextRef.current = context;

    const gain = context.createGain();
    gain.gain.value = (volume / 100) * 0.4;
    gain.connect(context.destination);

    let stopFn: () => void = () => undefined;

    if (nextPreset === 'drone') {
      const osc = context.createOscillator();
      const osc2 = context.createOscillator();
      const filter = context.createBiquadFilter();
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc.frequency.value = 110;
      osc2.frequency.value = 110.7;
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      osc.start();
      osc2.start();
      stopFn = () => {
        osc.stop();
        osc2.stop();
      };
    } else {
      const source = context.createBufferSource();
      source.buffer = createNoiseBuffer(context);
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = nextPreset === 'rain' ? 2200 : 900;
      filter.Q.value = 0.7;

      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = nextPreset === 'rain' ? 0.25 : 0.09;
      lfoGain.gain.value = nextPreset === 'rain' ? 0.12 : 0.35;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      source.connect(filter);
      filter.connect(gain);
      source.start();
      lfo.start();
      stopFn = () => {
        source.stop();
        lfo.stop();
      };
    }

    nodesRef.current = { gain, stop: stopFn };
    setPlaying(true);
  };

  useEffect(() => {
    if (nodesRef.current) {
      nodesRef.current.gain.gain.value = (volume / 100) * 0.4;
    }
  }, [volume]);

  useEffect(
    () => () => {
      stop();
      void contextRef.current?.close();
    },
    [],
  );

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-foreground shadow-lg shadow-accent/20">
        <Music4 className="h-9 w-9 text-white" />
      </div>

      <div className="grid w-full max-w-sm gap-2">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setPreset(item.id);
              if (playing) void start(item.id);
            }}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
              preset === item.id
                ? 'border-primary/60 bg-primary/10'
                : 'border-border/70 bg-background/40 hover:border-border'
            }`}
          >
            <span>
              <span className="block text-sm font-medium text-foreground">{item.label}</span>
              <span className="block text-xs text-muted-foreground">{item.description}</span>
            </span>
            {preset === item.id ? (
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            ) : null}
          </button>
        ))}
      </div>

      <div className="flex w-full max-w-sm items-center gap-3">
        <Volume2 className="h-4 w-4 text-muted-foreground" />
        <Slider
          value={[volume]}
          min={0}
          max={100}
          step={1}
          onValueChange={(value) => setVolume(value[0] ?? 35)}
          aria-label="Volume"
        />
        <span className="stat-number w-10 text-right text-xs text-muted-foreground">{volume}%</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="accent" onClick={() => (playing ? stop() : void start(preset))}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? 'Stop sound' : 'Play sound'}
        </Button>
        <Button variant="outline" onClick={onFinish}>
          That helped
        </Button>
      </div>
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Generated on the fly by your device. No audio is downloaded and nothing is recorded.
      </p>
    </div>
  );
}
