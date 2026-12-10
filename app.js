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

// Primeira chamada, curta. As posições pares lembram o porquê; as ímpares só incentivam.
// O app alterna entre as duas, para o motivo não virar repetição.
const CHAMADAS = [
  'Ei, lembra por que você começou: {porque}.',
  'Cadê você? Só mais {falta} e o descanso é seu.',
  'Pensa no que te trouxe aqui: {porque}.',
  'Volta aqui. Começar era o mais difícil, e você já fez.',
  'Você me contou o motivo: {porque}.',
  'Um passinho só: volta e faz a próxima parte.',
  'Isso tudo tem um porquê: {porque}.',
  'A distração pode esperar. Faltam {falta}.',
  'Não esquece: {porque}.',
  'Respira fundo e volta. Você dá conta.'
];

// Se a pessoa continua fora: mais longa e mais firme.
const CHAMADAS_FORTES = [
  'Se liga! Você mesmo me disse que isso é importante: {porque}. Volta agora.',
  'Ei, já faz um tempo que você saiu. Se parar agora, essa tarefa vai te perseguir até a noite.',
  'Para tudo e me escuta. Você já começou, não joga esse esforço fora. Faltam {falta}.',
  'Imagina o alívio de ver isso pronto. Está na sua mão: volta agora e termina.',
  'Larga o que você está fazendo e lembra do seu objetivo: {porque}. Ainda dá tempo.'
];

const ELOGIOS = ['Boa!', 'Isso!', 'Aí sim!', 'Mandou bem!', 'Voltou!'];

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

function montarFala(modelo, faltaSeg, porque) {
  const motivo = porque.trim().replace(/[.!?]+$/, '');
  const falta = textoFalta(faltaSeg);
  let frase = modelo;
  if (falta.startsWith('1 ')) frase = frase.replace('Faltam {', 'Falta {').replace('Restam {', 'Resta {');
  frase = frase.replace('{falta}', () => falta).replace('{porque}', () => motivo);
  // Letra maiúscula no começo de cada frase.
  return frase.replace(/(^|[.!?] )(\p{Ll})/gu, (tudo, antes, letra) => antes + letra.toUpperCase());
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
    chamadas: 0,             // quantas chamadas curtas já saíram
    ultimaComMotivo: null,
    ultimaSemMotivo: null,
    ultimaForte: null,
    ultimoElogio: null
  };
}

// Alterna: uma chamada com o porquê, a seguinte sem.
function proximaCurta(s, aleatorio) {
  const resto = s.chamadas % 2;
  const chave = resto === 0 ? 'ultimaComMotivo' : 'ultimaSemMotivo';
  s[chave] = sortear(CHAMADAS.length / 2, s[chave], aleatorio);
  s.chamadas += 1;
  return CHAMADAS[s[chave] * 2 + resto];
}

function proximaForte(s, aleatorio) {
  s.ultimaForte = sortear(CHAMADAS_FORTES.length, s.ultimaForte, aleatorio);
  return CHAMADAS_FORTES[s.ultimaForte];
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
        eventos.push({ tipo: 'chamada', forte: !nova, fala: montarFala(modelo, s.focoTotal - s.tempo, s.porque) });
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
