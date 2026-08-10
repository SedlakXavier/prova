function ok(res, status, corpo) {
  return res.status(status).json(corpo)
}

function erro(res, status, mensagem) {
  return res.status(status).json({ resposta: mensagem })
}

function rota(handler) {
  return (req, res) => {
    try {
      handler(req, res)
    } catch (error) {
      console.error(error)
      erro(res, 500, 'Erro interno no servidor')
    }
  }
}

module.exports = { ok, erro, rota }
