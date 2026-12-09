-- Origem da instalacao (utm_* do referrer da Play Store) guardada no cadastro,
-- para o painel admin comparar canais de divulgacao
ALTER TABLE "users" ADD COLUMN "origem_fonte" VARCHAR(100);
ALTER TABLE "users" ADD COLUMN "origem_meio" VARCHAR(100);
ALTER TABLE "users" ADD COLUMN "origem_campanha" VARCHAR(100);
ALTER TABLE "users" ADD COLUMN "origem_conteudo" VARCHAR(100);
ALTER TABLE "users" ADD COLUMN "origem_bruta" VARCHAR(500);

CREATE INDEX "users_origem_fonte_idx" ON "users"("origem_fonte");
