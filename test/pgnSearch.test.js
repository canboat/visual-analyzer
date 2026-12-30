const fs = require('fs')
const path = require('path')
const Module = require('module')
const ts = require('typescript')
const { expect } = require('chai')
const { getAllPGNs } = require('@canboat/ts-pgns')

function loadPgnSearch() {
  const filePath = path.join(__dirname, '..', 'src', 'utils', 'pgnSearch.ts')
  const source = fs.readFileSync(filePath, 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  const mod = new Module(filePath, module)
  mod.filename = filePath
  mod.paths = Module._nodeModulePaths(path.dirname(filePath))
  mod._compile(outputText, filePath)
  return mod.exports
}

const { pgnMatchesSearch } = loadPgnSearch()

describe('PGN browser search', function () {
  it('does not throw when fields with non-string descriptions are searched with more than 2 characters', function () {
    const pgn = {
      PGN: 126720,
      Id: 'test-126720',
      Description: 'Proprietary test message',
      Fields: [
        { Name: 'Wrapper Byte 1', Description: 1 },
        { Name: 'Wrapper Byte 2', Description: 2 },
      ],
    }

    expect(() => pgnMatchesSearch(pgn, 'xyz')).to.not.throw()
    expect(pgnMatchesSearch(pgn, 'wrapper')).to.be.true
    expect(pgnMatchesSearch(pgn, 'xyz')).to.be.false
    expect(pgnMatchesSearch(pgn, '1')).to.be.true
  })

  it('handles null, undefined and missing field attributes without throwing', function () {
    const pgn = {
      PGN: 126720,
      Id: 'nullable-fields',
      Description: 'Fields with optional values',
      Fields: [{ Name: null, Description: undefined }, {}],
    }

    expect(() => pgnMatchesSearch(pgn, 'abc')).to.not.throw()
    expect(pgnMatchesSearch(pgn, 'optional')).to.be.true
  })

  it('filters all canboat PGN definitions without throwing for 1, 2 or 3+ characters', function () {
    const allPgns = getAllPGNs()

    const searchWithLength = (length) => {
      const term = 'z'.repeat(length)
      return allPgns.filter((pgn) => pgnMatchesSearch(pgn, term))
    }

    expect(() => searchWithLength(1)).to.not.throw()
    expect(() => searchWithLength(2)).to.not.throw()
    expect(() => searchWithLength(3)).to.not.throw()
  })

  it('still matches PGN number, description and field names case-insensitively', function () {
    const allPgns = getAllPGNs()
    const pgn126720 = allPgns.find((pgn) => pgn.PGN === 126720)

    expect(pgn126720).to.not.be.undefined
    expect(pgnMatchesSearch(pgn126720, 'wrapper byte 1')).to.be.true
    expect(pgnMatchesSearch(pgn126720, '126720')).to.be.true
    expect(pgnMatchesSearch(pgn126720, pgn126720.Description.toUpperCase())).to.be.true
    expect(pgnMatchesSearch(pgn126720, '')).to.be.true
  })
})
