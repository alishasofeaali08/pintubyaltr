import { api } from './api'

// Returns the feed plus a map of userId -> profile photo data URL.
export async function getPosts() {
  const { posts, avatars } = await api.get('/posts')
  return {
    posts: Array.isArray(posts) ? posts : [],
    avatars: avatars && typeof avatars === 'object' ? avatars : {},
  }
}

export async function createPost(details) {
  const { post } = await api.post('/posts', details)
  return post
}

export async function deletePost(id) {
  await api.delete(`/posts/${id}`)
}

export async function toggleLikePost(id) {
  const { post } = await api.post(`/posts/${id}/like`)
  return post
}

export async function addPostComment(id, text) {
  const { post } = await api.post(`/posts/${id}/comments`, { text })
  return post
}
