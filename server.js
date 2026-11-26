const express = require("express")
const cors = require("cors")
const mysql = require("mysql2")

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "db_retro_games"
})

db.connect((erro)=>{
    if(erro){
        console.error("Erro ao conectar:", erro)
    } else {
        console.log("Conectado ao BD")
    }
})

const mostrarJogos = (req, res) => {
    const sql = "SELECT id, nome, criador, genero, imagem_url AS imagem, preco FROM jogos"
    db.query(sql,(erro, resultados)=>{
        if(erro){
            console.error("ERRO DETALHADO DO MYSQL:", erro)
            return res.status(500).send("Erro ao consultar o BD")
        }
        res.send(resultados)
    })
}
const novoJogo = (req, res)=> {
    const {nome, criador, genero, imagem, preco} =req.body
    if(nome && criador && genero && imagem && preco){
        const sql = "INSERT INTO jogos (nome, criador, genero, imagem_url, preco) VALUES (?, ?, ?, ?, ?)"
        const valores = [nome, criador, genero, imagem, preco]

        db.query(sql, valores,(erro, resultado)=>{
            if(erro){
                return res.status(500).send("Erro ao inserir o jogo")
            }
            res.send("Jogo cadastrado com sucesso")
        })
    }else{
        res.status(400).send("Erro: Preencha todos os campos")
    }
}
//Alterar o Jogo
const atualizarJogo = (req, res)=>{
    const {id} = req.params
    const {nome, criador, genero, imagem, preco} = req.body

    if(nome && criador && genero && imagem && preco){
        const sql = "UPDATE jogos SET nome = ?, criador = ?, genero = ?, imagem_url = ?, preco = ? WHERE id = ?"
        const valores = [nome, criador, genero, imagem, preco, id]

        db.query(sql,valores,(erro, resultado)=>{
            if(erro){
                return res.status(500).send("Erro ao atualizar jogo")
            }
            res.send("Jogo atualizado com sucesso")
        })
    }else{
        res.status(400).send("Erro: Preencha todos os campos")
    }
}
//Delete Jogos
const deletarJogo = (req, res)=>{
    const{id}=req.params
    const sql="DELETE FROM jogos WHERE id = ?"

    db.query(sql,[id],(erro,resultado)=>{
        if(erro){
            return res.status(500).send("Erro ao deletar jogo")
        }
        res.send("Jogo deletado com sucesso")
    })
}

//Middlewares

const app= express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended: true}))

const porta = 3000

//Rotas
app.get("/listar", mostrarJogos)
app.post("/cadastrar", novoJogo)
app.put("/atualizar/:id",atualizarJogo)
app.delete("/deletar/:id",deletarJogo)

app.listen(porta,()=>{
    console.log(`Servidor rodando (alegria) porta ${porta}`)
})
