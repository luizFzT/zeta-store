import { describe, expect, it } from 'vitest';
import { DEFAULT_WEEKLY_SCHEDULE, getStoreOpenStatus } from '../utils/businessHours';
import type { BusinessHoursConfig } from '../types/store';

describe('businessHours utility', () => {
  const baseConfig: BusinessHoursConfig = {
    enabled: true,
    override: 'auto',
    closedMessage: 'Voltamos em breve',
    schedule: DEFAULT_WEEKLY_SCHEDULE,
  };

  it('returns open during weekday working hours', () => {
    // Quarta-feira às 14:30 local
    const wednesdayAfternoon = new Date(2026, 4, 6, 14, 30, 0);
    const status = getStoreOpenStatus(baseConfig, wednesdayAfternoon);
    expect(status.isOpen).toBe(true);
  });

  it('returns closed outside working hours or on disabled days', () => {
    // Domingo às 10:00
    const sunday = new Date(2026, 4, 3, 10, 0, 0);
    expect(getStoreOpenStatus(baseConfig, sunday).isOpen).toBe(false);

    // Quarta às 21:00
    const wednesdayNight = new Date(2026, 4, 6, 21, 0, 0);
    expect(getStoreOpenStatus(baseConfig, wednesdayNight).isOpen).toBe(false);
  });

  it('respects manual overrides force_open and force_closed', () => {
    const sunday = new Date(2026, 4, 3, 22, 0, 0);
    expect(
      getStoreOpenStatus({ ...baseConfig, override: 'force_open' }, sunday).isOpen
    ).toBe(true);

    const wednesdayAfternoon = new Date(2026, 4, 6, 14, 30, 0);
    expect(
      getStoreOpenStatus({ ...baseConfig, override: 'force_closed' }, wednesdayAfternoon).isOpen
    ).toBe(false);
  });
});
