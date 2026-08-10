const fs = require('fs')
const path = require('path')

const ARQUIVO = path.join(__dirname, 'filmes.json')

function lerFilmes() {
  if (!fs.existsSync(ARQUIVO)) return []
  const data = fs.readFileSync(ARQUIVO, 'utf-8')
  if (!data.trim()) return []
  return JSON.parse(data)
}

function salvarFilmes(filmes) {
  fs.writeFileSync(ARQUIVO, JSON.stringify(filmes, null, 2))
}

function normalizarId(id) {
  return String(id ?? '').replace(/[^\d]/g, '')
}

function buscarIndicePorId(filmes, id) {
  const idBuscado = normalizarId(id)
  return filmes.findIndex((filme) => normalizarId(filme.id) === idBuscado)
}

module.exports = { ARQUIVO, lerFilmes, salvarFilmes, normalizarId, buscarIndicePorId }
