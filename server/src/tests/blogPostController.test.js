jest.mock('../models/BlogPost', () => ({
  find: jest.fn(),
}));

const BlogPost = require('../models/BlogPost');
const { getPublishedBlogPosts } = require('../controllers/blogPostController');

describe('getPublishedBlogPosts', () => {
  it('returns only published posts, newest first', async () => {
    const posts = [{ title: 'Energia solar em casa', published: true }];
    const query = { sort: jest.fn().mockResolvedValue(posts) };
    BlogPost.find.mockReturnValue(query);

    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getPublishedBlogPosts(req, res);

    expect(BlogPost.find).toHaveBeenCalledWith({ published: true });
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(posts);
  });
});
