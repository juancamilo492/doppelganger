import { describe, expect, it } from 'vitest';
import { Recorder, RecordingPlayer, type ActorFrame } from '../../src/core/recording';

const at = (x: number): ActorFrame => ({ x, y: 0, facing: 1, pose: 'run' });

function sample(steps: number, eventSteps: number[] = []) {
  const recorder = new Recorder('bosque');
  for (let step = 0; step < steps; step += 1) {
    if (eventSteps.includes(step)) {
      recorder.addEvent('wound', `p${step}`);
    }
    recorder.capture({ king: at(step * 1.6), 'hunter-1': at(500) });
  }
  return recorder.finish();
}

describe('grabación', () => {
  it('repite cada posición tal como se grabó', () => {
    const recording = sample(50);
    const player = new RecordingPlayer(recording);

    for (let step = 0; step < 50; step += 1) {
      expect(player.frame('king')).toEqual(at(step * 1.6));
      player.advance(1);
    }
    expect(player.done).toBe(true);
  });

  it('guarda copias: cambiar el estado después no altera lo grabado', () => {
    const recorder = new Recorder('bosque');
    const frame = at(1);
    recorder.capture({ king: frame });
    frame.x = 99;

    expect(recorder.finish().actors['king']?.[0]?.x).toBe(1);
  });

  it('sobrevive a guardarse como texto', () => {
    const recording = sample(10, [3]);

    expect(JSON.parse(JSON.stringify(recording))).toEqual(recording);
  });

  it('entrega cada evento una vez y en su paso', () => {
    const player = new RecordingPlayer(sample(10, [0, 4]));

    expect(player.advance(0).map((event) => event.target)).toEqual(['p0']);
    expect(player.advance(3)).toEqual([]);
    expect(player.advance(1)).toEqual([{ step: 4, type: 'wound', target: 'p4' }]);
    expect(player.advance(100)).toEqual([]);
  });

  it('al doble de velocidad no se salta eventos', () => {
    const player = new RecordingPlayer(sample(11, [1, 2, 3, 9]));
    const seen: number[] = [];
    while (!player.done) {
      seen.push(...player.advance(2).map((event) => event.step));
    }

    expect(seen).toEqual([1, 2, 3, 9]);
  });

  it('se detiene en el último paso', () => {
    const player = new RecordingPlayer(sample(3));
    player.advance(10);

    expect(player.step).toBe(2);
  });

  it('rechaza un personaje que aparece a mitad de camino', () => {
    const recorder = new Recorder('bosque');
    recorder.capture({ king: at(0) });

    expect(() => recorder.capture({ king: at(1), nuevo: at(0) })).toThrow('faltan pasos');
  });

  it('rechaza una grabación vacía', () => {
    expect(() => new RecordingPlayer(new Recorder('bosque').finish())).toThrow('vacía');
  });
});
