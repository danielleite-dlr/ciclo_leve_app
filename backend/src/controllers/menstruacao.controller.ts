import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { MenstruacaoError, MenstruacaoService, parseData } from '../services/menstruacao.service';
import { CicloService } from '../services/ciclo.service';
import { PadroesService } from '../services/padroes.service';
import { ResumoCicloService } from '../services/resumo-ciclo.service';

const service = new MenstruacaoService();
const cicloService = new CicloService();
const padroesService = new PadroesService();
const resumoService = new ResumoCicloService();

function responderErro(res: Response, error: any) {
  if (error instanceof MenstruacaoError) return res.status(error.status).json({ error: error.message });
  return res.status(500).json({ error: error?.message || 'Erro interno' });
}

export class MenstruacaoController {
  // GET /menstruacao?hoje=AAAA-MM-DD
  async status(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const hoje = typeof req.query.hoje === 'string' ? parseData(req.query.hoje, 'hoje') : undefined;
      res.json(await service.status(req.user.id, hoje));
    } catch (error) {
      responderErro(res, error);
    }
  }

  // GET /menstruacao/padroes -> variabilidade do ciclo + sintomas por fase
  async padroes(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const padroes = await padroesService.obter(req.user.id);
      if (!padroes) return res.status(404).json({ error: 'Complete os dados do seu ciclo primeiro' });
      res.json(padroes);
    } catch (error) {
      responderErro(res, error);
    }
  }

  // GET /menstruacao/resumo?hoje=AAAA-MM-DD -> ciclo atual, ciclo anterior e ultima menstruacao
  async resumo(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const hoje = typeof req.query.hoje === 'string' ? parseData(req.query.hoje, 'hoje') : new Date();
      const resumo = await resumoService.obter(req.user.id, hoje);
      if (!resumo) return res.status(404).json({ error: 'Complete os dados do seu ciclo primeiro' });
      res.json(resumo);
    } catch (error) {
      responderErro(res, error);
    }
  }

  // POST /menstruacao/inicio { data: AAAA-MM-DD }
  async inicio(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const fim = req.body?.fim ? parseData(req.body.fim, 'fim') : null;
      const { registro, ciclo } = await service.registrarInicio(req.user.id, parseData(req.body?.data), fim);
      res.status(201).json({ registro, ciclo, faseAtual: cicloService.calcularFaseAtual(ciclo) });
    } catch (error) {
      responderErro(res, error);
    }
  }

  // POST /menstruacao/fim { data: AAAA-MM-DD }
  async fim(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const { registro, ciclo } = await service.registrarFim(req.user.id, parseData(req.body?.data));
      res.json({ registro, ciclo, faseAtual: cicloService.calcularFaseAtual(ciclo) });
    } catch (error) {
      responderErro(res, error);
    }
  }

  // PATCH /menstruacao/:id { dataInicio?: AAAA-MM-DD, dataFim?: AAAA-MM-DD | null }
  async editar(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const b = req.body ?? {};
      const mudanca: { dataInicio?: Date; dataFim?: Date | null } = {};
      if (b.dataInicio !== undefined) mudanca.dataInicio = parseData(b.dataInicio, 'dataInicio');
      if (b.dataFim !== undefined) mudanca.dataFim = b.dataFim === null ? null : parseData(b.dataFim, 'dataFim');
      const { registro, ciclo } = await service.editar(req.user.id, req.params.id, mudanca);
      res.json({ registro, ciclo, faseAtual: cicloService.calcularFaseAtual(ciclo) });
    } catch (error) {
      responderErro(res, error);
    }
  }

  // DELETE /menstruacao/:id
  async desfazer(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Auth required' });
      const { ciclo } = await service.desfazer(req.user.id, req.params.id);
      res.json({ ciclo, faseAtual: cicloService.calcularFaseAtual(ciclo) });
    } catch (error) {
      responderErro(res, error);
    }
  }
}
