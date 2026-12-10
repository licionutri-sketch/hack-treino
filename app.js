// Regras do app. Nada aqui mexe na tela: quem chama é o index.html.

// Pomodoro: valores iniciais e limites que a pessoa pode escolher (minutos e blocos).
const POMODORO = {
  foco:     { padrao: 25, min: 1, max: 90, nome: 'O foco' },
  descanso: { padrao: 5,  min: 1, max: 30, nome: 'O descanso' },
  blocos:   { padrao: 4,  min: 1, max: 8,  nome: 'O número de blocos' },
  longo:    { padrao: 15, min: 1, max: 60, nome: 'O descanso longo' }
};

const CONFIG = {
  demoFocoSeg: 60,
  demoDescansoSeg: 15,
  demoLongoSeg: 30,
  limiteSeg: 10,          // tempo distraído até contar uma distração
  repetirSeg: 30,         // se continuar fora, chama de novo, com mais força
  voltaSeg: 1.5,          // tempo focado para considerar que a pessoa voltou
  celularCerteza: 0.55,   // certeza mínima (0 a 1) para um objeto contar como celular
  celularOlhadas: 5,      // quantas olhadas recentes são comparadas
  celularMinimo: 3,       // em quantas delas o celular precisa aparecer
  desvioLado: 0.18,       // quanto o rosto precisa virar para o lado
  desvioBaixo: 0.12       // quanto o rosto precisa abaixar
};

const ATIVIDADES = {
  computador: 'Trabalho no computador',
  livro: 'Leitura em livro físico',
  caderno: 'Escrita em caderno'
};

// As falas nunca repetem o que a pessoa escreveu. O app procura palavras do texto,
// descobre o tema e escolhe frases prontas sobre ele. Não é IA: é de graça e roda no navegador.
// "palavras" é comparado com o texto sem acentos.
const TEMAS = {
  tempoLivre: {
    palavras: /\b(tempo|livre|liberdade|noite|descans|lazer|cedo)/,
    curtas: ['Seu tempo livre está logo ali. Volta!', 'Quanto antes terminar, mais o dia é seu.', 'Imagina a noite leve, sem nada pendente.'],
    fortes: ['Ei, cada minuto aí fora sai do seu tempo livre. Volta agora e garante a sua noite.']
  },
  treino: {
    palavras: /\b(trein|academia|exercicio|corrida|correr|musculacao)/,
    curtas: ['Aquele treino sem pressa está te esperando.', 'Termina aqui e vai mexer esse corpo.', 'Foco agora, treino depois. Bora!'],
    fortes: ['Ó, se isso atrasar, quem sai perdendo é o seu treino. Volta agora, você merece esse horário.']
  },
  comida: {
    palavras: /\b(comer|comida|alimenta|cozinh|jantar|almoc)/,
    curtas: ['Imagina comer com calma hoje. Volta!', 'Uma refeição sem correria começa agora.', 'Termina isso e vai comer bem.'],
    fortes: ['Se isso se arrastar, hoje vira lanche correndo de novo. Volta agora e garante uma refeição de verdade.']
  },
  saude: {
    palavras: /\b(saude|viver|vida|dormir|sono|ansiedade|paz|bem.estar|qualidade)/,
    curtas: ['Viver melhor começa neste bloco.', 'Sua cabeça vai agradecer quando acabar.', 'Cuida de você: termina isso.'],
    fortes: ['Pendência acumulada pesa na cabeça e no sono. Volta agora e tira esse peso de cima de você.']
  },
  familia: {
    palavras: /\b(familia|filh|mae\b|pai\b|pais\b|namorad|espos|marido|amig)/,
    curtas: ['Tem gente querida esperando você terminar.', 'Termina aqui e vai curtir quem você ama.', 'Mais foco agora, mais presença depois.'],
    fortes: ['Pensa em quem quer a sua companhia hoje. Volta, termina, e depois esteja lá por inteiro.']
  },
  estudo: {
    palavras: /\b(estud|prova|concurso|faculdade|aprender|residencia|curso|ler\b|capitulo|passar)/,
    curtas: ['Cada página te deixa mais perto. Volta!', 'Quem aprova é quem volta. Bora!', 'Seu eu do futuro está torcendo por essa leitura.'],
    fortes: ['Se liga! O resultado que você quer é construído exatamente nestes minutos. Volta pro estudo agora.']
  },
  trabalho: {
    palavras: /\b(trabalh|paciente|client|consulta|prazo|chefe|entregar|projeto|agenda|atender|organizar)/,
    curtas: ['Coisa organizada, cabeça tranquila. Volta!', 'Falta pouco para riscar isso da lista.', 'Quem depende do seu trabalho agradece.'],
    fortes: ['Ei, essa tarefa não vai se fazer sozinha, e amanhã ela volta maior. Resolve agora, você sabe como.']
  },
  dinheiro: {
    palavras: /\b(dinheiro|grana|pagar|salario|divida|renda|financ|contas\b|boleto)/,
    curtas: ['Esse foco vale dinheiro. Volta!', 'Seu bolso agradece cada minuto aqui.', 'Contas em dia começam com tarefa feita.'],
    fortes: ['Se liga, parado isso não paga nada. Volta agora e faz o seu esforço virar resultado no bolso.']
  },
  criacao: {
    palavras: /\b(video|publicar|post|escrever|roteiro|conteudo|carrossel|criar)/,
    curtas: ['Tem gente esperando para ver o que você cria.', 'Ideia boa só vale quando sai. Volta!', 'Mais um parágrafo e a coisa anda.'],
    fortes: ['Rascunho parado ninguém vê. Volta agora, termina do jeito que der e depois você melhora.']
  }
};

// Usado quando o texto não combina com nenhum tema.
const SEM_TEMA = {
  curtas: ['Lembra por que você começou. Volta!', 'Isso importa para você. Bora!', 'Pensa em como vai ser bom terminar.']
};

// Incentivos que servem para qualquer um. O app alterna entre estes e os do tema.
const CHAMADAS_GERAIS = [
  'Cadê você? Só mais {falta} e o descanso é seu.',
  'Volta aqui. Começar era o mais difícil, e você já fez.',
  'Um passinho só: volta e faz a próxima parte.',
  'A distração pode esperar. Faltam {falta}.',
  'Respira fundo e volta. Você dá conta.'
];

// Se a pessoa continua fora: mais longa e mais firme.
const FORTES_GERAIS = [
  'Ei, já faz um tempo que você saiu. Se parar agora, essa tarefa vai te perseguir até a noite.',
  'Para tudo e me escuta. Você já começou, não joga esse esforço fora. Faltam {falta}.',
  'Imagina o alívio de ver isso pronto. Está na sua mão: volta agora e termina.',
  'Larga o que você está fazendo. Você prometeu isso a si mesmo, e ainda dá tempo de cumprir.'
];

const ELOGIOS = [
  'Boa!', 'Isso!', 'Aí sim!', 'Mandou bem!', 'Muito bem!', 'Legal!', 'Ótimo!', 'Parabéns, voltou!'
];

// Descobre os temas do que a pessoa escreveu.
function detectarTemas(texto) {
  const limpo = texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  return Object.keys(TEMAS).filter(nome => TEMAS[nome].palavras.test(limpo));
}

const EXEMPLOS = [
  { atividade: 'Responder e organizar a agenda', porque: 'quero terminar hoje e ter a noite livre', tipo: 'computador' },
  { atividade: 'Ler um capítulo de nutrição', porque: 'quero atender melhor meus pacientes', tipo: 'livro' },
  { atividade: 'Escrever o roteiro de um vídeo', porque: 'prometi publicar nesta semana', tipo: 'caderno' }
];

function validarPreparo(dados) {
  const erros = [];
  const atividade = (dados.atividade || '').trim();
  const porque = (dados.porque || '').trim();
  if (!atividade) erros.push('Escreva o que você vai fazer.');
  if (atividade.length > 100) erros.push('A atividade pode ter no máximo 100 letras.');
  if (!porque) erros.push('Escreva por que isso é importante para você.');
  if (porque.length > 200) erros.push('O porquê pode ter no máximo 200 letras.');
  if (!Object.keys(ATIVIDADES).includes(dados.tipo)) erros.push('Escolha uma das 3 opções.');
  Object.entries(POMODORO).forEach(([chave, regra]) => {
    const v = dados[chave];
    if (v === undefined) return;   // sem escolha, vale o padrão
    if (!Number.isInteger(v) || v < regra.min || v > regra.max) {
      erros.push(`${regra.nome} vai de ${regra.min} a ${regra.max}.`);
    }
  });
  return erros;
}

function formatarTempo(seg) {
  const s = Math.max(0, Math.ceil(seg));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

function textoFalta(seg) {
  const s = Math.max(1, Math.ceil(seg));
  if (s < 60) return s + (s === 1 ? ' segundo' : ' segundos');
  const m = Math.round(s / 60);
  return m + (m === 1 ? ' minuto' : ' minutos');
}

// Escolhe uma fala diferente da anterior.
function sortear(total, anterior, aleatorio = Math.random) {
  if (anterior === null || total < 2) return Math.floor(aleatorio() * total);
  const i = Math.floor(aleatorio() * (total - 1));
  return i >= anterior ? i + 1 : i;
}

const simplificar = texto => texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

// Confere o que a IA mandou. Descarta frase vazia, longa demais ou que copie o que a pessoa escreveu.
// Devolve null se não sobrar o suficiente.
function lerRespostaIA(texto, dados) {
  let json;
  try { json = JSON.parse(texto.replace(/^\s*```(json)?|```\s*$/g, '')); }
  catch (e) { return null; }
  const proibidos = [dados.atividade, dados.porque].map(simplificar).filter(p => p.split(' ').length > 1);
  const limpar = lista => (Array.isArray(lista) ? lista : [])
    .filter(f => typeof f === 'string')
    .map(f => f.trim())
    .filter(f => f && f.length <= 220 && !/[{}<>]/.test(f))
    .filter(f => !proibidos.some(p => simplificar(f).includes(p)));
  const curtas = limpar(json && json.curtas);
  const fortes = limpar(json && json.fortes);
  return curtas.length >= 3 && fortes.length >= 1 ? { curtas, fortes } : null;
}

// Preenche quanto tempo falta, no singular quando for 1.
function montarFala(modelo, faltaSeg) {
  const falta = textoFalta(faltaSeg);
  const frase = falta.startsWith('1 ') ? modelo.replace('Faltam {', 'Falta {') : modelo;
  return frase.replace('{falta}', falta);
}

// Posição do rosto a partir de pontos do MediaPipe.
// lado: onde o nariz está entre as bordas do rosto. vertical: onde está entre olhos e boca.
function medirRosto(p) {
  const olhosY = (p[33].y + p[263].y) / 2;
  const bocaY = (p[13].y + p[14].y) / 2;
  return {
    lado: (p[1].x - p[234].x) / (p[454].x - p[234].x),
    vertical: (p[1].y - olhosY) / (bocaY - olhosY)
  };
}

// historico = uma entrada por olhada da câmera: a certeza de ter visto um celular (0 se não viu).
// Um palpite isolado do detector não basta.
function temCelular(historico) {
  return historico.slice(-CONFIG.celularOlhadas)
    .filter(certeza => certeza >= CONFIG.celularCerteza).length >= CONFIG.celularMinimo;
}

// leitura = { rosto: {lado, vertical} ou null, pessoa: bool, celular: bool }
// Devolve 'foco', 'celular', 'fora', 'lado' ou 'baixo'.
function classificar(leitura, tipo, base) {
  const olhaParaBaixo = tipo !== 'computador';
  if (leitura.celular) return 'celular';
  if (!leitura.rosto) {
    // Lendo ou escrevendo, o rosto pode sumir porque a cabeça está abaixada.
    return olhaParaBaixo && leitura.pessoa ? 'foco' : 'fora';
  }
  if (!base) return 'foco';
  if (Math.abs(leitura.rosto.lado - base.lado) > CONFIG.desvioLado) return 'lado';
  if (!olhaParaBaixo && leitura.rosto.vertical - base.vertical > CONFIG.desvioBaixo) return 'baixo';
  return 'foco';
}

function criarSessao(dados, demo = false) {
  const escolha = chave => dados[chave] ?? POMODORO[chave].padrao;
  const curto = demo ? CONFIG.demoDescansoSeg : escolha('descanso') * 60;
  return {
    atividade: dados.atividade.trim(),
    porque: dados.porque.trim(),
    tipo: dados.tipo,
    focoTotal: demo ? CONFIG.demoFocoSeg : escolha('foco') * 60,
    descansoCurto: curto,
    descansoLongo: demo ? CONFIG.demoLongoSeg : escolha('longo') * 60,
    descansoTotal: curto,    // descanso do bloco atual
    blocos: escolha('blocos'),
    bloco: 1,
    tempoAnterior: 0,        // foco somado dos blocos que já passaram
    fase: 'foco',            // 'foco', 'descanso' ou 'fim'
    pausada: false,
    tempo: 0,                // tempo de foco já passado neste bloco
    descanso: 0,
    fora: 0,                 // tempo seguido distraído
    volta: 0,                // tempo seguido focado depois de sair
    distraido: false,
    avisado: false,
    ultimoAviso: null,
    distracoes: 0,
    tempoDistraido: 0,
    temas: detectarTemas(dados.atividade + ' ' + dados.porque),
    chamadas: 0,             // quantas chamadas curtas já saíram
    fortes: 0,               // quantas chamadas fortes já saíram
    ultimaDoTema: null,
    ultimaGeral: null,
    ultimaForteDoTema: null,
    ultimaForteGeral: null,
    falasIA: null,           // preenchido se a pessoa usar a IA
    ultimaDaIA: null,
    ultimaForteDaIA: null,
    ultimoElogio: null
  };
}

function escolher(s, chave, lista, aleatorio) {
  s[chave] = sortear(lista.length, s[chave], aleatorio);
  return lista[s[chave]];
}

// Alterna: uma chamada sobre o tema da pessoa, a seguinte geral.
// Quando a IA já respondeu (s.falasIA), as frases dela têm preferência.
function proximaCurta(s, aleatorio) {
  if (s.falasIA) return escolher(s, 'ultimaDaIA', s.falasIA.curtas, aleatorio);
  const doTema = s.temas.length ? s.temas.flatMap(t => TEMAS[t].curtas) : SEM_TEMA.curtas;
  return s.chamadas++ % 2 === 0
    ? escolher(s, 'ultimaDoTema', doTema, aleatorio)
    : escolher(s, 'ultimaGeral', CHAMADAS_GERAIS, aleatorio);
}

function proximaForte(s, aleatorio) {
  if (s.falasIA) return escolher(s, 'ultimaForteDaIA', s.falasIA.fortes, aleatorio);
  const doTema = s.temas.flatMap(t => TEMAS[t].fortes);
  return s.fortes++ % 2 === 0 && doTema.length
    ? escolher(s, 'ultimaForteDoTema', doTema, aleatorio)
    : escolher(s, 'ultimaForteGeral', FORTES_GERAIS, aleatorio);
}

// Depois do último bloco vem o descanso longo.
function irParaDescanso(s, fala) {
  const ultimo = s.blocos > 1 && s.bloco === s.blocos;
  s.fase = 'descanso';
  s.descanso = 0;
  s.descansoTotal = ultimo ? s.descansoLongo : s.descansoCurto;
  s.fora = 0;
  s.volta = 0;
  s.distraido = false;
  s.avisado = false;
  return { tipo: 'fimFoco', fala: fala || (ultimo ? 'Último bloco feito! Agora o descanso longo.' : 'Bloco concluído. Você conseguiu! Agora descanse.') };
}

// Fim do descanso: começa o próximo bloco ou encerra.
function terminarDescanso(s) {
  if (s.bloco >= s.blocos) {
    s.fase = 'fim';
    s.descanso = s.descansoTotal;
    return { tipo: 'fim', fala: 'Você terminou todos os blocos. Parabéns!' };
  }
  s.bloco += 1;
  s.tempoAnterior += s.tempo;
  s.tempo = 0;
  s.descanso = 0;
  s.descansoTotal = s.descansoCurto;
  s.ultimoAviso = null;
  s.fase = 'foco';
  return { tipo: 'fimDescanso', fala: `Descanso acabou. Vamos para o bloco ${s.bloco}.` };
}

// Botão de adiantar: do foco para o descanso, ou do descanso para o próximo bloco.
function pular(s) {
  if (s.fase === 'fim') return [];
  s.pausada = false;
  return [s.fase === 'foco' ? irParaDescanso(s, 'Ok, hora de descansar.') : terminarDescanso(s)];
}

// Avança o relógio em dt segundos. Devolve os acontecimentos (falas e mudanças de fase).
function avancar(s, dt, situacao, aleatorio = Math.random) {
  const eventos = [];
  if (s.pausada || s.fase === 'fim' || dt <= 0) return eventos;

  if (s.fase === 'descanso') {
    s.descanso = Math.min(s.descansoTotal, s.descanso + dt);
    if (s.descanso >= s.descansoTotal) eventos.push(terminarDescanso(s));
    return eventos;
  }

  const passo = Math.min(dt, s.focoTotal - s.tempo);
  s.tempo += passo;

  if (situacao !== 'foco') {
    s.volta = 0;
    s.fora += passo;
    if (s.fora >= CONFIG.limiteSeg) {
      const nova = !s.distraido;
      if (nova) {
        s.distraido = true;
        s.distracoes += 1;
        s.tempoDistraido += s.fora;
      } else {
        s.tempoDistraido += passo;
      }
      const repetir = !nova && s.tempo - s.ultimoAviso >= CONFIG.repetirSeg;
      if ((nova || repetir) && s.tempo < s.focoTotal) {
        const modelo = nova ? proximaCurta(s, aleatorio) : proximaForte(s, aleatorio);
        s.ultimoAviso = s.tempo;
        s.avisado = true;
        eventos.push({ tipo: 'chamada', forte: !nova, fala: montarFala(modelo, s.focoTotal - s.tempo) });
      }
    }
  } else if (s.fora > 0) {
    s.volta += passo;
    if (s.volta >= CONFIG.voltaSeg) {
      if (s.avisado) {
        s.ultimoElogio = sortear(ELOGIOS.length, s.ultimoElogio, aleatorio);
        eventos.push({ tipo: 'elogio', fala: ELOGIOS[s.ultimoElogio] });
      }
      s.fora = 0;
      s.volta = 0;
      s.distraido = false;
      s.avisado = false;
    }
  }

  if (s.tempo >= s.focoTotal) eventos.push(irParaDescanso(s));
  return eventos;
}

function resumo(s) {
  const total = s.tempoAnterior + s.tempo;
  return {
    focadoSeg: Math.max(0, total - s.tempoDistraido),
    totalSeg: total,
    distracoes: s.distracoes
  };
}

// Guarda o último preenchimento no próprio navegador.
function salvarPreparo(dados, armazem = window.localStorage) {
  try { armazem.setItem('foco.preparo', JSON.stringify(dados)); return true; }
  catch (e) { return false; }
}

function carregarPreparo(armazem = window.localStorage) {
  try { return JSON.parse(armazem.getItem('foco.preparo')); }
  catch (e) { return null; }
}
