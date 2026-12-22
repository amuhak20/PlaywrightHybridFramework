import type { APIRequestContext, APIResponse } from '@playwright/test';

export type Post = {
  id: number;
};

export type Comment = {
  id: number;
  postId: number;
};

export type PostsResponse = {
  posts: Post[];
  total: number;
};

export type CommentsResponse = {
  comments: Comment[];
  total: number;
};

export class APIHelper {
  constructor(private readonly request: APIRequestContext) {}

  async getPosts(limit: number): Promise<{ response: APIResponse; body: PostsResponse }> {
    const response = await this.request.get('/posts', {
      params: { limit },
    });

    return {
      response,
      body: await response.json() as PostsResponse,
    };
  }

  async getRandomPost(limit: number): Promise<{
    response: APIResponse;
    body: PostsResponse;
    post: Post;
  }> {
    const { response, body } = await this.getPosts(limit);

    if (body.posts.length === 0) {
      throw new Error('Cannot pick a random post because the posts list is empty');
    }

    const post = body.posts[Math.floor(Math.random() * body.posts.length)];

    return { response, body, post };
  }

  async getComments(postId: number): Promise<{
    response: APIResponse;
    body: CommentsResponse;
  }> {
    const response = await this.request.get(`/comments/post/${postId}`);

    return {
      response,
      body: await response.json() as CommentsResponse,
    };
  }
}
