import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_BYTES, detectMime, validateImage } from '../src/data/evidencias.js'
import { supabaseUrl, unavailableStorage } from '../src/data/evidenciaStorage.js'

const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 ')])

test('detectMime reconoce JPG, PNG y WebP por su firma y rechaza lo demás', () => {
  assert.equal(detectMime(JPG), 'image/jpeg')
  assert.equal(detectMime(PNG), 'image/png')
  assert.equal(detectMime(WEBP), 'image/webp')
  assert.equal(detectMime(Buffer.from('<?php echo 1;')), null)
  assert.equal(detectMime(Buffer.alloc(0)), null)
})

test('validateImage exige que el tipo declarado coincida con el contenido y limita el peso', () => {
  assert.equal(validateImage(JPG, 'image/jpeg'), 'image/jpeg')
  assert.throws(() => validateImage(JPG, 'image/png'), { status: 415 })
  assert.throws(() => validateImage(Buffer.from('texto'), 'image/jpeg'), { status: 415 })
  assert.throws(() => validateImage(Buffer.alloc(0), 'image/jpeg'), { status: 400 })
  assert.throws(() => validateImage(Buffer.concat([JPG, Buffer.alloc(MAX_BYTES)]), 'image/jpeg'), { status: 413 })
})

test('sin credenciales el almacenamiento responde 503 y no guarda nada', async () => {
  await assert.rejects(async () => unavailableStorage().upload('x', JPG, 'image/jpeg'), { status: 503 })
  assert.equal(await unavailableStorage().signedUrl('x'), null)
})

test('la URL de Supabase se deduce de la conexión por pooler o directa', () => {
  assert.equal(supabaseUrl({ DATABASE_URL: 'postgresql://postgres.abc123:x@aws-0-us.pooler.supabase.com:5432/postgres' }), 'https://abc123.supabase.co')
  assert.equal(supabaseUrl({ DATABASE_URL: 'postgresql://postgres:x@db.abc123.supabase.co:5432/postgres' }), 'https://abc123.supabase.co')
  assert.equal(supabaseUrl({ SUPABASE_URL: 'https://otro.supabase.co', DATABASE_URL: 'postgresql://postgres:x@db.abc123.supabase.co/p' }), 'https://otro.supabase.co')
  assert.equal(supabaseUrl({ DATABASE_URL: 'postgresql://postgres:x@localhost:5432/p' }), null)
})
