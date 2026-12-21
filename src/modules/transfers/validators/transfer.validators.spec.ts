import { describe, expect, it } from 'vitest';
import {
  areAccountsDifferent,
  isValidAccount,
  isValidAmount,
  isValidTransferDate,
  parseAmount,
} from './transfer.validators';

describe('isValidAccount', () => {
  it('aceita conta com exatamente 10 dígitos numéricos', () => {
    expect(isValidAccount('1234567890')).toBe(true);
    expect(isValidAccount('0000000000')).toBe(true);
  });

  it('rejeita contas com tamanho diferente de 10 dígitos', () => {
    expect(isValidAccount('123456789')).toBe(false);
    expect(isValidAccount('12345678901')).toBe(false);
    expect(isValidAccount('')).toBe(false);
  });

  it('rejeita contas com caracteres não numéricos', () => {
    expect(isValidAccount('12345abc90')).toBe(false);
    expect(isValidAccount('12345-7890')).toBe(false);
    expect(isValidAccount('12345 7890')).toBe(false);
  });
});

describe('areAccountsDifferent', () => {
  it('aceita contas distintas', () => {
    expect(areAccountsDifferent('1234567890', '0987654321')).toBe(true);
  });

  it('rejeita contas iguais, ignorando espaços nas bordas', () => {
    expect(areAccountsDifferent('1234567890', '1234567890')).toBe(false);
    expect(areAccountsDifferent(' 1234567890', '1234567890 ')).toBe(false);
  });
});

describe('isValidAmount', () => {
  it('aceita valores numéricos e textuais maiores que zero', () => {
    expect(isValidAmount(0.01)).toBe(true);
    expect(isValidAmount(1000)).toBe(true);
    expect(isValidAmount('1250.5')).toBe(true);
    expect(isValidAmount('1.000,50')).toBe(true);
  });

  it('rejeita zero, negativos, vazios e textos inválidos', () => {
    expect(isValidAmount(0)).toBe(false);
    expect(isValidAmount(-10)).toBe(false);
    expect(isValidAmount('')).toBe(false);
    expect(isValidAmount('abc')).toBe(false);
    expect(isValidAmount('0')).toBe(false);
  });
});

describe('parseAmount', () => {
  it('converte textos com vírgula decimal para número', () => {
    expect(parseAmount('1000,50')).toBe(1000.5);
    expect(parseAmount('1.250,90')).toBe(1250.9);
  });

  it('mantém valores numéricos e converte ponto decimal', () => {
    expect(parseAmount(42)).toBe(42);
    expect(parseAmount('42.75')).toBe(42.75);
  });
});

describe('isValidTransferDate', () => {
  const now = new Date(2026, 11, 20, 10, 30);

  it('aceita a data atual e datas futuras', () => {
    expect(isValidTransferDate('2026-12-20', now)).toBe(true);
    expect(isValidTransferDate('2026-12-31', now)).toBe(true);
    expect(isValidTransferDate('2027-01-02', now)).toBe(true);
  });

  it('rejeita datas anteriores à data atual', () => {
    expect(isValidTransferDate('2026-12-19', now)).toBe(false);
    expect(isValidTransferDate('2025-01-01', now)).toBe(false);
  });

  it('rejeita formatos inválidos', () => {
    expect(isValidTransferDate('20/12/2026', now)).toBe(false);
    expect(isValidTransferDate('', now)).toBe(false);
    expect(isValidTransferDate('2026-13-01', now)).toBe(false);
  });

  it('rejeita datas inexistentes, como 30 de fevereiro', () => {
    expect(isValidTransferDate('2026-02-30', now)).toBe(false);
  });

  it('aceita o último dia de fevereiro em ano não bissexto', () => {
    expect(isValidTransferDate('2027-02-28', now)).toBe(true);
  });
});
