const API_URL = "http://localhost:3000/usuarios";
const inputusuario = document.getElementById("inputUsuario");
const inputNovoUsuario = document.getElementById("inputNovoUsuario");
const inputNovaCidade = document.getElementById("inputCidadeNovoUsuario");
const botaoBuscar = document.getElementById("botaoBuscar");
const cardsContainer = document.getElementById("cardsContainer");
const botaoCadastrar = document.getElementById("cadastrarUsuario");
const mensagemContainer = document.getElementById("mensagemErro");
const cadastroForm = document.getElementById("formCadastro");
let usuariosEncontrados = [];
let temporizadorDebounce;
let temporizadorMensagem;

// Função assíncrona para buscar usuária na API
async function buscarUsuario() {
  // limpando a lista a cada nova busca e limpando o input do usuário
  cardsContainer.innerHTML = "";
  usuariosEncontrados = [];

  // Inicio do bloco try/cacht ( O bloco try/catch permite capturar e tratar falhas/erros durante a buscas. Esses erros podem ser por conexão de internet, vpn, erro de digitação )
  try {
    // Obtém o valor do campo input do usuário e o .trim elimina espaços em branco no inicio e no fim do texto
    const nomeUsuario = inputusuario.value.trim();

    // Verificar se o campo está vazio após remover os espaços extras, isso evite buscas desnecessárias com strings vazias.
    if (nomeUsuario === "") {
      // lança um erro para interraomper a execução e ir para o bloco catch
      throw new Error("O nome do usuário não pode ser vazio");
    }

    // Exibe uma mensagem enquanto acontece a busca
    cardsContainer.innerHTML = "<p>Buscando...</p>";

    // Fazendo a requisição get Á api usando o fetch, o parâmetro(?)name_likes filtra usuários cujo nome contem o texto digitado ( antes do fech colocamos o await pq é uma Promise
    const response = await fetch(`${API_URL}?name_like=${nomeUsuario}`);

    // Converte a resposta API para um objeto Javascript usando JSON, o await é necessário porque .json() também retorna um Promise
    const usuarios = await response.json();

    if (usuarios.length === 0) {
      inputusuario.value = "";
      throw new Error("Usuário não encontrado");
    }

    // limpa a lista antes de adicionar os novos resultados e remove a mensagem buscanco
    cardsContainer.innerHTML = "";

    // O método map() percorre cada item no array usuarios e cria um novo array com base na função que fornecemos. pega os dados brutos para um formato mais simples e extrai apenas as propriedades que serão utilizadas (nome,endereço)
    const retorno = usuarios.map((usuario) => {
      return {
        id: usuario.id,
        name: usuario.name,
        address: usuario.address,
      };
    });

    //  para mostrar na tela em ordem alfabetica o retorno dos usuários encontrados
    retorno.sort((a, b) => a.name.localeCompare(b.name));

    // o for itera sobre cada usuário no array de resultado, esse loop tradicional permite processar um usuário por vez
    for (let i = 0; i < retorno.length; i++) {
      // Variável armazena o usuário atual para facilitar o acesso
      let usuarioEspecifico = retorno[i];

      // Criar o HTML para o usuário encontrado
      criarCardUsuario(usuarioEspecifico);

      // Adiciona o usuário encontrado ao array
      usuariosEncontrados.push(usuarioEspecifico);
    }

    // limpa o campo input do usuário apos a pesquisa
    inputusuario.value = "";

    // Fim do bloco try e inicio do bloco cach para tratamento de erros
  } catch (error) {
    //  passando mensagem de erro
    cardsContainer.innerHTML = error.message;
  }
}

// botao buscar
botaoBuscar.addEventListener("click", function () {
  clearTimeout(temporizadorDebounce);
  buscarUsuario();
});

// Adicionando um listner para o evento input no campo de busca, este evento é
// disparado cada vez que o valor do campo muda ou seja a cada tecla digitada
inputusuario.addEventListener("input", function () {
  // limpa qq temporizador de debounce pendente, isso evita multiplas buscas qdo o usuário digita rapidamente
  clearTimeout(temporizadorDebounce);

  // Inicia um novo temporizador que executará a função após 500ms, a função só será executada se o usuário parar de digitar por meio segundo
  temporizadorDebounce = setTimeout(function () {
    // Verifica se o campo tem pelo menos 1 caractere para executar a função busca
    if (inputusuario.value.trim().length >= 1) {
      // Chamando a função buscarUsuario
      buscarUsuario();

      // Verifica se o campo estiver vazio
    } else if (inputusuario.value.trim().length === 0) {
      console.log("O campo nao pode ser em branco");

      // Limpa a lista de resultados
      cardsContainer.innerHTML = "";

      // Limpa o array de usuários encontrados para começar uma nova busca do zero
      usuariosEncontrados.length = 0;
    }

    // Define o tempo de espera do debounce:(ou seja so faz a requisição caso o usuário fique meio segundo sem digitar)
  }, 3000);
});

// Cadastrar usuário
// criando o envento no botao para cadastrar usuario
// Verificação correta do formulário
if (cadastroForm) {
  cadastroForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
      await cadastrarUsuario();
      inputNovoUsuario.value = "";
      inputNovaCidade.value = "";
      console.log("Usuário cadastrado com sucesso");
    } catch (error) {
      console.error("Erro ao cadastrar", error);
    }
  });
} else if (botaoCadastrar) {
  // Caso não tenha um formulário, usar o botão de cadastro
  botaoCadastrar.addEventListener("click", async function (event) {
    event.preventDefault();
    try {
      await cadastrarUsuario();
      inputNovoUsuario.value = "";
      inputNovaCidade.value = "";
      console.log("Usuário cadastrado com sucesso");
    } catch (error) {
      console.error("Erro ao cadastrar", error);
    }
  });
}

async function cadastrarUsuario() {
  try {
    const novoUsuario = inputNovoUsuario.value.trim();
    const novaCidade = inputNovaCidade.value.trim();

    console.log("Tentando cadastrar:", novoUsuario, novaCidade);

    if (!novoUsuario || !novaCidade) {
      throw new Error("Nome e cidade são obrigatórios");
    }
    
    const response = await fetch(`${API_URL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: novoUsuario,
        address: {
          city: novaCidade,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Erro ao cadastrar: ${response.status} - ${response.statusText}`
      );
    }

    // CORREÇÃO: json() em vez de jason()
    const usuarioCadastrado = await response.json();
    console.log("Usuário cadastrado com sucesso", usuarioCadastrado);

    if (mensagemContainer) {
      mensagemContainer.textContent = "Usuário cadastrado com sucesso!";
      
      setTimeout(() => {
        mensagemContainer.textContent = "";
      }, 3000);
    } else {
      alert("Usuário cadastrado com sucesso!");
    }

    return true;
  } catch (error) {
    // Tratamento mais seguro para o erro
    console.error("Erro no cadastro:", error);
    
    // Verificar se o elemento existe antes de tentar modificá-lo
    const formCadastroUsuario = document.getElementsByClassName("formCadastroUsuario")[0];
    if (formCadastroUsuario) {
      formCadastroUsuario.innerHTML += error.message;
    } else if (mensagemContainer) {
      mensagemContainer.textContent = error.message;
      mensagemContainer.style.color = "red";
    } else {
      alert("Erro: " + error.message);
    }
    
    throw error; // Propaga o erro para o tratamento acima
  }
}

// logica para montar o alterarDadosUsuario/PUT
// Coleta de dados: Depois da busca seleciona o usuario e abre um prompt.
// Validação: Verificação se os valores necessários foram fornecidos.
// Preparação dos dados: Montagem do objeto atualizado mantendo dados existentes e incorporando as alterações.
// Requisição HTTP: Envio da requisição PUT para a API, especificando o ID do usuário a ser atualizado.
// Verificação da resposta: Análise se a operação foi bem-sucedida.
// Processamento do resultado: Conversão da resposta em um objeto JavaScript.
// Atualização do CArd : Modificação do card.
// retorno para o usuário: Exibição de mensagem de sucesso ou erro.



async function alterarDadosUsuario(usuario) {
  // A função alterar ususario é feita a partir da busca que retorna os usuarios encontrados com os botoes de editar e excluir.
  // Exibe num prompt  o usuario escolhido para fazer a alteração
  const novoNome = prompt("Editar nome:", usuario.name);
  const novaCidade = prompt("Editar cidade:", usuario.address.city);

  // Se o usuário cancelar ou não preencher OK os dados não são atualizados.
  if (!novoNome || !novaCidade) {
    alert("Nome e cidade são obrigatórios para atualizar!");
    return; 
  
  }

  //   objeto que será enviado à API com os novos dados.
  //   operador spread (...) para copiar dados do usuário original e sobrescrever com os novos valores.
  const usuarioAtualizado = {
    ...usuario,// Copia todas as propriedades do usuário original
    name: novoNome, // Atualiza o nome com o novo valor
    address: {
      // Atualiza o endereço
      ...usuario.address, 
      city: novaCidade, // Atualiza a cidade com o novo valor
    },
  };

  try {
    // envia a requisição PUT para atualizar o usuário.
    // usa `${API_URL}/${usuario.id}` para indicar qual registro atualizar.
    const response = await fetch(`${API_URL}/${usuario.id}`, {
      method: "PUT", // O método PUT substitui  o recurso existente.
      headers: {
        "Content-Type": "application/json", // Informa que o corpo da requisição está em JSON.
      },
      body: JSON.stringify(usuarioAtualizado), // Converte o objeto atualizado para JSON.
    });

    // Verifica se a resposta é bem sucedida.
    if (!response.ok) {
      throw new Error(
        `Erro ao atualizar: ${response.status} - ${response.statusText}`
      );
    }

    // Converte a resposta para JSON para obter o usuário atualizado retornado pelo servidor.
    const usuarioRetorno = await response.json();

    // Exibe no console os dados atualizados.
    console.log("Usuário atualizado com sucesso:", usuarioRetorno);


    // Atualiza a informação do card na página:
    // Busca o card que contém o dado do usuário a ser alterado e modifica o conteúdo.
    const cardUsuario = document.querySelector(
      `.cardUsuario[data-id="${usuario.id}"]`
    );
    if (cardUsuario) {
      cardUsuario.querySelector(".nomeUsuario").innerText = usuarioRetorno.name;
      cardUsuario.querySelector(".cidadeUsuario").innerText =
        usuarioRetorno.address.city;
    }

    alert("Usuário atualizado com sucesso!");
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    alert("Falha ao atualizar usuário: " + error.message);
  }
}

// logica para montar o deletar
// fazer a busca e depois do rerorno escolher o usuario e clicar no botão delete
// Confirma se o usuário quer mesmo excluir o registro
// localiza o card do usuário
// HTTP: Envia uma requisição DELETE para a API, indicando o ID do usuário a ser excluído
// verifica se a operação foi bem-sucedida
// Remove o card
// Exibe mensagem de confirmação de exclusão
// em caso de erro, retorna uma mensagem de erro



async function deletarUsuario(id) {// o paremetro id recebe apenas o identificador unico do usuario que sera excluido

  // exibe um alert atraves do metodo confirm se o usuario quer mesmo excluir o usuario
  if (!confirm("Tem certeza que deseja excluir o usuário?")) {
    return;
  }

  // inicio try/catch 
  try {

    // encontra o usuario atraves da busca e seleciona pelo id
    const cardUsuario = document.querySelector(`.cardUsuario[data-id="${ id }"]`);
    
    // verifica se o card foi encontrado
    if (cardUsuario) {

      // adiciona uma mensagem durante a exclusão
      cardUsuario.classList.add("excluindo");
    }

    // variavel que recebe a promessa e  a base da api pelo id do usuario

    const response = await fetch(`${ API_URL }/${ id }`, {
      
      // metodo delete
      method: "DELETE",
    });

    

    // verifica se houve sucesso na requisição e se não foi bem sucedida lança um erro interrompe o bloco try e vai executar o bloco catch

    if (!response.ok) {
      throw new Error(
        `Erro ao excluir: ${response.status} - ${response.statusText}`
      );
    }

    // se o usuario for encontrado remove /atualiza sem precisar recarregar a pagina
    if (cardUsuario) {
      cardUsuario.remove();
    }

    // atualiza o array usuarioEncontrado removendo o usuario excluido
    // o metodo filter cria um novo array so com os elementos que atendem a condição
    // a condição usuario.id !== id  mantem apenas os usuarios que o ID é diferente do ID excluido
    usuariosEncontrados = usuariosEncontrados.filter(
      (usuario) => usuario.id !== id
    );

    // mensagem exibida de sucesso na exclusão
    alert("Usuário excluído com sucesso!");



    // inicia o bloco de tratamento de erros 
  } catch (error) {

    // busca o card do usuario caso o erro tenha ococrrido apos a primeira busca
    const cardUsuario = document.querySelector(`.cardUsuario[data-id="${id}"]`);
    if (cardUsuario) {

      // se o card for encontrado, remove a classe Excluindo para reverter numa mensagem de feedback que a operação nao foi concluida
      cardUsuario.classList.remove("excluindo");

      // exibe a mensagem de erro, informando o usuario 
      alert(`Falha ao excluir usuário: ${ error.message }`);
      
    }
  }
}

function criarCardUsuario(usuario) {
  const cardUsuario = document.createElement("div");
  cardUsuario.classList.add("cardUsuario");
  cardUsuario.dataset.id = usuario.id;

  cardUsuario.innerHTML = `

  <div class="nomeUsuario">${usuario.name}</div>
  <div class="cidadeUsuario">${usuario.address.city}</div>
  <div class="acoesUsuario">
  <button class="btnEditar">Editar</button>
 <button class="btnExcluir">Excluir</button>
      </div>

  `;

  // BOTAO EDITAR
  const btnEditar = cardUsuario.querySelector(".btnEditar");
  btnEditar.addEventListener("click", function () {
    // Quando o botão for clicado, chama a função alterarDadosUsuario passando o usuário
    alterarDadosUsuario(usuario);
  });

  // const btnEditar = cardUsuario.querySelector(".btnEditar");
  const btnExcluir = cardUsuario.querySelector(".btnExcluir");

  // btnEditar.addEventListener("click", function () { // alterarDadosUsuario(usuario.id); // });

  btnExcluir.addEventListener("click", function () {
    deletarUsuario(usuario.id);
  });

  cardsContainer.appendChild(cardUsuario);
}








