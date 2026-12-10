-- Quadro de divulgacao: entregas dos agentes, com a decisao tomada no painel admin.
CREATE TABLE "divulgacao_entregas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "arquivo" VARCHAR(200) NOT NULL,
    "agente" VARCHAR(60) NOT NULL,
    "titulo" VARCHAR(160) NOT NULL,
    "texto" TEXT NOT NULL,
    "status" VARCHAR(12) NOT NULL DEFAULT 'pendente',
    "comentario" TEXT NOT NULL DEFAULT '',
    "aplicada" BOOLEAN NOT NULL DEFAULT true,
    "recebida_em" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidida_em" TIMESTAMP,

    CONSTRAINT "divulgacao_entregas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "divulgacao_entregas_arquivo_key" ON "divulgacao_entregas"("arquivo");
CREATE INDEX "divulgacao_entregas_status_recebida_em_idx" ON "divulgacao_entregas"("status", "recebida_em");
