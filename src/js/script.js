// ELEMENTOS DO HTML
const botoesServicos = document.querySelectorAll(".servico-botao");

const formulario = document.querySelector("#form-agendamento");
const campoServico = document.querySelector("#servico");
const campoProfissional = document.querySelector("#profissional");
const campoData = document.querySelector("#data");
const campoNome = document.querySelector("#nome");
const camposHorario = document.querySelectorAll('input[name="horario"]');

const secaoAgendamento = document.querySelector("#agendamento");

const resumoServico = document.querySelector("#resumo-servico");
const resumoProfissional = document.querySelector("#resumo-profissional");
const resumoValor = document.querySelector("#resumo-valor");
const resumoDuracao = document.querySelector("#resumo-duracao");
const resumoDataHorario = document.querySelector("#resumo-data-horario");

// Faz a validação no evento de envio, antes de abrir o WhatsApp.
formulario.noValidate = true;

// DADOS DOS SERVIÇOS
const detalhesPorServico = {
  corte: { preco: 80, duracao: 60 },
  escova: { preco: 60, duracao: 45 },
  manicure: { preco: 35, duracao: 45 },
  sobrancelhas: { preco: 40, duracao: 30 },
};

const profissionaisPorServico = {
  corte: "camila",
  escova: "camila",
  manicure: "julia",
  sobrancelhas: "marina",
};

// Mesmo número nas três profissionais, apenas para teste.
const whatsappPorProfissional = {
  camila: "",
  julia: "",
  marina: "",
};

// ATUALIZA SERVIÇO, PROFISSIONAL, PREÇO E DURAÇÃO
function atualizarAtendimento() {
  const servicoEscolhido = campoServico.value;

  const profissionalEscolhida = profissionaisPorServico[servicoEscolhido] || "";

  campoProfissional.value = profissionalEscolhida;
  // Desabilita as profissionais que não atendem ao serviço.
  Array.from(campoProfissional.options).forEach((opcao) => {
    opcao.disabled = opcao.value !== profissionalEscolhida;
  });

  resumoServico.textContent = servicoEscolhido
    ? campoServico.options[campoServico.selectedIndex].text
    : "Selecione um serviço";

  resumoProfissional.textContent = profissionalEscolhida
    ? campoProfissional.options[campoProfissional.selectedIndex].text
    : "Selecione uma profissional";

  const detalhes = detalhesPorServico[servicoEscolhido];

  if (detalhes) {
    resumoValor.textContent = detalhes.preco.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    resumoDuracao.textContent = `${detalhes.duracao} minutos`;
  } else {
    resumoValor.textContent = "—";
    resumoDuracao.textContent = "—";
  }
}

// ATUALIZA DATA E HORÁRIO NO RESUMO
function atualizarDataHorario() {
  const dataEscolhida = campoData.value;

  const horarioSelecionado = document.querySelector(
    'input[name="horario"]:checked',
  );

  if (dataEscolhida && horarioSelecionado) {
    const [ano, mes, dia] = dataEscolhida.split("-");

    resumoDataHorario.textContent = `${dia}/${mes}/${ano} às ${horarioSelecionado.value}`;
  } else {
    resumoDataHorario.textContent = "Escolha a data e o horário";
  }
}

// DEFINE A DATA MÍNIMA NO HORÁRIO LOCAL
function atualizarDataMinima() {
  const hoje = new Date();

  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  campoData.min = `${ano}-${mes}-${dia}`;
}

// VALIDA A DATA SEM ABRIR AVISOS DURANTE A DIGITAÇÃO
function validarData() {
  atualizarDataMinima();
  campoData.setCustomValidity("");

  if (!campoData.value || campoData.validity.badInput) {
    return;
  }

  if (campoData.validity.rangeUnderflow) {
    campoData.setCustomValidity("Escolha a data de hoje ou uma data futura.");
    return;
  }

  const data = new Date(`${campoData.value}T12:00:00`);
  const diaDaSemana = data.getDay();

  if (diaDaSemana === 0 || diaDaSemana === 1) {
    campoData.setCustomValidity("O salão atende de terça-feira a sábado.");
  }
}

function limparHorario() {
  camposHorario.forEach((campoHorario) => {
    campoHorario.checked = false;
  });

  atualizarDataHorario();
}

// SELEÇÃO PELOS CARDS
botoesServicos.forEach((botao) => {
  botao.addEventListener("click", () => {
    // Se o serviço mudou, limpa o horário anterior.
    if (campoServico.value !== botao.dataset.servico) {
      limparHorario();
    }

    // Seleciona o novo serviço e atualiza o resumo.
    campoServico.value = botao.dataset.servico;
    atualizarAtendimento();

    // Leva a página até o formulário.
    secaoAgendamento.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
});

// SELEÇÃO PELO FORMULÁRIO
campoServico.addEventListener("change", () => {
  limparHorario();
  atualizarAtendimento();
});

// Enquanto digita, limpa o erro anterior sem mostrar aviso.
campoData.addEventListener("input", () => {
  campoData.setCustomValidity("");
});

// Ao sair do campo, valida e atualiza o resumo.
campoData.addEventListener("blur", () => {
  validarData();
  atualizarDataHorario();
});

// Atualiza o resumo quando a data muda.
campoData.addEventListener("change", atualizarDataHorario);

// Atualiza o resumo quando um horário é marcado.
camposHorario.forEach((campoHorario) => {
  campoHorario.addEventListener("change", atualizarDataHorario);
});

// Limpa o erro do nome enquanto a cliente digita.
campoNome.addEventListener("input", () => {
  campoNome.setCustomValidity("");
});

// SOLICITAÇÃO PELO WHATSAPP
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  validarData();
  atualizarAtendimento();
  atualizarDataHorario();

  const nome = campoNome.value.trim();

  campoNome.setCustomValidity(nome ? "" : "Digite seu nome.");

  // Aqui os avisos são mostrados, se necessário.
  if (!formulario.reportValidity()) {
    return;
  }

  const servico = campoServico.options[campoServico.selectedIndex].text;

  const profissional =
    campoProfissional.options[campoProfissional.selectedIndex].text;

  const numero = whatsappPorProfissional[campoProfissional.value];

  if (!numero) {
    alert("Projeto demonstrativo: envio pelo WhatsApp indisponível.");
    return;
  }

  const detalhes = detalhesPorServico[campoServico.value];

  const horario = document.querySelector('input[name="horario"]:checked').value;

  const [ano, mes, dia] = campoData.value.split("-");
  const dataFormatada = `${dia}/${mes}/${ano}`;

  const preco = detalhes.preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const mensagem = [
    `Olá, ${profissional}! Meu nome é ${nome}.`,
    "Gostaria de solicitar um atendimento no Studio Aurora:",
    "",
    `Serviço: ${servico}`,
    `Data desejada: ${dataFormatada}`,
    `Horário desejado: ${horario}`,
    `Valor informado: ${preco}`,
    `Duração: ${detalhes.duracao} minutos`,
    "",
    "Você tem disponibilidade?",
  ].join("\n");

  const link = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

  window.open(link, "_blank", "noopener,noreferrer");
});

// PREPARA O FORMULÁRIO AO CARREGAR A PÁGINA
atualizarDataMinima();
atualizarAtendimento();
atualizarDataHorario();
