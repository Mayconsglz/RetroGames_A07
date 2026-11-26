const API_URL = "http://localhost:3000"

const btnCadastrar = document.getElementById("btnCadastrar")
const btnCancelar = document.getElementById("btnCancelar")
const modal = document.getElementById("modalCadastro")
const form = document.getElementById("formJogo")
const lista = document.getElementById("listarJogos")
const mensagemVazia = document.getElementById("mensagemVazia")

let idEditando = null

btnCadastrar.addEventListener("click", () =>{
    modal.showModal()
})
btnCancelar.addEventListener("click", () =>{
    modal.close()
})
modal.addEventListener("close",()=>{
    idEditando = null
    form.reset()
})

//Carregar os jogos do BD (GET)
async function  carregarJogos() {
    try{
        const resposta = await fetch(API_URL + '/listar')
        const jogos = await resposta.json()

        lista.innerHTML=""

        if(jogos.length == 0){
            mensagemVazia.hidden = false
            lista.appendChild(mensagemVazia)
            return
        }

        mensagemVazia.hidden = true
        
        jogos.forEach(jogo =>{
            criarCard(jogo.id, jogo.nome, jogo.criador, jogo.genero, jogo.imagem, jogo.preco)
        })
    }catch (erro){
        console.error("Erro ao carregar o jogo: ", erro)
        alert("Não foi possivel conectar ao servidor")
    }

}

//O formulário decide se vai atualizar ou cadastrar
form.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    if (idEditando) {
        await atualizarJogo(idEditando)
    } else {
        await cadastrarJogo()
    }
})

// Função p/ Cadastrar (POST)
async function cadastrarJogo() {
    const novoJogo = {
        nome: document.getElementById("nome").value.trim(),
        criador: document.getElementById("criador").value.trim(),
        genero: document.getElementById("genero").value.trim(),
        imagem: document.getElementById("imagem").value.trim(),
        preco: Number(document.getElementById("preco").value)
    }

    console.log("Cadastrando Jogo:", novoJogo)

    try {
        const resposta = await fetch(API_URL + '/cadastrar', {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoJogo)
        })

        if (resposta.ok) {
            form.reset()
            modal.close()
            carregarJogos()
        } else {
            alert("Erro ao salvar jogos. Verifique BD")
        }
    } catch (erro) {
        console.error("Erro na requisição:", erro)
        alert("Erro de conexão com o servidor")
    }
}

async function atualizarJogo(id) {
    const jogoAtualizado = {
        nome: document.getElementById("nome").value.trim(),
        criador: document.getElementById("criador").value.trim(),
        genero: document.getElementById("genero").value.trim(),
        imagem: document.getElementById("imagem").value.trim(),
        preco: Number(document.getElementById("preco").value)
    }
    try{
        const resposta = await fetch(API_URL + '/atualizar/'+ id,{
            method:"PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(jogoAtualizado)
        })
        if(resposta.ok){
            modal.close()
            carregarJogos()
        }else {
            alert("Erro ao atualizar jogo. Verificar BD")
        }
    }catch (erro){
        console.error("Erro na requisição:", erro)
        alert("Erro de conexão com o servidor")
    }
}
async function deletarJogo(id) {
    try{
        const resposta = await fetch(API_URL + '/deletar/' + id,{
            method:"DELETE"
        })
        if(resposta.ok){
            carregarJogos()
        }else{
            alert("Erro ao deletar jogo")
        }
    }catch (erro){
        console.error("Erro na requisição:",erro)
        alert("Erro de conexão com o servidor")
    }
    
}


function criarCard(id, nome, criador, genero, imagem, preco){
    const card = document.createElement("article")
    card.classList.add("card-jogo")

    const capa = document.createElement("div")
    capa.classList.add("capa")

    const imagemCapa = document.createElement("img")
    imagemCapa.src = imagem
    capa.appendChild(imagemCapa)

    const info = document.createElement("div")
    info.classList.add("info-jogo")

    const titulo = document.createElement("h3")
    titulo.textContent = nome

    const nomeCriador = "Criador: " + criador
    const nomeGenero = document.createElement("p")

    nomeGenero.textContent = "Gênero: " + genero

    const valor = document.createElement("strong")
    valor.classList.add("preco")
    valor.textContent = preco.toLocaleString("pt-BR",
    {style:"currency", currency:"BRL"})

    //Botões para editar e excluir
    const acoesCard = document.createElement("div")
    acoesCard.classList.add("acoes-card")

    //Editar
    const btnEditar = document.createElement("button")
    btnEditar.type = "button"
    btnEditar.classList.add("btn-editar")
    btnEditar.textContent = "Editar"
     //Função ao clicar
    btnEditar.addEventListener("click",() => {
        idEditando = id
        document.getElementById("nome").value = nome
        document.getElementById("criador").value = criador
        document.getElementById("genero").value = genero
        document.getElementById("imagem").value = imagem
        document.getElementById("preco").value = preco
        modal.showModal()
    })
    const btnExcluir = document.createElement("button")
    btnExcluir.type = "button"
    btnExcluir.classList.add("btn-excluir")
    btnExcluir.textContent = "Excluir"
    
    btnExcluir.addEventListener("click",()=>deletarJogo(id))

    acoesCard.append(btnEditar, btnExcluir)
    info.append(titulo,nomeCriador,nomeGenero,valor)
    card.append(capa,info)
    lista.appendChild(card)

    btnExcluir.addEventListener("click", () => deletarJogo(id))
}
carregarJogos()