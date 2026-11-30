-- Visitas a pagina de inscricao de testadoras (contador da LP)
CREATE TABLE "testadoras_visitas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "visitante" VARCHAR(40) NOT NULL,
    "origem" VARCHAR(60),
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "testadoras_visitas_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "testadoras_visitas_created_at_idx" ON "testadoras_visitas"("created_at");
CREATE INDEX "testadoras_visitas_visitante_idx" ON "testadoras_visitas"("visitante");
