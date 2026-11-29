-- Inscricoes para o teste fechado da Google Play (LP site/testadoras.html)
CREATE TABLE "testadoras" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) NOT NULL,
    "nome" VARCHAR(120),
    "origem" VARCHAR(60),
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "testadoras_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "testadoras_email_key" ON "testadoras"("email");
