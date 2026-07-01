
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




// Execução da API:
app.listen(port, ()=>{
    console.log("API rodando na porta " + port)
})

app.post("/filmes/cadastro", (req, res) => {
  const filmes = req.body;

  if (!filmes || Object.keys(filmes).length === 0) {
    return res.status(400).json({ resposta: "Body não preenchido" });
  }

  try {
    let filmes = [];

    if (fs.existsSync('filmes.json')) {
      const data = fs.readFileSync('filmes.json', 'utf-8');
      filmes = JSON.parse(data);
    }

    filmes.push(filmes);

    fs.writeFileSync('filmes.json', JSON.stringify(bd, null, 2));

    console.log('✅ filmes cadastrado:', filmess);

    res.status(201).json({ resposta: "filmes cadastrado com sucesso!" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ resposta: "Erro interno no servidor" });
  }
});

app.get ("/filmes", (req, res )=> {
  try {
    const filmes = JSON.parse (fs.readFileSync('filmes.json', 'utf-8'))
    res.status(200).json(filmes)
  } catch (error) {
    res.status(500).json ({resposta:error.message})

  }
})

app.get("/filmes/:id", (req, res) => {
  const { id } = req.params;
  try {
    if (!fs.existsSync('filmes.json')) {
      return res.status(404).json({ resposta: "Nenhum filme cadastrado ainda" });
    }
    const data = fs.readFileSync('filmes.json', 'utf-8');
    const filmes = JSON.parse(data);
    const idBuscado = id.replace(/[^\d]/g, '');
    const filmesEncontrado = filmes.find(function (filmes) {
        if (filmes.id) return false
        const idDoFilmes= filmes.id.replace(/[^\d]/g, '')
        return idDoFilmes === idBuscado
    });
    if (!filmesEncontrado) {
      return res.status(404).json({ resposta: "filme não encontrado com este id" });
    }
    res.status(200).json(filmeEncontrado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ resposta: error.message });
  }
});

app.delete("/filmes/:cpf", (req, res) => {
  const { id } = req.params;

  try {
    if (!fs.existsSync('filmes.json')) {
      return res.status(404).json({ resposta: "Nenhum cliente cadastrado ainda" });
    }

    const data = fs.readFileSync('filmes.json', 'utf-8');
    let filmes = JSON.parse(data);

    const idBuscado = id.replace(/[^\d]/g, '');

    const index = filmes.findIndex((filme) => {
      if (!filme.id) return false;
      const idDoCliente = filme.id.replace(/[^\d]/g, '');
      return idDoFilmes === idBuscado;
    });

    if (index === -1) {
      return res.status(404).json({ resposta: "filme não encontrado com este id" });
    }

    const filmeRemovido = filmes.splice(index, 1)[0];

   fs.writeFileSync('filmes.json', JSON.stringify( null, 2));

    console.log(' filme removido:', filmesRemovido);

    res.status(200).json({ 
      resposta: "filmes removido com sucesso!",
      filmesRemovido 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ resposta: "Erro interno no servidor" });
  }
});


app.listen(port, () => {
  console.log(` API rodando em http://localhost:${port}`);
});