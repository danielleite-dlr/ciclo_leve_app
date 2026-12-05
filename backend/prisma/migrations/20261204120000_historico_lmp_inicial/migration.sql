-- Contas que ja tem perfil de ciclo mas nenhum registro no historico: a ultima menstruacao
-- informada no cadastro entra no historico (o app passa a fazer isso ao salvar o perfil).
INSERT INTO "historico_menstrual" ("user_id", "data_inicio", "duracao_sangramento_dias")
SELECT p."user_id", p."data_ultima_menstruacao", p."duracao_sangramento_dias"
FROM "perfil_ciclo" p
WHERE NOT EXISTS (SELECT 1 FROM "historico_menstrual" h WHERE h."user_id" = p."user_id");
