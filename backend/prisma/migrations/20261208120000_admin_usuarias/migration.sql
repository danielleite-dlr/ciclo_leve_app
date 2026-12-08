-- Painel admin: premium cortesia, bloqueio de conta e auditoria das acoes
ALTER TABLE "users" ADD COLUMN "cortesia" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN "cortesia_ate" TIMESTAMP;
ALTER TABLE "users" ADD COLUMN "cortesia_motivo" VARCHAR(200);
ALTER TABLE "users" ADD COLUMN "bloqueado_em" TIMESTAMP;
ALTER TABLE "users" ADD COLUMN "bloqueio_motivo" VARCHAR(200);

CREATE TABLE "admin_acoes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "admin" VARCHAR(100) NOT NULL,
    "acao" VARCHAR(40) NOT NULL,
    "detalhes" JSONB,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_acoes_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "admin_acoes_user_id_created_at_idx" ON "admin_acoes"("user_id", "created_at");
CREATE INDEX "admin_acoes_created_at_idx" ON "admin_acoes"("created_at");

ALTER TABLE "admin_acoes" ADD CONSTRAINT "admin_acoes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
