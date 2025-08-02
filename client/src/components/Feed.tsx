'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { postsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import Header from './Header';
import CreatePost from './CreatePost';
import PostCard from './PostCard';
import { Loader2 } from 'lucide-react';

interface Post {
  _id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    email: string;
    profilePicture: string;
  };
  likes: string[];
  comments: Array<{
    _id: string;
    user: {
      _id: string;
      name: string;
      email: string;
      profilePicture: string;
    };
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = async (pageNum = 1) => {
    try {
      const response = await postsAPI.getAll(pageNum, 10);
      const { posts: newPosts, currentPage, totalPages } = response.data;
      
      if (pageNum === 1) {
        setPosts(newPosts);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      
      setHasMore(currentPage < totalPages);
    } catch (error) {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreatePost = async (content: string) => {
    try {
      const response = await postsAPI.create({ content });
      setPosts(prev => [response.data, ...prev]);
      toast.success('Post created successfully!');
    } catch (error) {
      toast.error('Failed to create post');
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const response = await postsAPI.like(postId);
      setPosts(prev =>
        prev.map(post =>
          post._id === postId ? response.data : post
        )
      );
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleDelete = async (postId: string) => {
    try {
      await postsAPI.delete(postId);
      setPosts(prev => prev.filter(post => post._id !== postId));
      toast.success('Post deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const handleComment = async (postId: string, content: string) => {
    try {
      const response = await postsAPI.comment(postId, { content });
      setPosts(prev =>
        prev.map(post =>
          post._id === postId ? response.data : post
        )
      );
      toast.success('Comment added successfully!');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchPosts(nextPage);
    }
  };

  if (loading && posts.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-2xl mx-auto pt-20 px-4">
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-2xl mx-auto pt-20 px-4 pb-8">
        <CreatePost onCreatePost={handleCreatePost} />
        
        <div className="space-y-6 mt-8">
          {posts.map(post => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onLike={handleLike}
              onDelete={handleDelete}
              onComment={handleComment}
            />
          ))}
        </div>

        {hasMore && (
          <div className="text-center mt-8">
            <button
              onClick={loadMore}
              disabled={loading}
              className="btn-secondary"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'Load more posts'
              )}
            </button>
          </div>
        )}

        {!hasMore && posts.length > 0 && (
          <div className="text-center mt-8 text-gray-500">
            No more posts to load
          </div>
        )}
      </div>
    </div>
  );
} 