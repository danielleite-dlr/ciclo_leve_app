-- Fim da menstruacao assumido pelo app (ela nao marcou o fim): a duracao nao e classificada.
-- Registros antigos ficam como informados (nao ha como saber quais foram estimados).
ALTER TABLE "historico_menstrual" ADD COLUMN "fim_estimado" BOOLEAN NOT NULL DEFAULT false;
