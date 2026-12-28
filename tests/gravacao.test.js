const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync("gravacao.js", "utf8"), sandbox);
const GRAV = sandbox.LisboaGravacao;
const plain = value => JSON.parse(JSON.stringify(value));
const city = overrides => ({
  din: 99750, divida: 0, taxa: 9, mes: 8,
  q: [[10, 1, 0]], blocos: [], ...overrides
});

test("migrates legacy buildings without an explicit level", () => {
  const migrated = GRAV.validar(city({ q: [[10, 1], [11, 2, null]] }));
  assert.deepEqual(plain(migrated.q), [[10, 1, 0], [11, 2, 0]]);
  assert.deepEqual(plain(migrated.blocos), []);
});

test("uses a valid local save when the IndexedDB copy is incompatible", async () => {
  const legacy = city({ q: [[10, 1]] });
  const local = {
    getItem: () => JSON.stringify(legacy),
    setItem: () => {},
    removeItem: () => {}
  };
  const base = { ler: async () => ({ din: 0, q: "invalid" }) };
  const store = GRAV.criarArmazem({ base, local });
  const loaded = await store.ler();
  assert.equal(loaded.din, 99750);
  assert.deepEqual(plain(loaded.q), [[10, 1, 0]]);
});

test("mirrors completed saves to IndexedDB and localStorage", async () => {
  let indexed = null, localText = null;
  const base = {
    ler: async () => indexed,
    escrever: async value => { indexed = value; },
    apagar: async () => { indexed = null; }
  };
  const local = {
    getItem: () => localText,
    setItem: (_key, value) => { localText = value; },
    removeItem: () => { localText = null; }
  };
  const store = GRAV.criarArmazem({ base, local, agora: () => 12345 });
  const saved = await store.escrever(city());
  assert.equal(indexed.gravadoEm, 12345);
  assert.deepEqual(JSON.parse(localText), plain(saved));
  assert.deepEqual(plain(await store.ler()), plain(saved));
});
