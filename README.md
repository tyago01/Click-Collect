# 🛍️ Click & Collect

**Comida boa, preço justo e menos desperdício.**

Projeto acadêmico da disciplina de **Front-end**, do curso de Análise e Desenvolvimento de Sistemas (ADS) da Unipaulistana, em 2026.

🔗 **Acesse o site:** https://tyago01.github.io/Click-Collect/

---

## 📌 Sobre

Aplicação web que conecta **padarias, mercados e restaurantes** a pessoas da vizinhança. Os estabelecimentos divulgam alimentos **próximos do vencimento com desconto**, e o consumidor **reserva pelo site e retira no local**, ajudando a **reduzir o desperdício de comida**.

## ✨ Funcionalidades

- Cadastro e login de usuários, com validação dos campos
- Busca de ofertas por **CEP** ou pela **localização atual**, em um raio de 10 km
- Listagem de ofertas, ordenadas pela distância
- Reserva para retirada no local e cancelamento da reserva
- Perfil do usuário e tela de impacto
- Layout **responsivo**: no celular, o menu vira uma barra inferior

## 🛠️ Tecnologias

- **HTML5:** estrutura das telas
- **CSS3:** estilização e responsividade (Flexbox, Grid e media queries)
- **JavaScript:** validações, manipulação do DOM, navegação entre telas e consumo de APIs (`fetch`, `async/await`)
- **localStorage:** armazenamento de usuários, ofertas e reservas no navegador
- **Git e GitHub Pages:** versionamento e hospedagem

## 🌐 APIs

| API | Finalidade |
|---|---|
| [ViaCEP](https://viacep.com.br) | Converte o CEP em endereço |
| [Nominatim / OpenStreetMap](https://nominatim.org) | Converte o endereço em coordenadas para calcular a distância |
| Geolocation API (navegador) | Obtém a localização atual do usuário |

## 🚀 Como executar

Abra o link do GitHub Pages ou baixe o projeto e abra o arquivo `index.html` no navegador. Não é preciso instalar nada.

```
click-collect/
├── index.html   # estrutura
├── style.css    # estilos
├── script.js    # lógica e APIs
└── img/         # imagens
```

## 👨‍💻 Equipe

- Tiago Pereira dos Santos
- João Pedro Mendes Negocia
- Inui Matheus da Silva Paiva Lira
- Matheus Lages Lopes da Silva
