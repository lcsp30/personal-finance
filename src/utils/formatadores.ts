/**
 * Utilitários puros para formatação e parsing de valores monetários e datas (pt-BR).
 */

export function formatarMoeda(valor: number): string {
  const negativo = valor < 0;
  const absoluto = Math.abs(valor);

  const [parteInteira, parteDecimal] = absoluto.toFixed(2).split('.');
  const inteiraComMilhar = parteInteira.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${negativo ? '-' : ''}R$ ${inteiraComMilhar},${parteDecimal}`;
}

export function converterTextoParaValor(texto: string): number {
  const limpo = texto.replace(/[R$\s]/g, '').trim();
  if (!limpo) {
    return Number.NaN;
  }

  let normalizado = limpo;

  // Se houver vírgula, trata ponto como separador de milhar e vírgula como decimal
  if (limpo.includes(',')) {
    normalizado = limpo.replace(/\./g, '').replace(',', '.');
  } else if ((limpo.match(/\./g) ?? []).length > 1) {
    // Múltiplos pontos sem vírgula => inválido
    return Number.NaN;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) {
    return Number.NaN;
  }

  return Number(normalizado);
}

export function formatarValorParaInput(valor: number): string {
  return valor.toFixed(2).replace('.', ',');
}

export function aplicarMascaraData(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);

  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 4) {
    return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  }
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

export function obterDataAtualFormatada(): string {
  const agora = new Date();
  const dia = String(agora.getDate()).padStart(2, '0');
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const ano = agora.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export function converterDataBRParaTimestamp(dataBR: string): number {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataBR.trim());
  if (!match) {
    return Number.NaN;
  }

  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);

  if (ano < 1900 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return Number.NaN;
  }

  const data = new Date(ano, mes - 1, dia);
  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return Number.NaN;
  }

  return data.getTime();
}
