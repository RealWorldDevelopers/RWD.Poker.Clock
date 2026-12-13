import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AudioService } from '../../src/services/audio-service';

interface RecordedOscillator {
  type: OscillatorType;
  frequency: number;
  startTime: number;
  stopTime: number;
}

function createMockAudioContext(initialState: AudioContextState = 'running') {
  const oscillators: RecordedOscillator[] = [];
  let bufferStarted = false;

  const ctx = {
    state: initialState,
    currentTime: 10,
    destination: {},
    resume: vi.fn(async () => {
      ctx.state = 'running';
    }),
    createBuffer: vi.fn(() => ({})),
    createBufferSource: vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(() => {
        bufferStarted = true;
      }),
    })),
    createOscillator: vi.fn(() => {
      const record: RecordedOscillator = {
        type: 'sine',
        frequency: 0,
        startTime: 0,
        stopTime: 0,
      };
      oscillators.push(record);
      return {
        set type(val: OscillatorType) {
          record.type = val;
        },
        get type() {
          return record.type;
        },
        frequency: {
          setValueAtTime: vi.fn((freq: number) => {
            record.frequency = freq;
          }),
        },
        connect: vi.fn(),
        start: vi.fn((when: number) => {
          record.startTime = when;
        }),
        stop: vi.fn((when: number) => {
          record.stopTime = when;
        }),
      };
    }),
    createGain: vi.fn(() => ({
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    })),
  };

  return {
    ctx,
    oscillators,
    wasBufferStarted: () => bufferStarted,
  };
}

describe('AudioService', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('unlocks a suspended AudioContext and plays a silent buffer', () => {
    const mock = createMockAudioContext('suspended');
    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => mock.ctx),
    });

    const service = new AudioService();
    service.unlock();

    expect(mock.ctx.resume).toHaveBeenCalledTimes(1);
    expect(mock.wasBufferStarted()).toBe(true);
  });

  it('schedules both blind-advance chime notes on Web Audio time without setTimeout', () => {
    const mock = createMockAudioContext('running');
    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => mock.ctx),
    });

    const service = new AudioService();
    service.playLevelAdvanceAlert();

    expect(mock.oscillators).toHaveLength(2);
    expect(mock.oscillators[0]).toMatchObject({
      type: 'triangle',
      frequency: 523.25,
      startTime: 10,
      stopTime: 10.45,
    });
    expect(mock.oscillators[1]).toMatchObject({
      type: 'triangle',
      frequency: 783.99,
      startTime: 10.2,
      stopTime: 10.95,
    });
  });

  it('resumes a suspended AudioContext before scheduling tones', async () => {
    const mock = createMockAudioContext('suspended');
    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => mock.ctx),
    });

    const service = new AudioService();
    service.playLevelAdvanceAlert();

    expect(mock.ctx.resume).toHaveBeenCalledTimes(1);
    // Oscillators are scheduled once resume() resolves.
    await Promise.resolve();
    expect(mock.oscillators).toHaveLength(2);
  });

  it('does not play tones when muted and unlocks when unmuted', () => {
    const mock = createMockAudioContext('suspended');
    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => mock.ctx),
    });

    const service = new AudioService();
    service.setMuted(true);
    service.playLevelAdvanceAlert();
    service.playWarningAlert();

    expect(mock.oscillators).toHaveLength(0);

    service.setMuted(false);
    expect(mock.ctx.resume).toHaveBeenCalledTimes(1);
  });
});
