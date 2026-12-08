import type { BusinessHour, BusinessHoursConfig } from '../types/store';

export interface StoreOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

export const DEFAULT_WEEKLY_SCHEDULE: BusinessHour[] = [
  { day: 0, label: 'Domingo', enabled: false, open: '09:00', close: '13:00' },
  { day: 1, label: 'Segunda', enabled: true, open: '09:00', close: '18:00' },
  { day: 2, label: 'Terça', enabled: true, open: '09:00', close: '18:00' },
  { day: 3, label: 'Quarta', enabled: true, open: '09:00', close: '18:00' },
  { day: 4, label: 'Quinta', enabled: true, open: '09:00', close: '18:00' },
  { day: 5, label: 'Sexta', enabled: true, open: '09:00', close: '18:00' },
  { day: 6, label: 'Sábado', enabled: true, open: '09:00', close: '13:00' },
];

function parseMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function getStoreOpenStatus(
  config: BusinessHoursConfig,
  now: Date = new Date()
): StoreOpenStatus {
  if (!config.enabled) {
    return {
      isOpen: true,
      label: 'Atendimento online',
      detail: 'Pedidos disponíveis a qualquer hora',
    };
  }

  if (config.override === 'force_open') {
    return {
      isOpen: true,
      label: 'Aberto agora',
      detail: 'Atendimento ativo',
    };
  }

  if (config.override === 'force_closed') {
    return {
      isOpen: false,
      label: 'Fechado no momento',
      detail: config.closedMessage || 'Pedidos serão respondidos no próximo expediente.',
    };
  }

  const day = now.getDay();
  const entry = config.schedule.find((s) => s.day === day);
  if (!entry || !entry.enabled) {
    return {
      isOpen: false,
      label: 'Fechado hoje',
      detail: config.closedMessage || 'Você ainda pode enviar seu pedido para o próximo dia útil.',
    };
  }

  const openMin = parseMinutes(entry.open);
  const closeMin = parseMinutes(entry.close);
  if (openMin === null || closeMin === null) {
    return { isOpen: true, label: 'Aberto', detail: `${entry.open} – ${entry.close}` };
  }

  const currentMin = now.getHours() * 60 + now.getMinutes();
  const isWithin =
    closeMin >= openMin
      ? currentMin >= openMin && currentMin < closeMin
      : currentMin >= openMin || currentMin < closeMin;

  if (isWithin) {
    return {
      isOpen: true,
      label: 'Aberto agora',
      detail: `Hoje até ${entry.close}`,
    };
  }

  return {
    isOpen: false,
    label: 'Fechado agora',
    detail: `Horário de hoje: ${entry.open} – ${entry.close}`,
  };
}
