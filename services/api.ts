// Usando localhost, pois você está testando pela Web no computador.
const BASE_URL = 'http://localhost:3000';

export const ratingsApi = {
  createRating: async (mediaId: number, mediaType: string, rating: number, comment?: string) => {
    const id = `${mediaType}_${mediaId}`;
    console.log(`[API] POST /ratings -> Criando avaliação para ${id}`);
    try {
      const response = await fetch(`${BASE_URL}/ratings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, mediaId, mediaType, rating, comment, createdAt: new Date().toISOString() }),
      });
      const data = await response.json();
      console.log('[API] POST Sucesso:', data);
      return data;
    } catch (error) {
      console.error('[API] POST Erro:', error);
      throw error;
    }
  },

  updateRating: async (mediaId: number, mediaType: string, rating: number, comment?: string) => {
    const id = `${mediaType}_${mediaId}`;
    console.log(`[API] PUT /ratings/${id} -> Atualizando avaliação para ${id}`);
    try {
      const response = await fetch(`${BASE_URL}/ratings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, mediaId, mediaType, rating, comment, updatedAt: new Date().toISOString() }),
      });
      const data = await response.json();
      console.log('[API] PUT Sucesso:', data);
      return data;
    } catch (error) {
      console.error('[API] PUT Erro:', error);
      throw error;
    }
  },

  deleteRating: async (mediaId: number, mediaType: string) => {
    const id = `${mediaType}_${mediaId}`;
    console.log(`[API] DELETE /ratings/${id} -> Excluindo avaliação de ${id}`);
    try {
      const response = await fetch(`${BASE_URL}/ratings/${id}`, {
        method: 'DELETE',
      });
      console.log('[API] DELETE Sucesso: status', response.status);
      return true;
    } catch (error) {
      console.error('[API] DELETE Erro:', error);
      throw error;
    }
  },
};
