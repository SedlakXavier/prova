/* 
Instale as bibliotecas e o cliente de API:
npm init
npm i express
Procure pela extensão RapidAPI Client no VSCode.
*/
// Para executar a API no terminal: node index.js
// Link para testar a API: http://localhost:3000/rota
const express = require("express")
const app = express()
const port = 3000
app.use(express.json()) // configura API para usar JSON.
const fs = require('fs') // importa leitura e escrita de arquivos.
const path = require('path')

const ARQUIVO_FILMES = path.join(__dirname, 'filmes.json')

// Erro com status HTTP, para ser tratado pelo middleware de erro.
class ErroHttp extends Error {
  constructor(status, resposta) {
    super(resposta)
    this.status = status
    this.resposta = resposta
  }
}

function lerFilmes() {
  if (!fs.existsSync(ARQUIVO_FILMES)) {
    return []
  }

  const data = fs.readFileSync(ARQUIVO_FILMES, 'utf-8')

  let filmes
  try {
    filmes = JSON.parse(data)
  } catch (error) {
    throw new Error(`filmes.json contém JSON inválido: ${error.message}`, { cause: error })
  }

  if (!Array.isArray(filmes)) {
    throw new Error('filmes.json não contém uma lista de filmes')
  }

  return filmes
}

function salvarFilmes(filmes) {
  fs.writeFileSync(ARQUIVO_FILMES, JSON.stringify(filmes, null, 2))
}

function normalizarId(valor) {
  return String(valor ?? '').replace(/[^\d]/g, '')
}

app.post("/filmes/cadastro", (req, res, next) => {
  const filme = req.body

  if (!filme || typeof filme !== 'object' || Array.isArray(filme) || Object.keys(filme).length === 0) {
    return res.status(400).json({ resposta: "Body não preenchido" })
  }

  try {
    const filmes = lerFilmes()

    filmes.push(filme)

    salvarFilmes(filmes)

    res.status(201).json({ resposta: "filme cadastrado com sucesso!", filme })
  } catch (error) {
    next(error)
  }
})

app.get("/filmes", (req, res, next) => {
  try {
    res.status(200).json(lerFilmes())
  } catch (error) {
    next(error)
  }
})

app.get("/filmes/:id", (req, res, next) => {
  const { id } = req.params

  try {
    const filmes = lerFilmes()

    if (filmes.length === 0) {
      throw new ErroHttp(404, "Nenhum filme cadastrado ainda")
    }

    const idBuscado = normalizarId(id)
    const filmeEncontrado = filmes.find((filme) => normalizarId(filme.id) === idBuscado)

    if (!filmeEncontrado) {
      throw new ErroHttp(404, "filme não encontrado com este id")
    }

    res.status(200).json(filmeEncontrado)
  } catch (error) {
    next(error)
  }
})

app.delete("/filmes/:id", (req, res, next) => {
  const { id } = req.params

  try {
    const filmes = lerFilmes()

    if (filmes.length === 0) {
      throw new ErroHttp(404, "Nenhum filme cadastrado ainda")
    }

    const idBuscado = normalizarId(id)
    const index = filmes.findIndex((filme) => normalizarId(filme.id) === idBuscado)

    if (index === -1) {
      throw new ErroHttp(404, "filme não encontrado com este id")
    }

    const filmeRemovido = filmes.splice(index, 1)[0]

    salvarFilmes(filmes)

    res.status(200).json({
      resposta: "filme removido com sucesso!",
      filmeRemovido
    })
  } catch (error) {
    next(error)
  }
})

// Body JSON malformado gera 400 em vez de 500.
app.use((error, req, res, next) => {
  if (error instanceof ErroHttp) {
    return res.status(error.status).json({ resposta: error.resposta })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ resposta: "JSON inválido no body da requisição" })
  }

  console.error(error)
  res.status(500).json({ resposta: "Erro interno no servidor" })
})

const server = app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`)
})

server.on('error', (error) => {
  console.error('Falha ao iniciar a API:', error)
  process.exit(1)
})

process.on('unhandledRejection', (error) => {
  console.error('Promessa rejeitada sem tratamento:', error)
})

module.exports = { app, server }
