let exemplos = [
  { loja: "Padaria Pão Quente", produto: "Kit 10 pães franceses", preco: 4.50, quantidade: 8, validade: "2026-12-31", cep: "01310100", numero: "1000", endereco: "Avenida Paulista, 1000 - Bela Vista, São Paulo", lat: -23.5646, lon: -46.6527 },
  { loja: "Mercado Bom Preço", produto: "Iogurte natural (4 un.)", preco: 6.90, quantidade: 5, validade: "2026-12-31", cep: "04010100", numero: "200", endereco: "Rua Domingos de Morais, 200 - Vila Mariana, São Paulo", lat: -23.5850, lon: -46.6380 },
  { loja: "Restaurante Sabor Caseiro", produto: "Marmita do dia", preco: 12.00, quantidade: 10, validade: "2026-12-31", cep: "05422000", numero: "300", endereco: "Rua dos Pinheiros, 300 - Pinheiros, São Paulo", lat: -23.5660, lon: -46.6840 }
];

let ofertas = JSON.parse(localStorage.getItem("ofertas")) || exemplos;
let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let minhaPosicao = JSON.parse(localStorage.getItem("minhaPosicao"));
let usuarioLogado = null;
let telaAnterior = "inicio";
const RAIO_KM = 10;

const TELAS_CHEIAS = ["login", "cadastreSe", "localizacao", "impacto", "final"];

const CORES = ["#f6e3b4", "#f8cfc0", "#d4ecc6", "#d6e4f5", "#ead7f2"];

function salvarDados() {
  localStorage.setItem("ofertas", JSON.stringify(ofertas));
  localStorage.setItem("reservas", JSON.stringify(reservas));
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

function campo(id) {
  return document.getElementById(id).value.trim();
}

function mensagem(id, texto, cor) {
  let el = document.getElementById(id);
  el.innerText = texto;
  el.style.color = cor;
}

function seguro(texto) {
  return String(texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function dinheiro(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

function corDaLoja(nome) {
  let soma = 0;
  for (let i = 0; i < nome.length; i++) soma += nome.charCodeAt(i);
  return CORES[soma % CORES.length];
}

function dataBR(data) {
  return data ? data.split("-").reverse().join("/") : "";
}

function emBreve(servico) {
  alert("Entrar com " + servico + " estará disponível em breve.");
}

function sobreApp() {
  alert("Click & Collect\nComida boa, preço justo e menos desperdício.\n\nConectamos você a padarias, restaurantes e mercados com alimentos perto do vencimento.");
}

function mostrarTela(id) {
  let telas = document.querySelectorAll(".tela");
  for (let i = 0; i < telas.length; i++) telas[i].classList.remove("ativa");
  document.getElementById(id).classList.add("ativa");

  let cheia = TELAS_CHEIAS.includes(id);
  document.getElementById("menu").style.display = (usuarioLogado && !cheia) ? "flex" : "none";
  document.body.classList.toggle("sem-menu", cheia);
  document.body.classList.toggle("fundo-mapa", id == "buscar");

  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("ativo", b.dataset.tela == id));

  if (!cheia) telaAnterior = id;
  window.scrollTo(0, 0);

  listarReservas();
  listarOfertas();
  listarPromocoes();
  atualizarPerfil();
  atualizarImpacto();
  document.getElementById("btnMinhaLocal").style.display = minhaPosicao ? "" : "none";
}

function cadastrarUsuario() {
  let nome = campo("nomeUsuario"), email = campo("emailUsuario").toLowerCase(), senha = campo("senhaUsuario");
  if (nome == "" || email == "" || senha == "") return mensagem("msgUsuario", "Preencha todos os campos.", "red");
  if (!email.includes("@") || !email.includes(".")) return mensagem("msgUsuario", "E-mail inválido.", "red");
  if (senha.length < 6) return mensagem("msgUsuario", "A senha deve ter pelo menos 6 caracteres.", "red");
  if (senha != campo("confirmarSenha")) return mensagem("msgUsuario", "As senhas não são iguais.", "red");
  if (usuarios.find(u => u.email == email)) return mensagem("msgUsuario", "Este e-mail já está cadastrado.", "red");

  usuarios.push({ nome: nome, email: email, senha: senha });
  salvarDados();
  ["nomeUsuario", "emailUsuario", "senhaUsuario", "confirmarSenha"].forEach(id => document.getElementById(id).value = "");
  mensagem("msgUsuario", "", "");
  document.getElementById("emailLogin").value = email;
  mensagem("msgLogin", "Cadastro realizado! Agora é só entrar.", "green");
  mostrarTela("login");
}

function fazerLogin() {
  let email = campo("emailLogin").toLowerCase();
  let usuario = usuarios.find(u => u.email == email && u.senha == campo("senhaLogin"));
  if (!usuario) return mensagem("msgLogin", "E-mail ou senha incorretos.", "red");

  entrarComo(usuario);
  document.getElementById("senhaLogin").value = "";
  mensagem("msgLogin", "", "");

  if (!localStorage.getItem("perguntouLocal")) mostrarTela("localizacao");
  else mostrarTela("inicio");
}

function entrarComo(usuario) {
  usuarioLogado = usuario;
  localStorage.setItem("logado", usuario.email);
  document.getElementById("nomeLogado").innerText = usuario.nome.split(" ")[0];
}

function sair() {
  if (!confirm("Deseja sair da sua conta?")) return;
  atualizarImpacto();
  usuarioLogado = null;
  localStorage.removeItem("logado");
  mostrarTela("impacto");
}

function voltarDoImpacto() {
  mostrarTela(usuarioLogado ? telaAnterior : "login");
}

function irParaInicio() {
  mostrarTela(usuarioLogado ? "inicio" : "login");
}

function atualizarPerfil() {
  if (!usuarioLogado) return;
  let partes = usuarioLogado.nome.split(" ").filter(p => p != "");
  let iniciais = (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
  document.getElementById("avatar").innerText = iniciais;
  document.getElementById("perfilNome").innerText = usuarioLogado.nome;
  document.getElementById("perfilEmail").innerText = usuarioLogado.email;
}

function minhasReservas() {
  if (!usuarioLogado) return [];
  return reservas.filter(r => r.email == usuarioLogado.email);
}

function atualizarImpacto() {
  if (usuarioLogado) document.getElementById("minhasRefeicoes").innerText = minhasReservas().length;
}

function permitirLocalizacao() {
  localStorage.setItem("perguntouLocal", "sim");
  if (!navigator.geolocation) {
    mensagem("msgLocal", "Seu navegador não permite localização. Use o CEP na busca.", "red");
    return setTimeout(() => mostrarTela("inicio"), 1800);
  }
  mensagem("msgLocal", "Obtendo sua localização...", "gray");
  navigator.geolocation.getCurrentPosition(
    pos => {
      minhaPosicao = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      localStorage.setItem("minhaPosicao", JSON.stringify(minhaPosicao));
      mensagem("msgLocal", "", "");
      mostrarTela("buscar");
      buscarPorLocalizacao();
    },
    () => {
      mensagem("msgLocal", "Não foi possível obter a localização. Você pode buscar pelo CEP.", "red");
      setTimeout(() => { mensagem("msgLocal", "", ""); mostrarTela("inicio"); }, 1800);
    }
  );
}

document.querySelector("#localizacao .btn-contorno").addEventListener("click", () => localStorage.setItem("perguntouLocal", "sim"));

async function buscarCep(cep) {
  let resposta = await fetch("https://viacep.com.br/ws/" + cep + "/json/");
  let dados = await resposta.json();
  return dados.erro ? null : dados;
}

async function buscarCoordenadas(end) {
  let url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=";
  let resposta = await fetch(url + encodeURIComponent(end.logradouro + ", " + end.localidade + ", " + end.uf));
  let dados = await resposta.json();
  if (dados.length == 0) {
    resposta = await fetch(url + encodeURIComponent(end.localidade + ", " + end.uf));
    dados = await resposta.json();
  }
  if (dados.length == 0) throw new Error("Endereço sem coordenadas");
  return { lat: Number(dados[0].lat), lon: Number(dados[0].lon) };
}

function distancia(lat1, lon1, lat2, lon2) {
  let x = (lon2 - lon1) * 111 * Math.cos(lat1 * Math.PI / 180);
  let y = (lat2 - lat1) * 111;
  return Math.sqrt(x * x + y * y);
}

function listarPromocoes() {
  let area = document.getElementById("promocoes");
  area.innerHTML = "";
  let disponiveis = ofertas.filter(o => o.quantidade > 0);
  if (disponiveis.length == 0) {
    area.innerHTML = `<p class="vazio">Nenhuma promoção no momento.</p>`;
    return;
  }
  disponiveis.forEach(o => {
    let km = minhaPosicao ? `<span class="selo">${distancia(minhaPosicao.lat, minhaPosicao.lon, o.lat, o.lon).toFixed(1)} km</span>` : "";
    area.innerHTML += `<div class="card">
      <div class="cor-produto" style="background:${corDaLoja(o.loja)}"></div>
      <h3>${seguro(o.produto)}</h3><p>${seguro(o.loja)}</p>
      <p class="preco">${dinheiro(o.preco)}</p>${km}</div>`;
  });
}

async function buscarOfertas() {
  let cep = campo("cepBusca").replace("-", "");
  document.getElementById("resultado").innerHTML = "";
  if (cep.length != 8) return mensagem("msgBusca", "O CEP deve ter 8 números.", "red");

  mensagem("msgBusca", "Buscando...", "gray");
  try {
    let end = await buscarCep(cep);
    if (end == null) return mensagem("msgBusca", "CEP não encontrado.", "red");
    let eu = await buscarCoordenadas(end);
    let local = "Seu endereço: " + end.logradouro + ", " + end.bairro + " - " + end.localidade + "/" + end.uf + "\n";
    mostrarResultado(eu, local);
  } catch (erro) {
    mensagem("msgBusca", "Erro ao consultar as APIs. Verifique a internet.", "red");
  }
}

function buscarPorLocalizacao() {
  if (!minhaPosicao) return mostrarTela("localizacao");
  document.getElementById("cepBusca").value = "";
  mostrarResultado(minhaPosicao, "Usando sua localização atual.\n");
}

function mostrarResultado(eu, textoLocal) {
  let resultado = document.getElementById("resultado");
  resultado.innerHTML = "";

  let lista = [];
  ofertas.forEach((o, i) => {
    let km = distancia(eu.lat, eu.lon, o.lat, o.lon);
    if (o.quantidade > 0 && km <= RAIO_KM) lista.push({ i: i, km: km });
  });
  lista.sort((a, b) => a.km - b.km);

  if (lista.length == 0) return mensagem("msgBusca", textoLocal + "Nenhum estabelecimento na sua região (até " + RAIO_KM + " km).", "red");
  mensagem("msgBusca", textoLocal + lista.length + " oferta(s) a até " + RAIO_KM + " km de você:", "green");

  lista.forEach(item => {
    let o = ofertas[item.i];
    resultado.innerHTML += `<div class="card pedido">
      <div class="cor-produto" style="background:${corDaLoja(o.loja)}"></div>
      <div class="info">
        <h3 style="text-align:left;margin:0">${seguro(o.produto)}</h3>
        <p>${seguro(o.loja)} - ${seguro(o.endereco)}</p>
        <p><span class="selo">${item.km.toFixed(1)} km</span> Disponível: ${o.quantidade} · Validade: ${dataBR(o.validade)}</p>
      </div>
      <div class="lado"><p class="preco">${dinheiro(o.preco)}</p>
        <button onclick="reservar(${item.i})">Reservar</button></div>
    </div>`;
  });
}

function listarOfertas() {
  let area = document.getElementById("listaOfertas");
  area.innerHTML = "";
  let lista = [];
  ofertas.forEach((o, i) => {
    if (o.quantidade > 0) lista.push({ i: i, km: minhaPosicao ? distancia(minhaPosicao.lat, minhaPosicao.lon, o.lat, o.lon) : null });
  });
  if (minhaPosicao) lista.sort((a, b) => a.km - b.km);

  if (lista.length == 0) {
    area.innerHTML = `<div class="caixa vazio">Nenhuma oferta disponível no momento.</div>`;
    return;
  }
  lista.forEach(item => {
    let o = ofertas[item.i];
    let km = item.km != null ? `<span class="selo">${item.km.toFixed(1)} km</span> ` : "";
    area.innerHTML += `<div class="card pedido">
      <div class="cor-produto" style="background:${corDaLoja(o.loja)}"></div>
      <div class="info">
        <h3 style="text-align:left;margin:0">${seguro(o.produto)}</h3>
        <p>${seguro(o.loja)} - ${seguro(o.endereco)}</p>
        <p>${km}Disponível: ${o.quantidade} · Validade: ${dataBR(o.validade)}</p>
      </div>
      <div class="lado"><p class="preco">${dinheiro(o.preco)}</p>
        <button onclick="reservar(${item.i})">Reservar</button></div>
    </div>`;
  });
}

function reservar(i) {
  let o = ofertas[i];
  if (o.quantidade <= 0) return alert("Esta oferta acabou.");
  if (!confirm("Confirmar reserva?\n\n1x " + o.produto + "\n" + o.loja + "\nTotal: " + dinheiro(o.preco) + "\n\nRetirada no local: " + o.endereco)) return;

  reservas.push({
    numero: Math.floor(1000 + Math.random() * 9000),
    cliente: usuarioLogado.nome, email: usuarioLogado.email,
    produto: o.produto, loja: o.loja, preco: o.preco, endereco: o.endereco, validade: o.validade
  });
  o.quantidade--;
  salvarDados();
  alert("Reserva feita! Retire no estabelecimento.");

  if (document.getElementById("ofertas").classList.contains("ativa")) listarOfertas();
  else if (campo("cepBusca") != "") buscarOfertas();
  else buscarPorLocalizacao();
}

function listarReservas() {
  let area = document.getElementById("listaReservas");
  area.innerHTML = "";
  let minhas = minhasReservas();
  if (minhas.length == 0) {
    area.innerHTML = `<div class="caixa vazio">Você ainda não fez nenhuma reserva.<br>
      <button onclick="mostrarTela('buscar')">Buscar ofertas</button></div>`;
    return;
  }
  minhas.forEach(r => {
    let i = reservas.indexOf(r);
    area.innerHTML += `<div class="card pedido">
      <div class="cor-produto" style="background:${corDaLoja(r.loja)}"></div>
      <div class="info">
        <h3 style="text-align:left;margin:0">${seguro(r.loja)}</h3>
        <p>${seguro(r.produto)}</p>
        <p>Pedido #${r.numero || i + 1}${r.validade ? " · Retirar até " + dataBR(r.validade) : ""}</p>
        <span class="selo">Confirmado</span>
      </div>
      <div class="lado"><p class="preco">${dinheiro(r.preco)}</p>
        <button class="btn-pequeno btn-perigo" onclick="cancelarReserva(${i})">Cancelar</button></div>
    </div>`;
  });
}

function cancelarReserva(i) {
  if (!confirm("Deseja cancelar esta reserva?")) return;
  let r = reservas[i];
  let oferta = ofertas.find(o => o.loja == r.loja && o.produto == r.produto);
  if (oferta) oferta.quantidade++;
  reservas.splice(i, 1);
  salvarDados();
  listarReservas();
}

let emailSalvo = localStorage.getItem("logado");
let usuarioSalvo = usuarios.find(u => u.email == emailSalvo);
if (usuarioSalvo) {
  entrarComo(usuarioSalvo);
  mostrarTela("inicio");
} else {
  mostrarTela("login");
}
