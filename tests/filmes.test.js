const fs = require('fs')
const os = require('os')
const path = require('path')
const request = require('supertest')

let dbFile
let app

beforeEach(() => {
  dbFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'filmes-')), 'filmes.json')
  process.env.FILMES_DB = dbFile
  jest.resetModules()
  app = require('../index')
})

afterEach(() => {
  if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile)
  delete process.env.FILMES_DB
  jest.restoreAllMocks()
})

const semear = (filmes) => fs.writeFileSync(dbFile, JSON.stringify(filmes, null, 2))

const filmeExemplo = {
  id: 1,
  titulo: 'A Origem',
  ano: 2010,
  genero: 'Ficção Científica',
  diretor: 'Christopher Nolan',
  imdb: 8.8
}

describe('POST /filmes/cadastro', () => {
  it('retorna 400 quando o body está vazio', async () => {
    const res = await request(app).post('/filmes/cadastro').send({})
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ resposta: 'Body não preenchido' })
    expect(fs.existsSync(dbFile)).toBe(false)
  })

  it('cria o arquivo e cadastra o primeiro filme', async () => {
    const res = await request(app).post('/filmes/cadastro').send(filmeExemplo)
    expect(res.status).toBe(201)
    expect(res.body.resposta).toBe('filmes cadastrado com sucesso!')
    expect(JSON.parse(fs.readFileSync(dbFile, 'utf-8'))).toEqual([filmeExemplo])
  })

  it('acrescenta o filme aos já cadastrados', async () => {
    semear([filmeExemplo])
    const novo = { ...filmeExemplo, id: 2, titulo: 'Interestelar' }

    const res = await request(app).post('/filmes/cadastro').send(novo)

    expect(res.status).toBe(201)
    expect(JSON.parse(fs.readFileSync(dbFile, 'utf-8'))).toEqual([filmeExemplo, novo])
  })

  it('retorna 500 quando a escrita no arquivo falha', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    jest.spyOn(fs, 'writeFileSync').mockImplementation(() => {
      throw new Error('disco cheio')
    })

    const res = await request(app).post('/filmes/cadastro').send(filmeExemplo)

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ resposta: 'Erro interno no servidor' })
  })
})

describe('GET /filmes', () => {
  it('lista os filmes cadastrados', async () => {
    semear([filmeExemplo])
    const res = await request(app).get('/filmes')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([filmeExemplo])
  })

  it('retorna 404 quando o arquivo não existe', async () => {
    const res = await request(app).get('/filmes')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ resposta: 'Nenhum filme cadastrado ainda' })
  })

  it('retorna 500 quando o JSON está corrompido', async () => {
    fs.writeFileSync(dbFile, 'não é json')
    const res = await request(app).get('/filmes')
    expect(res.status).toBe(500)
    expect(res.body.resposta).toBeDefined()
  })
})

describe('GET /filmes/:id', () => {
  it('retorna o filme com o id informado', async () => {
    semear([filmeExemplo, { ...filmeExemplo, id: 2, titulo: 'Interestelar' }])
    const res = await request(app).get('/filmes/2')
    expect(res.status).toBe(200)
    expect(res.body.titulo).toBe('Interestelar')
  })

  it('ignora caracteres não numéricos no id da URL', async () => {
    semear([filmeExemplo])
    const res = await request(app).get('/filmes/id-1')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(filmeExemplo)
  })

  it('ignora registros sem id', async () => {
    semear([{ titulo: 'Sem id' }, filmeExemplo])
    const res = await request(app).get('/filmes/1')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(filmeExemplo)
  })

  it('retorna 404 quando nenhum filme tem o id', async () => {
    semear([filmeExemplo])
    const res = await request(app).get('/filmes/99')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ resposta: 'filme não encontrado com este id' })
  })

  it('retorna 404 quando o arquivo não existe', async () => {
    const res = await request(app).get('/filmes/1')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ resposta: 'Nenhum filme cadastrado ainda' })
  })

  it('retorna 500 quando o JSON está corrompido', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    fs.writeFileSync(dbFile, '{')
    const res = await request(app).get('/filmes/1')
    expect(res.status).toBe(500)
    expect(res.body.resposta).toBeDefined()
  })
})

describe('DELETE /filmes/:id', () => {
  it('remove o filme e persiste os restantes', async () => {
    const segundo = { ...filmeExemplo, id: 2, titulo: 'Interestelar' }
    semear([filmeExemplo, segundo])

    const res = await request(app).delete('/filmes/1')

    expect(res.status).toBe(200)
    expect(res.body.resposta).toBe('filmes removido com sucesso!')
    expect(res.body.filmeRemovido).toEqual(filmeExemplo)
    expect(JSON.parse(fs.readFileSync(dbFile, 'utf-8'))).toEqual([segundo])
  })

  it('ignora registros sem id ao procurar', async () => {
    semear([{ titulo: 'Sem id' }, filmeExemplo])

    const res = await request(app).delete('/filmes/1')

    expect(res.status).toBe(200)
    expect(JSON.parse(fs.readFileSync(dbFile, 'utf-8'))).toEqual([{ titulo: 'Sem id' }])
  })

  it('retorna 404 quando nenhum filme tem o id', async () => {
    semear([filmeExemplo])
    const res = await request(app).delete('/filmes/99')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ resposta: 'filme não encontrado com este id' })
  })

  it('retorna 404 quando o arquivo não existe', async () => {
    const res = await request(app).delete('/filmes/1')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ resposta: 'Nenhum filme cadastrado ainda' })
  })

  it('retorna 500 quando a escrita no arquivo falha', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    semear([filmeExemplo])
    jest.spyOn(fs, 'writeFileSync').mockImplementation(() => {
      throw new Error('disco cheio')
    })

    const res = await request(app).delete('/filmes/1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ resposta: 'Erro interno no servidor' })
  })
})
