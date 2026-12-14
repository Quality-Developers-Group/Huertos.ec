import * as real from '../controllers/supabase.controller.js'
import { Router } from 'express'
import { login, logout, presence } from '../controllers/auth.controller.js'
import { presenceConfig } from '../config/presence.js'
import { loginLimiter, registrationLimiter } from '../config/security.js'

const router = Router()
router.get('/presence-config', (req, res) => res.json(presenceConfig))

router.post('/login', loginLimiter(), login)
router.post('/registro', registrationLimiter(), real.registro)
router.post('/logout', logout)
router.post('/presence', presence)

export default router
