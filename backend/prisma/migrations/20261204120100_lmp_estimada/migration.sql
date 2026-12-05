-- Data da ultima menstruacao estimada ("nao lembro" no cadastro): nao entra no historico.
ALTER TABLE "perfil_ciclo" ADD COLUMN "data_ultima_menstruacao_estimada" BOOLEAN NOT NULL DEFAULT false;
