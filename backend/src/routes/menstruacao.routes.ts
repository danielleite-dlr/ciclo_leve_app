import { Router } from 'express';
import { MenstruacaoController } from '../controllers/menstruacao.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const controller = new MenstruacaoController();
const router = Router();

router.get('/', authMiddleware, controller.status.bind(controller));
/**
 * @swagger
 * /menstruacao/padroes:
 *   get:
 *     summary: Padroes aprendidos do ciclo (variabilidade e sintomas por fase)
 *     tags: [Menstruacao]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: |
 *           variabilidade (media, desvio, menor/maior ciclo, classificacao, janela da proxima menstruacao)
 *           e sintomasPorFase (medias 0-3 por fase nos ultimos 180 dias + destaques).
 *       404:
 *         description: Perfil de ciclo nao configurado
 */
router.get('/padroes', authMiddleware, controller.padroes.bind(controller));
router.get('/resumo', authMiddleware, controller.resumo.bind(controller));
router.post('/inicio', authMiddleware, controller.inicio.bind(controller));
router.post('/fim', authMiddleware, controller.fim.bind(controller));
router.patch('/:id', authMiddleware, controller.editar.bind(controller));
router.delete('/:id', authMiddleware, controller.desfazer.bind(controller));

export { router as menstruacaoRoutes };
