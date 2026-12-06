import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { format } from 'date-fns';
import api from '@/services/api';
import { ResumoCiclo } from '@/services/resumoCiclo';

/** GET /menstruacao/resumo, recarregado sempre que a tela ganha foco. */
export function useResumoCiclo() {
  const [resumo, setResumo] = useState<ResumoCiclo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const [versao, setVersao] = useState(0);
  /** Recarrega depois de editar uma menstruacao */
  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      api
        .get<ResumoCiclo>('/menstruacao/resumo', { params: { hoje: format(new Date(), 'yyyy-MM-dd') } })
        .then((res) => {
          if (!ativo) return;
          setResumo(res.data);
          setErro(false);
        })
        .catch(() => ativo && setErro(true))
        .finally(() => ativo && setCarregando(false));
      return () => {
        ativo = false;
      };
    }, [versao])
  );

  return { resumo, carregando, erro, recarregar };
}
