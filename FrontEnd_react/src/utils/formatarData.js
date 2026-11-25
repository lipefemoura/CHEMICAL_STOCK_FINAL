// Formata uma data ("YYYY-MM-DD" ou datetime ISO) para "DD-MM-AAAA".
// Extrai os componentes direto da string (sem passar por Date/fuso horário)
// para não sofrer o deslocamento de um dia que ocorre ao interpretar uma
// data pura como UTC.
export function formatarData(valor) {
  if (!valor) return "-";
  const match = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return "-";
  const [, ano, mes, dia] = match;
  return `${dia}-${mes}-${ano}`;
}

// Formata uma data/hora ISO (sem timezone) para "DD-MM-AAAA HH:mm".
export function formatarDataHora(valor) {
  if (!valor) return "-";
  const data = formatarData(valor);
  const horaMatch = String(valor).match(/T(\d{2}):(\d{2})/);
  if (!horaMatch) return data;
  const [, hora, minuto] = horaMatch;
  return `${data} ${hora}:${minuto}`;
}
