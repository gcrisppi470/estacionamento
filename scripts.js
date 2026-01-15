class Estacionamento {
  constructor(tabela) {
    // tabela: [{ valor: number, minutos: number }, ...] em ordem crescente
    this.tabela = tabela.slice().sort((a, b) => a.valor - b.valor);
    this.valorMinimo = this.tabela[0]?.valor ?? 1.0;
  }

  static parseBRL(input) {
    // Aceita "2,50", "2.50", "R$ 2,50", "  2,50 "
    if (!input) return NaN;
    const normalized = String(input)
      .replace(/\s/g, "")
      .replace("R$", "")
      .replace(/\./g, "")
      .replace(",", ".");
    return Number(normalized);
  }

  static formatBRL(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  calcular(valorPago) {
    if (!Number.isFinite(valorPago)) {
      return { ok: false, mensagem: "Informe um valor válido." };
    }

    // Regra: valor insuficiente caso < R$1,00 (ou menor que o mínimo da tabela)
    if (valorPago < this.valorMinimo) {
      return { ok: false, mensagem: "Valor insuficiente. Mínimo: R$ 1,00." };
    }

    // Encontra o maior tempo cujo valorBase <= valorPago
    let melhor = null;
    for (const faixa of this.tabela) {
      if (valorPago >= faixa.valor) melhor = faixa;
    }

    // Se por algum motivo não achou (não deveria acontecer), retorna insuficiente
    if (!melhor) {
      return { ok: false, mensagem: "Valor insuficiente." };
    }

    const troco = Math.max(0, valorPago - melhor.valor);

    return {
      ok: true,
      minutos: melhor.minutos,
      valorBase: melhor.valor,
      troco
    };
  }
}

// ====== Configuração da tabela (edite aqui se sua regra for diferente) ======
const tabelaPrecoTempo = [
  { valor: 1.0,  minutos: 30  },
  { valor: 1.75, minutos: 60  },
  { valor: 3.0,  minutos: 120 }
];

const app = new Estacionamento(tabelaPrecoTempo);

// ====== UI ======
const form = document.getElementById("parkingForm");
const inputValor = document.getElementById("valor");
const resultadoEl = document.getElementById("resultado");
const btnLimpar = document.getElementById("btnLimpar");

function formatarTempo(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;

  if (h === 0) return `${m} minutos`;
  if (m === 0) return `${h} hora(s)`;
  return `${h} hora(s) e ${m} minuto(s)`;
}

function renderResultado(res) {
  if (!res.ok) {
    resultadoEl.textContent = res.mensagem;
    return;
  }

  const tempo = formatarTempo(res.minutos);
  const base = Estacionamento.formatBRL(res.valorBase);
  const troco = Estacionamento.formatBRL(res.troco);

  resultadoEl.textContent =
    `Tempo concedido: ${tempo}.\n` +
    `Valor considerado: ${base}.\n` +
    `Troco: ${res.troco > 0 ? troco : "sem troco"}.`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const valorPago = Estacionamento.parseBRL(inputValor.value);
  const res = app.calcular(valorPago);
  renderResultado(res);
});

btnLimpar.addEventListener("click", () => {
  inputValor.value = "";
  resultadoEl.textContent = "Informe um valor acima.";
  inputValor.focus();
});