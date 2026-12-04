// ============================================================
//  CONFIGURAÇÃO DA LOJA CONSTRUFÁCIL — único arquivo para editar
// ============================================================
window.CF_CONFIG = {
  // WhatsApp que recebe os pedidos (só números, com 55 + DDD)
  whatsapp: '5512991475978',

  // Endereço do Google Apps Script (planilha). Enquanto estiver vazio,
  // o site roda em MODO DEMONSTRAÇÃO: os produtos vêm de produtos.json
  // e o que o vendedor cadastra fica salvo só naquele celular.
  apiUrl: 'https://script.google.com/macros/s/AKfycbxLKGNYMD0NC5Jk1dRBVEBxdlRDXbGiTyJdMw0UxAjzsILFSJwJHPkRmXuMAHMgGIoOEw/exec',

  // Senha do painel: aqui fica só o "resumo" (hash) da senha, nunca a senha.
  // Senha atual da demonstração: 2001. Para trocar, veja LEIA-ME.md.
  pinHash: '85d6385b945c0d602103db39b0b654b2af93b5127938e26a959c123f0789b948',

  telefone: '(12) 3631-4409',
  endereco: 'Av. Santa Cruz do Areão, 896 – Vila Areão, Taubaté/SP'
};
