import apiClient from './client';

export const contentApi = {
  // ===== AUTHOR ENDPOINTS =====

  /**
   * Create a new content item in DRAFT status.
   * POST /api/author/contents -> ContentResponse (201)
   */
  async createDraft({ title, body }) {
    const { data } = await apiClient.post('/api/author/contents', { title, body });
    return data;
  },

  /**
   * List all content owned by the authenticated author.
   * GET /api/author/contents/my -> ContentResponse[]
   */
  async getMyContents() {
    const { data } = await apiClient.get('/api/author/contents/my');
    return data;
  },

  /**
   * Fetch a single owned content item by ID.
   * GET /api/author/contents/{id} -> ContentResponse
   */
  async getMyContentById(id) {
    const { data } = await apiClient.get(`/api/author/contents/${id}`);
    return data;
  },

  /**
   * Edit an existing DRAFT content item.
   * PUT /api/author/contents/{id} -> ContentResponse (409 if PUBLISHED or non-DRAFT)
   */
  async updateDraft(id, { title, body }) {
    const { data } = await apiClient.put(`/api/author/contents/${id}`, { title, body });
    return data;
  },

  /**
   * Submit a DRAFT content item for editorial review (DRAFT -> SUBMITTED).
   * POST /api/author/contents/{id}/submit -> ContentResponse
   */
  async submitContent(id) {
    const { data } = await apiClient.post(`/api/author/contents/${id}/submit`);
    return data;
  },

  // ===== EDITOR ENDPOINTS =====

  /**
   * List all content items currently in SUBMITTED status awaiting review.
   * GET /api/editor/submissions -> ContentResponse[]
   */
  async getSubmissions() {
    const { data } = await apiClient.get('/api/editor/submissions');
    return data;
  },

  /**
   * Publish a SUBMITTED content item (SUBMITTED -> PUBLISHED).
   * POST /api/editor/contents/{id}/publish -> ContentResponse
   */
  async publishContent(id) {
    const { data } = await apiClient.post(`/api/editor/contents/${id}/publish`);
    return data;
  },

  /**
   * Reject a SUBMITTED content item with an editorial reason (SUBMITTED -> REJECTED).
   * POST /api/editor/contents/{id}/reject -> ContentResponse
   */
  async rejectContent(id, { reason }) {
    const { data } = await apiClient.post(`/api/editor/contents/${id}/reject`, { reason });
    return data;
  },
};
