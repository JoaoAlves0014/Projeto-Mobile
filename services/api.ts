// Mock API Service for Academic Purposes
// Simulates HTTP requests (POST, PUT, DELETE) to fulfill the project requirement.

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export const ratingsApi = {
  // Simulate POST request to create a rating
  createRating: async (mediaId: number, mediaType: string, rating: number, comment?: string) => {
    console.log(`[API] POST /rating -> Criando avaliação para ${mediaType} ${mediaId}`);
    try {
      const response = await fetch(`${BASE_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mediaId, mediaType, rating, comment }),
      });
      const data = await response.json();
      console.log('[API] POST Sucesso:', data);
      return data;
    } catch (error) {
      console.error('[API] POST Erro:', error);
      throw error;
    }
  },

  // Simulate PUT request to edit a rating
  updateRating: async (mediaId: number, mediaType: string, rating: number, comment?: string) => {
    console.log(`[API] PUT /rating/${mediaId} -> Atualizando avaliação para ${mediaType} ${mediaId}`);
    try {
      // JSONPlaceholder allows PUT to /posts/1
      const response = await fetch(`${BASE_URL}/posts/1`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 1, mediaId, mediaType, rating, comment }),
      });
      const data = await response.json();
      console.log('[API] PUT Sucesso:', data);
      return data;
    } catch (error) {
      console.error('[API] PUT Erro:', error);
      throw error;
    }
  },

  // Simulate DELETE request to remove a rating
  deleteRating: async (mediaId: number, mediaType: string) => {
    console.log(`[API] DELETE /rating/${mediaId} -> Excluindo avaliação de ${mediaType} ${mediaId}`);
    try {
      const response = await fetch(`${BASE_URL}/posts/1`, {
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
