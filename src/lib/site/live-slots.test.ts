import { describe, expect, it, vi } from 'vitest';

import { liveCapacity, LiveSlots } from './live-slots';

describe('piezas vivas', () => {
  it('fija el cupo por nivel y tamaño de pantalla', () => {
    expect(liveCapacity('cine', false)).toBe(2);
    expect(liveCapacity('cine', true)).toBe(3);
    expect(liveCapacity('suave', true)).toBe(1);
    expect(liveCapacity('minimo', true)).toBe(1);
  });

  it('saca a la más antigua cuando entra una de más', () => {
    const slots = new LiveSlots(2);
    const a = vi.fn();
    const b = vi.fn();
    const c = vi.fn();
    slots.acquire('a', a);
    slots.acquire('b', b);
    slots.acquire('c', c);
    expect(a.mock.calls).toEqual([[true], [false]]);
    expect(b.mock.calls).toEqual([[true]]);
    expect(c.mock.calls).toEqual([[true]]);
    expect(slots.size).toBe(2);
  });

  it('soltar un lugar no avisa a nadie y deja sitio', () => {
    const slots = new LiveSlots(1);
    const a = vi.fn();
    const release = slots.acquire('a', a);
    release();
    expect(slots.size).toBe(0);
    const b = vi.fn();
    slots.acquire('b', b);
    expect(a.mock.calls).toEqual([[true]]);
    expect(b.mock.calls).toEqual([[true]]);
  });

  it('bajar el cupo apaga las que sobran', () => {
    const slots = new LiveSlots(3);
    const calls = [vi.fn(), vi.fn(), vi.fn()];
    calls.forEach((notify, index) => slots.acquire(String(index), notify));
    slots.setCapacity(1);
    expect(calls[0]).toHaveBeenLastCalledWith(false);
    expect(calls[1]).toHaveBeenLastCalledWith(false);
    expect(calls[2]).toHaveBeenLastCalledWith(true);
  });
});
