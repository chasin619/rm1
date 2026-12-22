import { protectedRoute } from '../lib/preview-auth.js';
export default { fetch(request) { return protectedRoute(request, '/api/creator'); } };
