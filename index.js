/* 
Instale as bibliotecas e o cliente de API:
npm init
npm i express
Procure pela extensão RapidAPI Client no VSCode.
*/
// Para executar a API no terminal: node index.js
// Link para testar a API: http://localhost:3000/filmes
const express = require("express")
const fs = require('fs') // importa leitura e escrita de arquivos.

const app = express()
const port = process.env.PORT || 3000
app.use(express.json()) // configura API para usar JSON.

// Caminho do "banco de dados" (configurável para permitir testes isolados).
const dbPath = () => process.env.FILMES_DB || 'filmes.json'

function lerFilmes() {
  if (!fs.existsSync(dbPath())) return null
  return JSON.parse(fs.readFileSync(dbPath(), 'utf-8'))
}

function salvarFilmes(filmes) {
  fs.writeFileSync(dbPath(), JSON.stringify(filmes, null, 2))
}

function normalizarId(id) {
  return String(id).replace(/[^\d]/g, '')
}

app.post("/filmes/cadastro", (req, res) => {
  const filme = req.body;

  if (!filme || Object.keys(filme).length === 0) {
    return res.status(400).json({ resposta: "Body não preenchido" });
  }

  try {
    const filmes = lerFilmes() || [];

    filmes.push(filme);

    salvarFilmes(filmes);

    res.status(201).json({ resposta: "filmes cadastrado com sucesso!", filme });

  } catch (error) {
    console.error(error);
    res.status(500).json({ resposta: "Erro interno no servidor" });
  }
});

app.get("/filmes", (req, res) => {
  try {
    const filmes = lerFilmes()
    if (!filmes) {
      return res.status(404).json({ resposta: "Nenhum filme cadastrado ainda" })
    }
    res.status(200).json(filmes)
  } catch (error) {
    res.status(500).json({ resposta: error.message })
  }
})

app.get("/filmes/:id", (req, res) => {
  const { id } = req.params;
  try {
    const filmes = lerFilmes();
    if (!filmes) {
      return res.status(404).json({ resposta: "Nenhum filme cadastrado ainda" });
    }

    const idBuscado = normalizarId(id);
    const filmeEncontrado = filmes.find((filme) => {
      if (!filme.id) return false
      return normalizarId(filme.id) === idBuscado
    });

    if (!filmeEncontrado) {
      return res.status(404).json({ resposta: "filme não encontrado com este id" });
    }

    res.status(200).json(filmeEncontrado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ resposta: error.message });
  }
});

app.delete("/filmes/:id", (req, res) => {
  const { id } = req.params;

  try {
    const filmes = lerFilmes();
    if (!filmes) {
      return res.status(404).json({ resposta: "Nenhum filme cadastrado ainda" });
    }

    const idBuscado = normalizarId(id);

    const index = filmes.findIndex((filme) => {
      if (!filme.id) return false;
      return normalizarId(filme.id) === idBuscado;
    });

    if (index === -1) {
      return res.status(404).json({ resposta: "filme não encontrado com este id" });
    }

    const filmeRemovido = filmes.splice(index, 1)[0];

    salvarFilmes(filmes);

    res.status(200).json({
      resposta: "filmes removido com sucesso!",
      filmeRemovido
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ resposta: "Erro interno no servidor" });
  }
});

// Execução da API (somente quando o arquivo é executado diretamente):
if (require.main === module) {
  app.listen(port, () => {
    console.log(`API rodando em http://localhost:${port}`)
  })
}

module.exports = app
