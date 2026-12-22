import { test, expect } from '@playwright/test';
import { APIHelper } from '../../helpers/api-helper';

test('gets all posts limited to 10', async ({ request }) => {
  const api = new APIHelper(request);
  const { response, body } = await api.getPosts(10);

  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();

  expect(body.posts).toBeInstanceOf(Array);
  expect(body.posts).toHaveLength(10);
  expect(body.total).toBeGreaterThanOrEqual(body.posts.length);
});

test('picks a random post from the limited posts list', async ({ request }) => {
  const api = new APIHelper(request);
  const { response, post } = await api.getRandomPost(10);

  expect(response.status()).toBe(200);

  expect(post.id).toEqual(expect.any(Number));
  expect(post.id).toBeGreaterThan(0);
});

test('gets comments for a random post and validates the returned count', async ({ request }) => {
  const api = new APIHelper(request);
  const { post } = await api.getRandomPost(10);
  const { response, body } = await api.getComments(post.id);

  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();

  expect(body.comments).toBeInstanceOf(Array);
  expect(body.comments).toHaveLength(body.total);
});

test('validates comment ids and post ids for a random post', async ({ request }) => {
  const api = new APIHelper(request);
  const { post } = await api.getRandomPost(10);
  const { response, body } = await api.getComments(post.id);

  expect(response.status()).toBe(200);
  expect(body.comments).toBeInstanceOf(Array);

  for (const comment of body.comments) {
    expect(comment.id).toEqual(expect.any(Number));
    expect(comment.id).toBeGreaterThan(0);
    expect(comment.postId).toBe(post.id);
  }
});
