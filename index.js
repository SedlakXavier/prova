
/* 
Instale as bibliotecas e o cliente de API:
npm init
npm i express
Procure pela extensão RapidAPI Client no VSCode.
*/
// Para executar a API no terminal: node index.js
// Link para testar a API: http://localhost:3000/rota
const express = require("express")
const { lerFilmes, salvarFilmes, buscarIndicePorId } = require("./filmesRepo")
const { ok, erro, rota } = require("./respostas")

const app = express()
const port = 3000
app.use(express.json()) // configura API para usar JSON.

app.post("/filmes/cadastro", rota((req, res) => {
  const filme = req.body

  if (!filme || Object.keys(filme).length === 0) {
    return erro(res, 400, "Body não preenchido")
  }

  const filmes = lerFilmes()
  filmes.push(filme)
  salvarFilmes(filmes)

  return ok(res, 201, { resposta: "filme cadastrado com sucesso!" })
}))

app.get("/filmes", rota((req, res) => {
  return ok(res, 200, lerFilmes())
}))

app.get("/filmes/:id", rota((req, res) => {
  const filmes = lerFilmes()
  const index = buscarIndicePorId(filmes, req.params.id)

  if (index === -1) {
    return erro(res, 404, "filme não encontrado com este id")
  }

  return ok(res, 200, filmes[index])
}))

app.delete("/filmes/:id", rota((req, res) => {
  const filmes = lerFilmes()
  const index = buscarIndicePorId(filmes, req.params.id)

  if (index === -1) {
    return erro(res, 404, "filme não encontrado com este id")
  }

  const filmeRemovido = filmes.splice(index, 1)[0]
  salvarFilmes(filmes)

  return ok(res, 200, {
    resposta: "filme removido com sucesso!",
    filmeRemovido
  })
}))

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`)
})
