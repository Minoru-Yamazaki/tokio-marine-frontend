import { defineBoot } from '#q-app/wrappers';

// A importação registra a instância centralizada e os interceptors de erro.
import { api } from 'src/modules/shared/http/httpClient';

export default defineBoot(() => {
  // A instância já está configurada pelo módulo compartilhado.
  // O boot garante que o cliente faça parte do ciclo de inicialização
  // da aplicação e permanece o ponto oficial de registro HTTP.
  void api;
});

export { api };
