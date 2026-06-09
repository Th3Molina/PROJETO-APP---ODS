export const CATEGORIES = [
  { value: 'vazamento', label: 'Vazamento', icon: '💧' },
  { value: 'rio_poluido', label: 'Rio poluído', icon: '🌊' },
  { value: 'bueiro_entupido', label: 'Bueiro entupido', icon: '🕳️' },
  { value: 'esgoto', label: 'Esgoto a céu aberto', icon: '⚠️' },
  { value: 'outro', label: 'Outro', icon: '📍' },
];

export const STATUS = {
  pendente: { label: 'Pendente', icon: '⏳' },
  em_analise: { label: 'Em análise', icon: '🔎' },
  resolvido: { label: 'Resolvido', icon: '✅' },
};

export function categoryInfo(value) {
  return CATEGORIES.find((item) => item.value === value) || CATEGORIES[CATEGORIES.length - 1];
}

export function statusInfo(value) {
  return STATUS[value] || STATUS.pendente;
}

export function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function statusColor(status, colors) {
  if (status === 'resolvido') return colors.success;
  if (status === 'em_analise') return colors.warning;
  return colors.primary;
}
