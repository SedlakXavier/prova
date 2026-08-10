/* 
Instale as bibliotecas e o cliente de API:
npm init
npm i express
Procure pela extensão RapidAPI Client no VSCode.
*/
// Para executar a API no terminal: node index.js
// Link para testar a API: http://localhost:3000/filmes
const express = require("express")
const fs = require("fs")
const path = require("path")

const app = express()
const port = process.env.PORT || 3000
const DB_PATH = path.join(__dirname, "filmes.json")
const API_KEY = process.env.API_KEY

app.use(express.json({ limit: "100kb" }))

// Autenticação por chave de API para as rotas de escrita.
function autenticar(req, res, next) {
  if (!API_KEY) {
    return res.status(503).json({ resposta: "API_KEY não configurada no servidor" })
  }
  const chave = req.get("x-api-key")
  if (chave !== API_KEY) {
    return res.status(401).json({ resposta: "Não autorizado" })
  }
  next()
}

function lerFilmes() {
  if (!fs.existsSync(DB_PATH)) return []
  const dados = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"))
  return Array.isArray(dados) ? dados : []
}

function salvarFilmes(filmes) {
  fs.writeFileSync(DB_PATH, JSON.stringify(filmes, null, 2))
}

// Aceita apenas os campos conhecidos, com os tipos esperados.
function validarFilme(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { erro: "Body inválido" }
  }
  const { titulo, ano, genero, diretor, imdb } = body

  if (typeof titulo !== "string" || titulo.trim().length === 0 || titulo.length > 200) {
    return { erro: "Campo 'titulo' inválido" }
  }
  if (!Number.isInteger(ano) || ano < 1888 || ano > 2200) {
    return { erro: "Campo 'ano' inválido" }
  }
  if (typeof genero !== "string" || genero.trim().length === 0 || genero.length > 100) {
    return { erro: "Campo 'genero' inválido" }
  }
  if (typeof diretor !== "string" || diretor.trim().length === 0 || diretor.length > 200) {
    return { erro: "Campo 'diretor' inválido" }
  }
  if (typeof imdb !== "number" || !Number.isFinite(imdb) || imdb < 0 || imdb > 10) {
    return { erro: "Campo 'imdb' inválido" }
  }

  return {
    filme: {
      titulo: titulo.trim(),
      ano,
      genero: genero.trim(),
      diretor: diretor.trim(),
      imdb
    }
  }
}

app.post("/filmes/cadastro", autenticar, (req, res) => {
  const { erro, filme } = validarFilme(req.body)
  if (erro) {
    return res.status(400).json({ resposta: erro })
  }

  try {
    const filmes = lerFilmes()
    const proximoId = filmes.reduce((maior, f) => Math.max(maior, Number(f.id) || 0), 0) + 1
    const novoFilme = { id: proximoId, ...filme }

    filmes.push(novoFilme)
    salvarFilmes(filmes)

    res.status(201).json({ resposta: "filme cadastrado com sucesso!", filme: novoFilme })
  } catch (error) {
    console.error(error)
    res.status(500).json({ resposta: "Erro interno no servidor" })
  }
})

app.get("/filmes", (req, res) => {
  try {
    res.status(200).json(lerFilmes())
  } catch (error) {
    console.error(error)
    res.status(500).json({ resposta: "Erro interno no servidor" })
  }
})

app.get("/filmes/:id", (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ resposta: "id inválido" })
  }

  try {
    const filmes = lerFilmes()
    const filmeEncontrado = filmes.find((filme) => Number(filme.id) === id)

    if (!filmeEncontrado) {
      return res.status(404).json({ resposta: "filme não encontrado com este id" })
    }

    res.status(200).json(filmeEncontrado)
  } catch (error) {
    console.error(error)
    res.status(500).json({ resposta: "Erro interno no servidor" })
  }
})

app.delete("/filmes/:id", autenticar, (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ resposta: "id inválido" })
  }

  try {
    const filmes = lerFilmes()
    const index = filmes.findIndex((filme) => Number(filme.id) === id)

    if (index === -1) {
      return res.status(404).json({ resposta: "filme não encontrado com este id" })
    }

    const filmeRemovido = filmes.splice(index, 1)[0]
    salvarFilmes(filmes)

    res.status(200).json({ resposta: "filme removido com sucesso!", filmeRemovido })
  } catch (error) {
    console.error(error)
    res.status(500).json({ resposta: "Erro interno no servidor" })
  }
})

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`)
})
